import { Horizon, Asset, Keypair, TransactionBuilder, Operation, Networks, BASE_FEE } from "@stellar/stellar-sdk";

const HORIZON_URL = process.env.STELLAR_HORIZON_URL ?? "https://horizon-testnet.stellar.org";
const NETWORK = process.env.STELLAR_NETWORK === "mainnet" ? Networks.PUBLIC : Networks.TESTNET;

export const server = new Horizon.Server(HORIZON_URL);

/**
 * Establish a trustline from `accountKeypair` to `asset`.
 * The account must already exist and be funded.
 */
export async function establishTrustline(
  accountKeypair: Keypair,
  asset: Asset,
  limit: string = "10000"
): Promise<Horizon.HorizonApi.SubmitTransactionResponse> {
  const account = await server.loadAccount(accountKeypair.publicKey());
  const tx = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: NETWORK })
    .addOperation(Operation.changeTrust({ asset, limit }))
    .setTimeout(30)
    .build();
  tx.sign(accountKeypair);
  return server.submitTransaction(tx);
}

/**
 * Issue `amount` of `asset` from `issuerKeypair` to `destinationPubkey`.
 * Destination must already have a trustline.
 */
export async function issueAsset(
  issuerKeypair: Keypair,
  destinationPubkey: string,
  asset: Asset,
  amount: string
): Promise<Horizon.HorizonApi.SubmitTransactionResponse> {
  const issuerAccount = await server.loadAccount(issuerKeypair.publicKey());
  const tx = new TransactionBuilder(issuerAccount, { fee: BASE_FEE, networkPassphrase: NETWORK })
    .addOperation(
      Operation.payment({ destination: destinationPubkey, asset, amount })
    )
    .setTimeout(30)
    .build();
  tx.sign(issuerKeypair);
  return server.submitTransaction(tx);
}
