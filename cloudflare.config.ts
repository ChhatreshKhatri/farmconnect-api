// Cloudflare CLI (cf) configuration for farmconnect-api
// Docs: https://developers.cloudflare.com/cf/projects/cloudflare-config/

export default {
  name: "farmconnect-api",
  main: "src/index.ts",
  compatibilityDate: "2026-12-28",
  observability: {
    enabled: true,
    traces: {
      enabled: true,
    },
  },
  bindings: {
    DB: {
      type: "d1",
      databaseName: "farmconnect-db",
      databaseId: "17cfcfd5-1fdc-46d5-a349-9a8890689024",
    },
  },
  vars: {
    JWT_ISSUER: "farmconnect-api",
  },
};
