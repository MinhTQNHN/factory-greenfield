import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { App } from "./app.tsx";

it("renders", () => {
  expect(renderToStaticMarkup(<App />)).toContain("New project");
});
