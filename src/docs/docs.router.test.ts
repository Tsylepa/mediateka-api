import { readFileSync } from "node:fs";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { app } from "../app.ts";

const HTTP_METHODS = [
  "get",
  "put",
  "post",
  "delete",
  "options",
  "head",
  "patch",
  "trace",
];

// @types/express does not describe `listRoutes` of the `router` package.
type RouteLister = {
  listRoutes(): {
    path: string | RegExp;
    methods: string[] | undefined;
    router: RouteLister | undefined;
  }[];
};

const openapiYaml = readFileSync("docs/openapi.yaml", "utf8");

function endpointsInCode(router: RouteLister, prefix = ""): string[] {
  return router.listRoutes().flatMap(({ path, methods, router: nested }) => {
    if (typeof path !== "string") {
      throw new Error(`Cannot compare the route ${String(path)}`);
    }
    const fullPath = `${prefix}${path === "/" ? "" : path}`;
    // The documentation is not part of the API.
    if (fullPath === "/docs") {
      return [];
    }
    if (nested !== undefined) {
      return endpointsInCode(nested, fullPath);
    }
    // Express adds HEAD to each GET route.
    return (methods ?? [])
      .filter((method) => method !== "HEAD")
      .map((method) => `${method} ${fullPath.replace(/:(\w+)/g, "{$1}")}`);
  });
}

function endpointsInDescription(): string[] {
  const { paths } = parse(openapiYaml) as {
    paths: Record<string, Record<string, unknown>>;
  };
  return Object.entries(paths).flatMap(([path, item]) =>
    Object.keys(item)
      .filter((key) => HTTP_METHODS.includes(key))
      .map((method) => `${method.toUpperCase()} ${path}`),
  );
}

describe("docs/openapi.yaml", () => {
  it("describes the same endpoints as the code", () => {
    const inCode = endpointsInCode(app.router as unknown as RouteLister);

    expect(inCode).not.toEqual([]);
    expect(endpointsInDescription().sort()).toEqual(inCode.sort());
  });
});

describe("GET /docs", () => {
  it("shows the Swagger UI page without a session", async () => {
    const res = await request(app).get("/docs").redirects(1);

    expect(res.status).toBe(200);
    expect(res.text).toContain('id="swagger-ui"');
  });
});

describe("unknown addresses under /docs", () => {
  it("returns 404 for an unknown path", async () => {
    const res = await request(app).get("/docs/openapi.yml");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ message: "Route not found" });
  });

  it("returns 404 for an unknown method", async () => {
    const res = await request(app).delete("/docs/openapi.yaml");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ message: "Route not found" });
  });
});

describe("GET /docs/openapi.yaml", () => {
  it("returns the description from the repository without a session", async () => {
    const res = await request(app)
      .get("/docs/openapi.yaml")
      .buffer(true)
      .parse((message, callback) => {
        let text = "";
        message.on("data", (chunk: Buffer) => (text += chunk.toString()));
        message.on("end", () => callback(null, text));
      });

    expect(res.status).toBe(200);
    expect(res.body).toBe(openapiYaml);
  });
});
