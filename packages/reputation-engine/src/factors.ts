/**
 * Individual scoring factors.
 * Each returns a value in [0, 1] which is then weighted.
 */

/** 40% weight — ratio of repaid loans to total closed loans. */
export function repaymentFactor(repaid: number, defaulted: number): number {
  const total = repaid + defaulted;
  if (total === 0) return 0;
  return repaid / total;
}

/** 20% weight — account age in days, capped at 365. */
export function accountAgeFactor(ageInDays: number): number {
  return Math.min(ageInDays / 365, 1);
}

/** 20% weight — total operation count, capped at 500. */
export function transactionVolumeFactor(opCount: number): number {
  return Math.min(opCount / 500, 1);
}

/** 20% weight — number of active endorsers, capped at 10. */
export function endorsementFactor(endorserCount: number): number {
  return Math.min(endorserCount / 10, 1);
}
