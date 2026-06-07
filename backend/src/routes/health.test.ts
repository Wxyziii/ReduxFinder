import { describe, expect, it } from "vitest";
import { buildServer } from "../app";

describe("health route", () => {
  it("returns local backend health status", async () => {
    const app = await buildServer();
    const response = await app.inject({ method: "GET", url: "/api/health" });
    await app.close();

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      ok: true,
      service: "redux-finder-backend",
      mode: "local",
      externalApisEnabled: false
    });
  });
});
