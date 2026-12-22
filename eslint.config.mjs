import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    // Satori only understands raw <img>; next/image never reaches the renderer.
    files: ["src/templates/**/*.tsx"],
    rules: { "@next/next/no-img-element": "off" },
  },
  {
    // v2 slides are standalone HTML documents rendered outside Next, so they own <head> and <img>.
    files: ["src/slides/**/*.tsx"],
    rules: { "@next/next/no-img-element": "off", "@next/next/no-head-element": "off" },
  },
  {
    ignores: ["node_modules/**", ".next/**", "out/**", "build/**", "next-env.d.ts"],
  },
];

export default eslintConfig;
