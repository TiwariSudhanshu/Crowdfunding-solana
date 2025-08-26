import * as anchor from "@coral-xyz/anchor";
import idl from "../idl/crowdfunding.json";
import { useAnchorWallet, useConnection } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { useMemo } from "react";

// const programId = new PublicKey(process.env.NEXT_PUBLIC_PROGRAM_ID!);

export function useProgram() {
  const wallet = useAnchorWallet();
  const { connection } = useConnection();

  const program = useMemo(() => {
    if (!wallet) {
      console.log("Wallet not ready:", wallet);
      return null;
    }

    // ✅ CRITICAL: Create provider with proper wallet signing interface
    const provider = new anchor.AnchorProvider(
      connection,
      {
        // ✅ Ensure the wallet has the correct signing interface
        publicKey: wallet.publicKey,
        signTransaction: wallet.signTransaction,
        signAllTransactions: wallet.signAllTransactions,
      } as anchor.Wallet,
      {
        preflightCommitment: "processed",
        commitment: "processed",
      }
    );

    // ✅ CRITICAL: Set the provider globally for Anchor
    anchor.setProvider(provider);

    // ✅ Create program with proper typing
    const program = new anchor.Program(idl as anchor.Idl, provider);

    console.log("Program created with ID:", program.programId.toBase58());
    console.log("Provider wallet:", provider.wallet.publicKey.toBase58());
    
    // ✅ Verify wallet signing functions exist
    console.log("Wallet signTransaction exists:", !!wallet.signTransaction);
    console.log("Wallet signAllTransactions exists:", !!wallet.signAllTransactions);

    return program;
  }, [wallet, connection]);

  return { program, wallet };
}

// ✅ Alternative useProgram hook if the above doesn't work
export function useProgramAlternative() {
  const wallet = useAnchorWallet();
  const { connection } = useConnection();

  const program = useMemo(() => {
    if (!wallet) {
      return null;
    }

    // ✅ Use the wallet directly as is
    const provider = new anchor.AnchorProvider(connection, wallet, {
      preflightCommitment: "processed", 
      commitment: "processed",
    });

    // ✅ Set provider globally
    anchor.setProvider(provider);

    // ✅ Create program instance
    const program = new anchor.Program(idl as anchor.Idl, provider);

    console.log("Alternative program setup complete");
    console.log("Program ID:", program.programId.toBase58());

    return program;
  }, [wallet, connection]);

  return { program, wallet };
}