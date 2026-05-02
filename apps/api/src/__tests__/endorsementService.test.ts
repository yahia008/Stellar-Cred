import { addEndorsement, getEndorsementsFor, getEndorsementCount } from "../services/endorsementService";

const A = "G" + "A".repeat(55);
const B = "G" + "B".repeat(55);
const C = "G" + "C".repeat(55);

test("add endorsement", () => {
  const e = addEndorsement(A, B);
  expect(e.endorser_pubkey).toBe(A);
  expect(e.borrower_pubkey).toBe(B);
});

test("getEndorsementsFor returns correct list", () => {
  addEndorsement(C, B);
  const list = getEndorsementsFor(B);
  expect(list.length).toBeGreaterThanOrEqual(2);
  expect(list.every((e) => e.borrower_pubkey === B)).toBe(true);
});

test("getEndorsementCount", () => {
  expect(getEndorsementCount(B)).toBeGreaterThanOrEqual(2);
});

test("cannot endorse yourself", () => {
  expect(() => addEndorsement(A, A)).toThrow("Cannot endorse yourself");
});

test("cannot endorse same person twice", () => {
  expect(() => addEndorsement(A, B)).toThrow("Already endorsed");
});
