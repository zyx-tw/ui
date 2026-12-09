// Checks a diagram spec before it is stored: bun check.ts <spec.json | page.html>
// A page's own HTML holds the spec in <script type="application/json" id="diagram">.
import { readFileSync } from "node:fs";

import { layout, readSpec } from "./layout";

export function specOf(source: string): unknown {
  const tag = source.match(
    /<script[^>]*type="application\/json"[^>]*id="diagram"[^>]*>([\s\S]*?)<\/script>/
  );
  return JSON.parse((tag ? tag[1]! : source).replace(/<\\\//g, "</"));
}

export function check(source: string): string[] {
  let value: unknown;
  try {
    value = specOf(source);
  } catch {
    return ["the spec is not JSON"];
  }
  const read = readSpec(value);
  return read.spec ? layout(read.spec).errors : read.errors;
}

if (import.meta.main) {
  const file = process.argv[2];
  if (!file) {
    console.error("usage: bun check.ts <spec.json | page.html>");
    process.exit(2);
  }
  const errors = check(readFileSync(file, "utf8"));
  for (const e of errors) console.error(e);
  console.log(errors.length ? `${errors.length} problems` : "ok");
  process.exit(errors.length ? 1 : 0);
}
