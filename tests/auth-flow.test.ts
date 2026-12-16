import test from "node:test";
import assert from "node:assert/strict";
import { confirmationPath, authFailure } from "../src/lib/auth-flow";

test("only recovery links open the password reset form", () => {
  for (const type of [
    null,
    "signup",
    "invite",
    "email",
    "https://example.com",
  ]) {
    assert.equal(confirmationPath(type), "/portal");
  }
  assert.equal(confirmationPath("recovery"), "/portal/reset");
  assert.equal(confirmationPath(null, "PASSWORD_RECOVERY"), "/portal/reset");
  assert.equal(confirmationPath(null, "recovery"), "/portal/reset");
});

test("auth notices describe recoverable failures without exposing server messages", () => {
  assert.equal(authFailure("email_not_confirmed", 400), "confirm-email");
  assert.equal(authFailure("email_address_not_authorized", 403), "mail-error");
  assert.equal(authFailure(undefined, 429), "slow-down");
  assert.equal(authFailure("invalid_credentials", 400), "invalid");
  assert.equal(authFailure("unexpected_failure", 500), "unavailable");
});
