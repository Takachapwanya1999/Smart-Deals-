import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StructuredData } from "../src/components/structured-data";
import {
  company,
  services,
  southAfricanVisaServices,
  internationalVisaDestinations,
} from "../src/lib/catalogue";
import {
  absolute,
  divisionPages,
  homeGraph,
  publicMetadata,
  publicPages,
} from "../src/lib/discovery";
import { shortGuide, fullGuide } from "../src/lib/site-guide";
import { GET as index } from "../src/app/llms.txt/route";
import { GET as alias } from "../src/app/llm.txt/route";

test("both discovery filenames return the same readable public index", async () => {
  for (const get of [index, alias]) {
    const response = get();
    assert.equal(response.status, 200);
    assert.match(
      response.headers.get("content-type")!,
      /^text\/plain; charset=utf-8/i,
    );
    assert.ok(response.headers.get("link")!.includes(absolute("/llms.txt")));
    assert.equal(await response.text(), shortGuide());
  }
  assert.match(shortGuide(), /^# Smart Deals Global\n\n> /);
  assert.ok(shortGuide().includes(absolute("/llms-full.txt")));
});

test("all five services and indexable pages have a route, source and preparation guidance", () => {
  const full = fullGuide([], {}, false);
  assert.match(full, /submissions are temporarily unavailable/);
  for (const page of [...publicPages, ...divisionPages]) {
    for (const text of [shortGuide(), full])
      assert.ok(text.includes("(" + absolute(page.path) + ")"), page.path);
  }
  for (const s of services) {
    for (const item of [
      s.name,
      s.answer,
      s.faq,
      ...s.offerings,
      ...s.fields.map((f) => f.label),
      "/quote?division=" + s.id,
      "/insights#" + s.id,
    ])
      assert.ok(full.includes(item), item);
  }
  for (const item of [
    ...southAfricanVisaServices,
    ...internationalVisaDestinations,
  ])
    assert.ok(full.includes(item), item);
  assert.doesNotMatch(full, /\/(admin|portal|track|api|auth)\b/);
});

test("the detailed guide only exposes public fields and escapes link labels", () => {
  const content = fullGuide(
    [
      { path: "/insights/preparation", label: "Read this]\n[another label" },
      { path: "/vehicles/123", label: "2026 Example vehicle" },
      { path: "/portal/requests/private", label: "private request" },
    ],
    { email: "public@example.com", private_key: "secret-value" },
    true,
  );
  assert.ok(content.includes("public@example.com"));
  assert.ok(content.includes(absolute("/vehicles/123")));
  assert.ok(content.includes(absolute("/insights/preparation")));
  assert.doesNotMatch(
    content,
    /secret-value|private request|temporarily unavailable|\n\[another label/,
  );
});

test("company, website and service references share a canonical identity", () => {
  const [org, website] = homeGraph;
  assert.equal(org.name, company.brand);
  assert.equal(org.legalName, company.name);
  assert.equal(website.publisher?.["@id"], org["@id"]);
  assert.equal(org.hasOfferCatalog?.itemListElement.length, services.length);
  for (const s of services) {
    const path = "/services/" + s.slug;
    const data = publicMetadata(path, s.searchTitle, s.description);
    assert.equal(data.alternates?.canonical, absolute(path));
    assert.equal(data.openGraph?.url, absolute(path));
    assert.equal(data.openGraph?.siteName, company.brand);
  }
});

test("structured data preserves text without creating executable HTML", () => {
  const name = "</script><script>bad()</script>";
  const html = renderToStaticMarkup(
    createElement(StructuredData, { graph: [{ name }] }),
  );
  assert.equal(html.match(/<script/g)?.length, 1);
  const data = JSON.parse(
    html.slice(html.indexOf(">") + 1, html.lastIndexOf("<")),
  );
  assert.equal(data["@graph"][0].name, name);
});
