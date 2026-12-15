import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const app = resolve("src/app");
const pages = readdirSync(app, { recursive: true, encoding: "utf8" }).filter(
  (path) => path.split(/[\\/]/).pop() === "page.tsx",
);

for (const page of pages) {
  test(`${page} has an accessible, non-interactive skeleton`, async () => {
    const file = join(app, dirname(page), "loading.tsx");
    const { default: Loading } = await import(pathToFileURL(file).href);
    const markup = renderToStaticMarkup(createElement(Loading));
    assert.equal(markup.match(/role="status"/g)?.length, 1);
    assert.match(markup, /Loading [^<]+/);
    assert.match(markup, /aria-hidden="true"/);
    assert.match(markup, /class="placeholder/);
    assert.doesNotMatch(
      markup,
      /<(a|button|input|select|textarea)\b|tabindex=/i,
    );
  });
}
