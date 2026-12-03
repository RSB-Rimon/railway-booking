import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isUserRole } from "./user.domain.ts";

describe("isUserRole", () => {
  it("accepts each approved role", () => {
    assert.equal(isUserRole("PASSENGER"), true);
    assert.equal(isUserRole("OPERATOR"), true);
    assert.equal(isUserRole("ADMIN"), true);
  });

  it("rejects unapproved, differently-cased, and non-string roles", () => {
    assert.equal(isUserRole("admin"), false);
    assert.equal(isUserRole("SUPER_ADMIN"), false);
    assert.equal(isUserRole(null), false);
    assert.equal(isUserRole({ role: "ADMIN" }), false);
  });
});
