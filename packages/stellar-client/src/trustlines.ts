import { Horizon } from "@stellar/stellar-sdk";
import { server } from "./assets";

export interface TrustlineInfo {
  assetCode: string;
  assetIssuer: string;
  balance: string;
  limit: string;
}

/** Return all trustlines for an account. */
export async function getTrustlines(pubkey: string): Promise<TrustlineInfo[]> {
  const account = await server.loadAccount(pubkey);
  return account.balances
    .filter((b): b is Horizon.HorizonApi.BalanceLineAsset => b.asset_type !== "native")
    .map((b) => ({
      assetCode: b.asset_code,
      assetIssuer: b.asset_issuer,
      balance: b.balance,
      limit: b.limit,
    }));
}

/** Return the account creation date as a Date object. */
export async function getAccountCreatedAt(pubkey: string): Promise<Date> {
  const ops = await server
    .operations()
    .forAccount(pubkey)
    .order("asc")
    .limit(1)
    .call();
  if (ops.records.length === 0) return new Date();
  return new Date(ops.records[0].created_at);
}
