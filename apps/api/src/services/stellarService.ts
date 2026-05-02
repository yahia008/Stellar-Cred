import { Horizon } from "@stellar/stellar-sdk";

const HORIZON_URL =
  process.env.STELLAR_HORIZON_URL ?? "https://horizon-testnet.stellar.org";

const server = new Horizon.Server(HORIZON_URL);

export async function getAccount(pubkey: string) {
  return server.loadAccount(pubkey);
}

export async function getOperationCount(pubkey: string): Promise<number> {
  const ops = await server.operations().forAccount(pubkey).limit(200).call();
  return ops.records.length;
}

export async function getAccountAgeInDays(pubkey: string): Promise<number> {
  const ops = await server.operations().forAccount(pubkey).order("asc").limit(1).call();
  if (ops.records.length === 0) return 0;
  const created = new Date(ops.records[0].created_at);
  return Math.floor((Date.now() - created.getTime()) / 86_400_000);
}
