/** Placeholder — trust graph visualisation comes in Phase 4. */
export default function TrustNetwork({ pubkey }: { pubkey: string }) {
  return (
    <div>
      <p>Trust network for {pubkey.slice(0, 8)}…</p>
      <p style={{ color: "#888" }}>Graph visualisation coming soon.</p>
    </div>
  );
}
