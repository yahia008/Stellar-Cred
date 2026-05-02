import { Request, Response, NextFunction } from "express";

/**
 * Minimal auth middleware.
 * Expects header:  Authorization: Bearer <stellar-pubkey>
 * At 20% completion this just validates the header is present and looks like
 * a Stellar public key (G... 56 chars). Full signature verification comes later.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Missing Authorization header" });
    return;
  }
  const pubkey = header.slice(7);
  if (!/^G[A-Z2-7]{55}$/.test(pubkey)) {
    res.status(401).json({ error: "Invalid Stellar public key" });
    return;
  }
  (req as any).pubkey = pubkey;
  next();
}
