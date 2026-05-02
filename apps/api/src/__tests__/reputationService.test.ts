import { isEligible } from "../services/reputationService";

test("isEligible true at 500", () => expect(isEligible(500)).toBe(true));
test("isEligible true above 500", () => expect(isEligible(750)).toBe(true));
test("isEligible false below 500", () => expect(isEligible(499)).toBe(false));
test("isEligible false at 0", () => expect(isEligible(0)).toBe(false));
