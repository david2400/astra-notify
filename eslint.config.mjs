import { nextJsConfig } from "@repo/eslint-config/next-js";

/** @type {import("eslint").Linter.Config[]} */
const config = [
  ...nextJsConfig,
  { ignores: ["next-env.d.ts", "graphify-out/**"] },
  {
    rules: {
      // Variables que solo se leen en el servidor en tiempo de ejecución: no cambian el resultado
      // del build, así que no hace falta declararlas en turbo.json.
      "turbo/no-undeclared-env-vars": [
        "warn",
        {
          allowList: [
            "^NODE_ENV$",
            "^NEXT_(RUNTIME|OUTPUT_STANDALONE)$",
            "^VERCEL_URL$",
            "^AUTH_",
            "^DEV_[A-Z_]+_PORT$",
            "^(API|API_DEV)_BASE_URL$",
            "^(ACCESS_CONTROL|PARAMETROS|NOTIFICACION)_API_(URL|KEY)$",
          ],
        },
      ],
    },
  },
];

export default config;
