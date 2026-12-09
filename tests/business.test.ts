import test from "node:test";
import assert from "node:assert/strict";
import { intakeSchema } from "../src/lib/intake";
import { parseLines, toCents } from "../src/lib/billing";
import { finance, management, operates } from "../src/lib/roles";
const base = {
  fullName: "Test Client",
  email: "test@example.com",
  phone: "+27000000000",
  country: "Test country",
  method: "Email",
  consent: true,
  notes: "",
  division: "general",
  details: {},
};
test("intake accepts valid general enquiries and requires consent", () => {
  assert.equal(intakeSchema.safeParse(base).success, true);
  assert.equal(
    intakeSchema.safeParse({ ...base, consent: false }).success,
    false,
  );
  assert.equal(
    intakeSchema.safeParse({ ...base, website: "spam" }).success,
    false,
  );
});
test("travel intake enforces selection, chronological dates and whole travellers", () => {
  const details = {
    origin: "Origin",
    city: "Departure",
    destination: "Destination",
    departure: "2027-02-01",
    returnDate: "2027-02-09",
    travellers: "2",
    class: "Economy",
  };
  const travel = { ...base, division: "travel", details };
  assert.equal(intakeSchema.safeParse(travel).success, true);
  for (const patch of [
    { returnDate: "2027-01-01" },
    { travellers: "2.5" },
    { class: "invented" },
    { origin: "" },
    { unknown: "field" },
  ]) {
    assert.equal(
      intakeSchema.safeParse({ ...travel, details: { ...details, ...patch } })
        .success,
      false,
    );
  }
});
test("billing calculates integer cents and rejects malformed items", () => {
  assert.equal(toCents("100.01"), 10001);
  assert.equal(toCents("0.1"), 10);
  assert.deepEqual(parseLines("Handling | 120.50\r\nFreight | 350"), [
    { description: "Handling", cents: 12050 },
    { description: "Freight", cents: 35000 },
  ]);
  assert.throws(() => parseLines("Freight | -5"));
  assert.throws(() => parseLines("Freight | 1.001"));
});
test("staff permissions remain division-specific", () => {
  assert.equal(operates("immigration_consultant", "immigration"), true);
  assert.equal(operates("immigration_consultant", "travel"), false);
  assert.equal(operates("finance_officer", "vehicles"), false);
  assert.equal(finance("finance_officer"), true);
  assert.equal(management("finance_officer"), false);
  assert.equal(management("super_admin"), true);
});
