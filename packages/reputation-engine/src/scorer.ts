import {
  repaymentFactor,
  accountAgeFactor,
  transactionVolumeFactor,
  endorsementFactor,
} from "./factors";

export interface ScoreInput {
  repaidLoans: number;
  defaultedLoans: number;
  accountAgeInDays: number;
  operationCount: number;
  endorserCount: number;
}

export interface ScoreResult {
  score: number;        // 0–1000
  breakdown: {
    repayment: number;
    age: number;
    volume: number;
    endorsements: number;
  };
}

const WEIGHTS = { repayment: 0.4, age: 0.2, volume: 0.2, endorsements: 0.2 };

export function computeScore(input: ScoreInput): ScoreResult {
  const breakdown = {
    repayment: repaymentFactor(input.repaidLoans, input.defaultedLoans),
    age: accountAgeFactor(input.accountAgeInDays),
    volume: transactionVolumeFactor(input.operationCount),
    endorsements: endorsementFactor(input.endorserCount),
  };

  const raw =
    breakdown.repayment * WEIGHTS.repayment +
    breakdown.age * WEIGHTS.age +
    breakdown.volume * WEIGHTS.volume +
    breakdown.endorsements * WEIGHTS.endorsements;

  return { score: Math.round(raw * 1000), breakdown };
}
