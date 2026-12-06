import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  canDeleteTrain,
  parseCreateTrainInput,
  parseTrainSearchCriteria,
  parseUpdateTrainInput,
  trainSearchPattern,
  trainOwnerScope,
  toManagedTrain,
} from "./train.domain.ts";
import type { ITrain } from "./train.model.ts";

const validTrain = {
  name: "Sonar Bangla Express",
  number: "787",
  origin: "Dhaka",
  destination: "Chattogram",
  departureTime: "07:00",
  arrivalTime: "12:00",
  fare: { amountMinor: 85000, currency: "BDT" },
};

describe("train management domain", () => {
  it("accepts valid train details with a BDT fare", () => {
    assert.deepEqual(parseCreateTrainInput(validTrain), {
      kind: "valid",
      value: validTrain,
    });
  });

  it("rejects empty fields, invalid money, and client-owned fields", () => {
    assert.equal(
      parseCreateTrainInput({ ...validTrain, origin: " " }).kind,
      "validation-error",
    );
    assert.equal(
      parseCreateTrainInput({
        ...validTrain,
        fare: { amountMinor: 100.5, currency: "BDT" },
      }).kind,
      "validation-error",
    );
    assert.equal(
      parseCreateTrainInput({ ...validTrain, createdBy: "client-user" }).kind,
      "validation-error",
    );
  });

  it("trims optional train search route fields", () => {
    assert.deepEqual(
      parseTrainSearchCriteria({
        origin: " Dhaka ",
        destination: " Chattogram ",
      }),
      {
        kind: "valid",
        value: { origin: "Dhaka", destination: "Chattogram" },
      },
    );
    assert.deepEqual(parseTrainSearchCriteria({ origin: " Dhaka " }), {
      kind: "valid",
      value: { origin: "Dhaka" },
    });
    assert.deepEqual(parseTrainSearchCriteria({ destination: " Chattogram " }), {
      kind: "valid",
      value: { destination: "Chattogram" },
    });
    assert.deepEqual(parseTrainSearchCriteria({}), {
      kind: "valid",
      value: {},
    });
    assert.deepEqual(parseTrainSearchCriteria({ origin: "", destination: "" }), {
      kind: "valid",
      value: {},
    });
    assert.equal(
      parseTrainSearchCriteria({ origin: ["Dhaka"] }).kind,
      "validation-error",
    );
    assert.equal(
      parseTrainSearchCriteria({
        origin: "Dhaka",
        destination: "Chattogram",
        departureDate: "2026-09-10",
      }).kind,
      "validation-error",
    );
  });

  it("matches route fragments case-insensitively without treating them as regex", () => {
    const partialPattern = trainSearchPattern("dha");
    const literalPattern = trainSearchPattern("dha.*");

    assert.equal(partialPattern.test("Dhaka Express"), true);
    assert.equal(literalPattern.test("Dha.*ka"), true);
    assert.equal(literalPattern.test("Dhaka Express"), false);
  });

  it("rejects capacity changes and empty partial updates", () => {
    assert.equal(
      parseUpdateTrainInput({ capacity: 100 }).kind,
      "capacity-change-forbidden",
    );
    assert.equal(parseUpdateTrainInput({}).kind, "validation-error");
  });

  it("scopes operators to their own trains and leaves admins unscoped", () => {
    assert.deepEqual(
      trainOwnerScope({ userId: "operator-1", role: "OPERATOR" }),
      { createdBy: "operator-1" },
    );
    assert.deepEqual(trainOwnerScope({ userId: "admin-1", role: "ADMIN" }), {});
  });

  it("serializes legacy train IDs and timestamp strings for management", () => {
    const train: ITrain = {
      _id: "legacy-train-id",
      ...validTrain,
      fare: { amountMinor: 85000, currency: "BDT" },
      timezone: "Asia/Dhaka",
      capacity: 100,
      confirmedCount: 0,
      createdAt: "2026-01-02T03:04:05.000Z",
      updatedAt: "2026-01-02T03:04:05.000Z",
    };

    const managedTrain = toManagedTrain(train);

    assert.equal(managedTrain.id, "legacy-train-id");
    assert.equal(managedTrain.createdBy, null);
    assert.equal(managedTrain.createdAt, "2026-01-02T03:04:05.000Z");
    assert.equal(managedTrain.updatedAt, "2026-01-02T03:04:05.000Z");
  });

  it("refuses deletion when a train has bookings or confirmed tickets", () => {
    assert.equal(canDeleteTrain({ confirmedCount: 0 }, false), true);
    assert.equal(canDeleteTrain({ confirmedCount: 0 }, true), false);
    assert.equal(canDeleteTrain({ confirmedCount: 1 }, false), false);
  });
});
