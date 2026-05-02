import { createLoan, getLoan, getLoansByBorrower, updateStatus } from "../services/loanService";

const PUBKEY = "G" + "A".repeat(55);

test("createLoan returns active loan", () => {
  const loan = createLoan(PUBKEY, 1000, 30);
  expect(loan.status).toBe("active");
  expect(loan.borrower_pubkey).toBe(PUBKEY);
  expect(loan.amount).toBe(1000);
  expect(loan.id).toBeTruthy();
});

test("getLoan retrieves by id", () => {
  const loan = createLoan(PUBKEY, 500, 7);
  expect(getLoan(loan.id)).toEqual(loan);
});

test("getLoan returns undefined for unknown id", () => {
  expect(getLoan("nonexistent")).toBeUndefined();
});

test("getLoansByBorrower filters correctly", () => {
  const other = "G" + "B".repeat(55);
  createLoan(PUBKEY, 100, 5);
  createLoan(other, 200, 5);
  const mine = getLoansByBorrower(PUBKEY);
  expect(mine.every((l) => l.borrower_pubkey === PUBKEY)).toBe(true);
});

test("updateStatus changes loan status", () => {
  const loan = createLoan(PUBKEY, 300, 14);
  const updated = updateStatus(loan.id, "repaid");
  expect(updated.status).toBe("repaid");
});

test("updateStatus throws for unknown id", () => {
  expect(() => updateStatus("bad-id", "repaid")).toThrow("Loan not found");
});
