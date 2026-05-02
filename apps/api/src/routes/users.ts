import { Router } from "express";
import { requireAuth } from "../middleware/auth";

const router = Router();

// GET /users/me — return the caller's pubkey (profile stub)
router.get("/me", requireAuth, (req, res) => {
  res.json({ pubkey: (req as any).pubkey });
});

export default router;
