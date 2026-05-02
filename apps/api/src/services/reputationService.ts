import { getOperationCount, getAccountAgeInDays } from "./stellarService";
import { getEndorsementCount } from "./endorsementService";
import { getLoansByBorrower } from "./loanService";

const MIN_SCORE = 500;

export interface ScoreResult {
  score: number;
  breakdown: {
    repayment: number;
    age: number;
    volume: number;
    endorsements: number;
  };
}

/**
 * Full 4-factor credit score (0–1000).
 *   40% repayment history
 *   20% account age
 *   20% transaction volume
 *   20% endorsements
 */
export async function computeScore(pubkey: string): Promise<ScoreResult> {
  const [opCount, ageInDays, endorserCount] = await Promise.all([
    getOperationCount(pubkey).catch(() => 0),
    getAccountAgeInDays(pubkey).catch(() => 0),
    Promise.resolve(getEndorsementCount(pubkey)),
  ]);

  const loans = getLoansByBorrower(pubkey);
  const repaid = loans.filter((l) => l.status === "repaid").length;
  const defaulted = loans.filter((l) => l.status === "defaulted").length;
  const totalClosed = repaid + defaulted;

  const breakdown = {
    repayment: totalClosed === 0 ? 0 : repaid / totalClosed,
    age: Math.min(ageInDays / 365, 1),
    volume: Math.min(opCount / 500, 1),
    endorsements: Math.min(endorserCount / 10, 1),
  };

  const raw =
    breakdown.repayment * 0.4 +
    breakdown.age * 0.2 +
    breakdown.volume * 0.2 +
    breakdown.endorsements * 0.2;

  return { score: Math.round(raw * 1000), breakdown };
}

export function isEligible(score: number): boolean {
  return score >= MIN_SCORE;
}
