import test from "node:test";
import assert from "node:assert/strict";
import { canAcceptEnquiries } from "../src/lib/enquiry-availability";

const ready = {
  url: "https://example.test",
  serviceKey: "service",
  rateSecret: "rate",
  siteKey: "site",
  captchaSecret: "secret",
  production: true,
};

test("production submission needs storage, rate limiting and both verification keys", () => {
  assert.equal(canAcceptEnquiries(ready), true);
  for (const key of [
    "url",
    "serviceKey",
    "rateSecret",
    "siteKey",
    "captchaSecret",
  ]) {
    assert.equal(
      canAcceptEnquiries({ ...ready, [key]: undefined }),
      false,
      key,
    );
  }
});

test("development permits an absent verification pair, never a partial pair", () => {
  const local = {
    ...ready,
    production: false,
    siteKey: undefined,
    captchaSecret: undefined,
  };
  assert.equal(canAcceptEnquiries(local), true);
  assert.equal(canAcceptEnquiries({ ...local, siteKey: "public" }), false);
  assert.equal(
    canAcceptEnquiries({ ...local, captchaSecret: "private" }),
    false,
  );
});
