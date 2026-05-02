import request from "supertest";
import { app } from "../index";

jest.mock("../services/reputationService", () => ({
  computeScore: jest.fn().mockResolvedValue({ score: 600, breakdown: { repayment: 0.75, age: 0.5, volume: 0.3, endorsements: 0.2 } }),
  isEligible: jest.fn().mockReturnValue(true),
}));

const PUBKEY = "G" + "A".repeat(55);
const OTHER  = "G" + "B".repeat(55);
const AUTH   = `Bearer ${PUBKEY}`;

test("GET /health returns ok", async () => {
  const res = await request(app).get("/health");
  expect(res.status).toBe(200);
  expect(res.body.status).toBe("ok");
});

test("POST /loans creates loan", async () => {
  const res = await request(app)
    .post("/loans").set("Authorization", AUTH)
    .send({ amount: 1000, duration_days: 30 });
  expect(res.status).toBe(201);
  expect(res.body.status).toBe("active");
});

test("POST /loans rejects bad amount", async () => {
  const res = await request(app)
    .post("/loans").set("Authorization", AUTH)
    .send({ amount: -1, duration_days: 30 });
  expect(res.status).toBe(400);
});

test("GET /loans/:id returns loan", async () => {
  const create = await request(app)
    .post("/loans").set("Authorization", AUTH)
    .send({ amount: 500, duration_days: 7 });
  const res = await request(app).get(`/loans/${create.body.id}`).set("Authorization", AUTH);
  expect(res.status).toBe(200);
  expect(res.body.id).toBe(create.body.id);
});

test("GET /loans/:id 404 for unknown", async () => {
  const res = await request(app).get("/loans/bad-id").set("Authorization", AUTH);
  expect(res.status).toBe(404);
});

test("PATCH /loans/:id/repay updates status", async () => {
  const create = await request(app)
    .post("/loans").set("Authorization", AUTH)
    .send({ amount: 200, duration_days: 14 });
  const res = await request(app).patch(`/loans/${create.body.id}/repay`).set("Authorization", AUTH);
  expect(res.status).toBe(200);
  expect(res.body.status).toBe("repaid");
});

test("GET /reputation/:pubkey returns score + breakdown", async () => {
  const res = await request(app).get(`/reputation/${PUBKEY}`).set("Authorization", AUTH);
  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty("score");
  expect(res.body).toHaveProperty("breakdown");
});

test("POST /endorsements creates endorsement", async () => {
  const res = await request(app)
    .post("/endorsements").set("Authorization", AUTH)
    .send({ borrower_pubkey: OTHER });
  expect(res.status).toBe(201);
  expect(res.body.endorser_pubkey).toBe(PUBKEY);
});

test("POST /endorsements rejects self-endorsement", async () => {
  const res = await request(app)
    .post("/endorsements").set("Authorization", AUTH)
    .send({ borrower_pubkey: PUBKEY });
  expect(res.status).toBe(400);
});

test("GET /endorsements/:pubkey lists endorsements", async () => {
  const res = await request(app).get(`/endorsements/${OTHER}`).set("Authorization", AUTH);
  expect(res.status).toBe(200);
  expect(Array.isArray(res.body)).toBe(true);
});

test("GET /users/me returns pubkey", async () => {
  const res = await request(app).get("/users/me").set("Authorization", AUTH);
  expect(res.status).toBe(200);
  expect(res.body.pubkey).toBe(PUBKEY);
});

test("unauthenticated request returns 401", async () => {
  const res = await request(app).get("/users/me");
  expect(res.status).toBe(401);
});
