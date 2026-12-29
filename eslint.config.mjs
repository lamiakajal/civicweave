import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const __dirname = dirname(fileURLToPath(import.meta.url));
const compat = new FlatCompat({ baseDirectory: __dirname });

const serverImportMessage =
  "Server-only modules must not be imported from code that can reach the browser. Load data in a route, server component or Route Handler and pass it down.";

const eslintConfig = [
  { ignores: [".next/**", "node_modules/**", "coverage/**", "next-env.d.ts"] },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    // Shared and client-reachable layers must never pull in server code.
    files: [
      "src/components/**/*.{ts,tsx}",
      "src/lib/**/*.{ts,tsx}",
      "src/config/**/*.{ts,tsx}",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [{ group: ["@/server", "@/server/*"], message: serverImportMessage }] },
      ],
    },
  },
  {
    // The domain layer holds pure business rules shared by web and API code.
    files: ["src/domain/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/server", "@/server/*", "@/components/*", "@/app/*", "react", "next", "next/*"],
              message: "The domain layer must stay framework-free and server-free.",
            },
          ],
        },
      ],
    },
  },
];

export default eslintConfig;
