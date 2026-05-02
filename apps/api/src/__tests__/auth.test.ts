import { requireAuth } from "../middleware/auth";
import { Request, Response, NextFunction } from "express";

function makeReq(authHeader?: string): Partial<Request> {
  return { headers: { authorization: authHeader } } as any;
}
const res = {
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
} as unknown as Response;
const next: NextFunction = jest.fn();

beforeEach(() => jest.clearAllMocks());

test("passes with valid pubkey", () => {
  const pubkey = "G" + "A".repeat(55);
  requireAuth(makeReq(`Bearer ${pubkey}`) as Request, res, next);
  expect(next).toHaveBeenCalled();
});

test("rejects missing header", () => {
  requireAuth(makeReq() as Request, res, next);
  expect(res.status).toHaveBeenCalledWith(401);
  expect(next).not.toHaveBeenCalled();
});

test("rejects invalid pubkey", () => {
  requireAuth(makeReq("Bearer notapubkey") as Request, res, next);
  expect(res.status).toHaveBeenCalledWith(401);
  expect(next).not.toHaveBeenCalled();
});
