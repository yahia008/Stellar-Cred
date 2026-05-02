import { useStellarWallet } from "../hooks/useStellarWallet";

export default function Home() {
  const { pubkey, connect, disconnect } = useStellarWallet();

  return (
    <main style={{ maxWidth: 480, margin: "80px auto", fontFamily: "sans-serif" }}>
      <h1>StellarCred</h1>
      <p>Trust-based, collateral-free lending on Stellar.</p>
      {pubkey ? (
        <>
          <p>Connected: {pubkey.slice(0, 8)}…</p>
          <a href="/dashboard">Go to Dashboard</a>
          <br />
          <button onClick={disconnect}>Disconnect</button>
        </>
      ) : (
        <button onClick={connect}>Connect Wallet</button>
      )}
    </main>
  );
}
