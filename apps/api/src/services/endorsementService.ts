import { Endorsement } from "../models/endorsement";
import { randomUUID } from "crypto";

// In-memory store — replaced by PostgreSQL in a later phase
const endorsements = new Map<string, Endorsement>();

export function addEndorsement(endorserPubkey: string, borrowerPubkey: string): Endorsement {
  if (endorserPubkey === borrowerPubkey) throw new Error("Cannot endorse yourself");

  const existing = [...endorsements.values()].find(
    (e) => e.endorser_pubkey === endorserPubkey && e.borrower_pubkey === borrowerPubkey
  );
  if (existing) throw new Error("Already endorsed");

  const e: Endorsement = {
    id: randomUUID(),
    endorser_pubkey: endorserPubkey,
    borrower_pubkey: borrowerPubkey,
    created_at: new Date().toISOString(),
  };
  endorsements.set(e.id, e);
  return e;
}

export function getEndorsementsFor(borrowerPubkey: string): Endorsement[] {
  return [...endorsements.values()].filter((e) => e.borrower_pubkey === borrowerPubkey);
}

export function getEndorsementCount(borrowerPubkey: string): number {
  return getEndorsementsFor(borrowerPubkey).length;
}
