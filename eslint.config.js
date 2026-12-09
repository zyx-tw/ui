import { nextJsConfig } from "./eslint.next.js";

export default [
  ...nextJsConfig,
  {
    // build artifacts (shadcn build, canvas:build and kit:build), not linted
    ignores: ["out/**", "public/r/**", "public/canvas/**", "public/kit/**"],
  },
];
