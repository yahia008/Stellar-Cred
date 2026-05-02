"use client";
import { useState, useCallback } from "react";

interface WalletState {
  pubkey: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
}

/**
 * Minimal wallet hook — at 20% this reads the pubkey from a manual input.
 * Full Freighter/Albedo integration comes in a later phase.
 */
export function useStellarWallet(): WalletState {
  const [pubkey, setPubkey] = useState<string | null>(null);

  const connect = useCallback(async () => {
    const key = window.prompt("Enter your Stellar public key (G...)");
    if (key && /^G[A-Z2-7]{55}$/.test(key)) {
      setPubkey(key);
    } else if (key) {
      alert("Invalid Stellar public key");
    }
  }, []);

  const disconnect = useCallback(() => setPubkey(null), []);

  return { pubkey, connect, disconnect };
}
