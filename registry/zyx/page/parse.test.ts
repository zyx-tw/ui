import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, test } from "bun:test";
import Ajv2020 from "ajv/dist/2020";

import { parsePage, parseReply } from "./parse";

const dir = join(import.meta.dir, "examples");
const schema = JSON.parse(
  readFileSync(join(import.meta.dir, "schema.json"), "utf8")
);
const validate = new Ajv2020({ allErrors: true }).compile(schema);
const names = readdirSync(dir)
  .filter((file) => file.endsWith(".md"))
  .map((file) => file.slice(0, -3));

/** UPDATE=1 rewrites the expected trees; read the diff before committing it. */
const update = process.env.UPDATE === "1";

describe("examples", () => {
  for (const name of names) {
    test(name, () => {
      const source = readFileSync(join(dir, `${name}.md`), "utf8");
      let tree: unknown;
      if (name.startsWith("reply")) {
        tree = parseReply(source);
      } else {
        const { page, errors } = parsePage(source);
        expect(errors).toEqual([]);
        tree = page;
      }
      const file = join(dir, `${name}.json`);
      if (update) writeFileSync(file, JSON.stringify(tree, null, 2) + "\n");
      expect(tree).toEqual(JSON.parse(readFileSync(file, "utf8")));
      expect(validate(tree), JSON.stringify(validate.errors)).toBe(true);
    });
  }
});

describe("front matter errors", () => {
  test("a page without front matter is an article with errors", () => {
    const { page, errors } = parsePage("Just text.");
    expect(page).toEqual({
      v: 1,
      layout: "article",
      title: "",
      blocks: [{ type: "text", md: "Just text." }],
    });
    expect(errors.length).toBeGreaterThan(0);
  });

  test("an unknown layout falls back to article", () => {
    const { page, errors } = parsePage(
      '---\nv: 1\nlayout: poster\ntitle: "A: B"\n---\nHi'
    );
    expect(page.layout).toBe("article");
    expect(page.title).toBe("A: B");
    expect(errors).toEqual(["Unknown layout: poster; using article."]);
  });

  test("deck and canvas need their target", () => {
    expect(
      parsePage("---\nv: 1\nlayout: deck\ntitle: x\n---\n").errors
    ).toEqual(["A deck page needs deck."]);
    expect(
      parsePage("---\nv: 1\nlayout: canvas\ntitle: x\n---\n").errors
    ).toEqual(["A canvas page needs src."]);
  });

  test("CRLF reads like LF", () => {
    expect(parseReply('a\r\n\r\n```kilo\r\n{"type":"x"}\r\n```\r\n')).toEqual({
      v: 1,
      blocks: [{ type: "text", md: "a" }, { type: "x" }],
    });
  });
});
