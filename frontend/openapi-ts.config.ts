import { defineConfig } from "@hey-api/openapi-ts";

export default defineConfig({
  input: "./openapi.json",
  output: "./src/client",

  // generate axios client
  client: {
    httpClient: "axios", // use "fetch" if you prefer
    importPath: "axios",
  },

  // generate SDK classes
  sdk: {
    asClass: true,
    operationId: true,
    classNameBuilder: "{{name}}Service",
    methodNameBuilder(operation) {
      let name = operation.name;
      const service = operation.service;

      if (service && name.toLowerCase().startsWith(service.toLowerCase())) {
        name = name.slice(service.length);
      }

      return name.charAt(0).toLowerCase() + name.slice(1);
    },
  },

  // generate types
  types: true,

  // generate JSON schemas
  schemas: true,
});
