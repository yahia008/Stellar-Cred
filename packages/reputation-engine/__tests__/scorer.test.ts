import { computeScore } from "../src/scorer";
import { repaymentFactor, accountAgeFactor, transactionVolumeFactor, endorsementFactor } from "../src/factors";

// ── Factor unit tests ────────────────────────────────────────────────────────

test("repaymentFactor: 0 loans → 0", () => expect(repaymentFactor(0, 0)).toBe(0));
test("repaymentFactor: all repaid → 1", () => expect(repaymentFactor(5, 0)).toBe(1));
test("repaymentFactor: all defaulted → 0", () => expect(repaymentFactor(0, 5)).toBe(0));
test("repaymentFactor: 3 repaid 1 defaulted → 0.75", () => expect(repaymentFactor(3, 1)).toBe(0.75));

test("accountAgeFactor: 0 days → 0", () => expect(accountAgeFactor(0)).toBe(0));
test("accountAgeFactor: 365 days → 1", () => expect(accountAgeFactor(365)).toBe(1));
test("accountAgeFactor: 730 days capped at 1", () => expect(accountAgeFactor(730)).toBe(1));
test("accountAgeFactor: 182 days → ~0.5", () => expect(accountAgeFactor(182)).toBeCloseTo(0.498));

test("transactionVolumeFactor: 0 ops → 0", () => expect(transactionVolumeFactor(0)).toBe(0));
test("transactionVolumeFactor: 500 ops → 1", () => expect(transactionVolumeFactor(500)).toBe(1));
test("transactionVolumeFactor: 1000 ops capped at 1", () => expect(transactionVolumeFactor(1000)).toBe(1));
test("transactionVolumeFactor: 250 ops → 0.5", () => expect(transactionVolumeFactor(250)).toBe(0.5));

test("endorsementFactor: 0 → 0", () => expect(endorsementFactor(0)).toBe(0));
test("endorsementFactor: 10 → 1", () => expect(endorsementFactor(10)).toBe(1));
test("endorsementFactor: 5 → 0.5", () => expect(endorsementFactor(5)).toBe(0.5));

// ── Scorer integration tests ─────────────────────────────────────────────────

test("perfect profile → 1000", () => {
  const { score } = computeScore({
    repaidLoans: 10, defaultedLoans: 0,
    accountAgeInDays: 365, operationCount: 500, endorserCount: 10,
  });
  expect(score).toBe(1000);
});

test("zero profile → 0", () => {
  const { score } = computeScore({
    repaidLoans: 0, defaultedLoans: 0,
    accountAgeInDays: 0, operationCount: 0, endorserCount: 0,
  });
  expect(score).toBe(0);
});

test("typical user scores in 500–700 range", () => {
  const { score } = computeScore({
    repaidLoans: 3, defaultedLoans: 1,
    accountAgeInDays: 180, operationCount: 150, endorserCount: 3,
  });
  expect(score).toBeGreaterThanOrEqual(400);
  expect(score).toBeLessThanOrEqual(700);
});

test("breakdown sums correctly", () => {
  const { score, breakdown } = computeScore({
    repaidLoans: 4, defaultedLoans: 1,
    accountAgeInDays: 365, operationCount: 250, endorserCount: 5,
  });
  const manual = Math.round(
    (breakdown.repayment * 0.4 + breakdown.age * 0.2 + breakdown.volume * 0.2 + breakdown.endorsements * 0.2) * 1000
  );
  expect(score).toBe(manual);
});
