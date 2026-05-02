-- Migration 001: initial schema

CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pubkey      TEXT NOT NULL UNIQUE,
  credit_score INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS loans (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  borrower_pubkey  TEXT NOT NULL REFERENCES users(pubkey),
  amount           BIGINT NOT NULL,
  due_at           TIMESTAMPTZ NOT NULL,
  status           TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','repaid','defaulted')),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS endorsements (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  endorser_pubkey  TEXT NOT NULL REFERENCES users(pubkey),
  borrower_pubkey  TEXT NOT NULL REFERENCES users(pubkey),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (endorser_pubkey, borrower_pubkey),
  CHECK (endorser_pubkey <> borrower_pubkey)
);

CREATE INDEX IF NOT EXISTS idx_loans_borrower ON loans(borrower_pubkey);
CREATE INDEX IF NOT EXISTS idx_endorsements_borrower ON endorsements(borrower_pubkey);
