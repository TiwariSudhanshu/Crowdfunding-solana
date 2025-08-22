"use client";

import * as anchor from "@project-serum/anchor";
import { useAnchorWallet, useConnection } from "@solana/wallet-adapter-react";
import idl from "../idl/crowdfunding.json"
import { PublicKey } from "@solana/web3.js";

const programId = new PublicKey(process.env.NEXT_PUBLIC_PROGRAM_ID!);

export function useProgram() {
    const wallet = useAnchorWallet();
    const {connection} = useConnection();

    if(!wallet) return null;
    const provider = new anchor.AnchorProvider(connection ,wallet, {preflightCommitment: "processed"});

      return new anchor.Program(idl as any, programId, provider);
      
}