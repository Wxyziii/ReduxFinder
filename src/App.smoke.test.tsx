import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import App from "./App";

describe("App smoke", () => {
  it("renders the desktop shell", () => {
    expect(renderToString(<App />)).toContain("Overview");
  });
});
