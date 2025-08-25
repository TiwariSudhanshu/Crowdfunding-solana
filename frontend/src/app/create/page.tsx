"use client";

import { useState } from "react";
import * as anchor from "@coral-xyz/anchor";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { PublicKey, Transaction, SystemProgram } from "@solana/web3.js";
import { useProgram } from "@/lib/useProgram";

export default function CreateCampaignPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [goal, setGoal] = useState("");
  const [deadline, setDeadline] = useState("");
  const [loader, setLoader] = useState(false);

  // Get wallet and connection from hooks
  const { publicKey, sendTransaction, signTransaction, connected } = useWallet();
  const { connection } = useConnection();
  const { program, wallet } = useProgram(); // Using your custom program hook

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoader(true);

  console.log("🚀 =================================");
  console.log("🚀 STARTING CAMPAIGN CREATION - Anchor 0.31.1");
  console.log("🚀 =================================");

  try {
    // ✅ Step 1: Comprehensive Wallet & Program Check
    console.log("📋 Step 1: Checking wallet and program setup...");
    console.log("   - Connected:", connected);
    console.log("   - Public Key:", publicKey?.toBase58());
    console.log("   - Program Available:", !!program);
    console.log("   - Anchor Wallet Available:", !!wallet);
    console.log("   - Program ID:", program?.programId.toBase58());
    console.log("   - Wallet signTransaction:", !!wallet?.signTransaction);
    console.log("   - Wallet signAllTransactions:", !!wallet?.signAllTransactions);

    if (!connected || !publicKey || !program || !wallet) {
      console.error("❌ Wallet or program not ready");
      alert("Please connect your wallet first and wait for the program to load");
      return;
    }

    // ✅ Step 2: Balance Check
    console.log("💰 Step 2: Checking wallet balance...");
    const balance = await connection.getBalance(publicKey);
    const balanceInSOL = balance / anchor.web3.LAMPORTS_PER_SOL;
    console.log("   - Balance (SOL):", balanceInSOL);

    if (balanceInSOL < 0.01) {
      console.error("❌ Insufficient balance");
      alert(`Insufficient SOL balance (${balanceInSOL.toFixed(4)} SOL). Please add more SOL from https://faucet.solana.com/`);
      return;
    }

    // ✅ Step 3: Input Validation and Conversion
    console.log("🔍 Step 3: Validating and converting inputs...");
    console.log("   - Title:", title);
    console.log("   - Description length:", description.length);
    console.log("   - Goal:", goal);
    console.log("   - Deadline:", deadline);

    if (!title.trim() || !description.trim() || !goal || !deadline) {
      console.error("❌ Missing required fields");
      alert("Please fill in all required fields");
      return;
    }

    const goalAmount = new anchor.BN(Math.floor(Number(goal) * anchor.web3.LAMPORTS_PER_SOL));
    const deadlineTimestamp = new anchor.BN(Math.floor(new Date(deadline).getTime() / 1000));
    
    console.log("   - Goal amount (lamports):", goalAmount.toString());
    console.log("   - Deadline timestamp:", deadlineTimestamp.toString());
    console.log("   - Current timestamp:", Math.floor(Date.now() / 1000));

    if (deadlineTimestamp.toNumber() <= Math.floor(Date.now() / 1000)) {
      console.error("❌ Deadline must be in the future");
      alert("Deadline must be in the future");
      return;
    }

    // ✅ Step 4: Generate Program Derived Addresses
    console.log("🏷️  Step 4: Generating PDAs...");
    
    const [campaignPda, campaignBump] = PublicKey.findProgramAddressSync(
      [Buffer.from("campaign"), publicKey.toBuffer(), Buffer.from(title)],
      program.programId
    );
    
    const [vaultPda, vaultBump] = PublicKey.findProgramAddressSync(
      [Buffer.from("vault"), publicKey.toBuffer(), Buffer.from(title)],
      program.programId
    );

    console.log("   - Campaign PDA:", campaignPda.toBase58());
    console.log("   - Campaign Bump:", campaignBump);
    console.log("   - Vault PDA:", vaultPda.toBase58());
    console.log("   - Vault Bump:", vaultBump);

    // ✅ Step 5: Create Campaign Transaction - Anchor 0.31.1 Method
    console.log("🔨 Step 5: Creating campaign transaction...");

    // Method 1: Direct RPC call (most reliable for Anchor 0.31.1)
    try {
      console.log("   - Attempting Method 1: Direct .rpc() call");
      
      const signature = await program.methods
        .createCampaign(title, description, goalAmount, deadlineTimestamp)
        .accountsPartial({
          campaign: campaignPda,
          vault: vaultPda,
          creator: publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();

      console.log("   ✅ Method 1 successful! Transaction signature:", signature);

      // ✅ Step 6: Confirm Transaction
      console.log("⏳ Step 6: Confirming transaction...");
      
      const latestBlockhash = await connection.getLatestBlockhash();
      await connection.confirmTransaction({
        signature,
        blockhash: latestBlockhash.blockhash,
        lastValidBlockHeight: latestBlockhash.lastValidBlockHeight,
      }, 'confirmed');

      console.log("   ✅ Transaction confirmed!");

      // ✅ SUCCESS!
      console.log("🎉 =================================");
      console.log("🎉 CAMPAIGN CREATION SUCCESSFUL!");
      console.log("🎉 =================================");
      console.log("   - Transaction Signature:", signature);
      console.log("   - Explorer URL:", `https://explorer.solana.com/tx/${signature}?cluster=devnet`);
      console.log("   - Campaign PDA:", campaignPda.toBase58());
      console.log("   - Vault PDA:", vaultPda.toBase58());

      // Reset form
      setTitle("");
      setDescription("");
      setGoal("");
      setDeadline("");
      
      alert(`🎉 Campaign created successfully!\n\nTransaction: ${signature}\n\nView on Explorer: https://explorer.solana.com/tx/${signature}?cluster=devnet`);

      return; // Exit successful path

    } catch (method1Error: any) {
      console.log("   ❌ Method 1 failed, trying Method 2...");
      console.error("   - Method 1 Error:", method1Error);

      // Method 2: Using .accounts() instead of .accountsPartial()
      try {
        console.log("   - Attempting Method 2: Using .accounts()");
        
        const signature = await program.methods
          .createCampaign(title, description, goalAmount, deadlineTimestamp)
          .accounts({
            campaign: campaignPda,
            vault: vaultPda,
            creator: publicKey,
            systemProgram: SystemProgram.programId,
          })
          .rpc();

        console.log("   ✅ Method 2 successful! Transaction signature:", signature);

        // Confirm transaction
        const latestBlockhash = await connection.getLatestBlockhash();
        await connection.confirmTransaction({
          signature,
          blockhash: latestBlockhash.blockhash,
          lastValidBlockHeight: latestBlockhash.lastValidBlockHeight,
        }, 'confirmed');

        // Success handling
        console.log("🎉 Campaign created successfully via Method 2!");
        setTitle("");
        setDescription("");
        setGoal("");
        setDeadline("");
        
        alert(`🎉 Campaign created successfully!\n\nTransaction: ${signature}\n\nView on Explorer: https://explorer.solana.com/tx/${signature}?cluster=devnet`);
        
        return; // Exit successful path

      } catch (method2Error: any) {
        console.log("   ❌ Method 2 failed, trying Method 3...");
        console.error("   - Method 2 Error:", method2Error);

        // Method 3: Manual transaction building with sendTransaction
        try {
          console.log("   - Attempting Method 3: Manual transaction + sendTransaction");
          
          const instruction = await program.methods
            .createCampaign(title, description, goalAmount, deadlineTimestamp)
            .accounts({
              campaign: campaignPda,
              vault: vaultPda,
              creator: publicKey,
              systemProgram: SystemProgram.programId,
            })
            .instruction();

          // Build transaction manually
          const transaction = new Transaction().add(instruction);
          
          // Get latest blockhash
          const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
          transaction.recentBlockhash = blockhash;
          transaction.feePayer = publicKey;

          console.log("   - Transaction built, sending via wallet adapter...");

          // Send via wallet adapter
          const signature = await sendTransaction(transaction, connection, {
            skipPreflight: false,
            preflightCommitment: 'processed',
          });

          console.log("   ✅ Method 3 successful! Transaction signature:", signature);

          // Confirm transaction
          await connection.confirmTransaction({
            signature,
            blockhash,
            lastValidBlockHeight,
          }, 'confirmed');

          // Success handling
          console.log("🎉 Campaign created successfully via Method 3!");
          setTitle("");
          setDescription("");
          setGoal("");
          setDeadline("");
          
          alert(`🎉 Campaign created successfully!\n\nTransaction: ${signature}\n\nView on Explorer: https://explorer.solana.com/tx/${signature}?cluster=devnet`);
          
          return; // Exit successful path

        } catch (method3Error: any) {
          console.error("   ❌ All methods failed!");
          console.error("   - Method 3 Error:", method3Error);
          
          // If all methods fail, throw the most informative error
          throw method1Error instanceof anchor.AnchorError ? method1Error : method3Error;
        }
      }
    }

  } catch (error: any) {
    console.log("❌ =================================");
    console.log("❌ TRANSACTION FAILED");
    console.log("❌ =================================");
    console.error("   - Error object:", error);
    console.error("   - Error name:", error?.name);
    console.error("   - Error message:", error?.message);
    console.error("   - Error code:", error?.code);

    // Enhanced error analysis for Anchor 0.31.1
    let userMessage = "Unknown error occurred";
    
    if (error instanceof anchor.AnchorError) {
      console.error("   - Anchor Error Code:", error.error?.errorCode?.code);
      console.error("   - Anchor Error Number:", error.error?.errorCode?.number);
      console.error("   - Anchor Error Message:", error.error?.errorMessage);
      
      const errorCode = error.error?.errorCode?.code;
      const errorMessage = error.error?.errorMessage;
      
      if (errorCode === 'AccountNotSigner') {
        userMessage = `
🔐 Signing Error: Your wallet needs to properly sign this transaction.

This usually means:
• Your wallet connection has an issue - try disconnecting and reconnecting
• Your program IDL might be outdated - run 'anchor build' to regenerate
• There's a mismatch between your program and frontend setup

Technical details: ${errorMessage}

Try: 1) Refresh page 2) Reconnect wallet 3) Check your program deployment`;
      } else if (errorCode === 'AccountAlreadyInUse') {
        userMessage = "Campaign with this title already exists. Please use a different title.";
      } else if (errorCode === 'InsufficientFunds') {
        userMessage = "Insufficient SOL balance for this transaction. Please add more SOL to your wallet.";
      } else {
        userMessage = `Program Error (${errorCode}): ${errorMessage || 'Unknown program error'}`;
      }
    } else if (error?.message?.includes('User rejected')) {
      userMessage = "Transaction was cancelled. Please try again and approve in your wallet.";
    } else if (error?.message?.includes('insufficient funds')) {
      userMessage = "Insufficient SOL balance. Please add more SOL to your wallet.";
    } else if (error?.message?.includes('blockhash not found')) {
      userMessage = "Network issue. Please try again in a moment.";
    } else if (error?.message?.includes('Simulation failed')) {
      userMessage = `Transaction simulation failed. This might be a program logic error.\n\nDetails: ${error.message}`;
    }

    alert(`❌ Error: ${userMessage}\n\nCheck browser console for detailed logs.`);

  } finally {
    setLoader(false);
    console.log("🏁 Transaction process completed");
  }
};

  // Test wallet connection function
  const testWalletConnection = async () => {
    if (!publicKey || !sendTransaction) {
      alert("Wallet not connected");
      return;
    }

    try {
      console.log("Testing wallet connection...");
      
      const balance = await connection.getBalance(publicKey);
      console.log("Wallet balance:", balance / anchor.web3.LAMPORTS_PER_SOL, "SOL");
      
      const testTx = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: publicKey,
          lamports: 1,
        })
      );

      const { blockhash } = await connection.getLatestBlockhash();
      testTx.recentBlockhash = blockhash;
      testTx.feePayer = publicKey;

      const signature = await sendTransaction(testTx, connection);
      await connection.confirmTransaction(signature, 'processed');
      
      console.log("✅ Wallet test successful:", signature);
      alert("Wallet connection test passed!");

    } catch (error) {
      console.error("❌ Wallet test failed:", error);
      alert("Wallet test failed. Please reconnect your wallet.");
    }
  };

  // Test program connection
  const testProgramConnection = async () => {
    if (!program) {
      alert("Program not loaded");
      return;
    }

    try {
      console.log("Testing program connection...");
      console.log("Program ID:", program.programId.toBase58());
      console.log("Program Provider:", program.provider.publicKey?.toBase58());
      
      // Try to get program account info
      const programAccount = await connection.getAccountInfo(program.programId);
      console.log("Program account exists:", !!programAccount);
      console.log("Program account owner:", programAccount?.owner.toBase58());
      
      alert("Program connection test passed!");
    } catch (error) {
      console.error("❌ Program test failed:", error);
      alert("Program test failed. Check console for details.");
    }
  };

  // Show connection status
  if (!connected || !publicKey) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4 text-white">Please Connect Your Wallet</h1>
          <p className="text-gray-400">You need to connect your wallet to create a campaign.</p>
        </div>
      </div>
    );
  }

  // Show program loading status
  if (!program) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4 text-white">Loading Program...</h1>
          <p className="text-gray-400">Please wait while the program initializes.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-extrabold tracking-tight text-white mb-4">
              Create New Campaign
            </h1>
            <p className="text-gray-400">
              Launch your project and start raising funds from the community
            </p>
            
            {/* Debug Info */}
            <div className="mt-4 p-4 bg-white/5 rounded-lg text-sm text-gray-400">
              <p>Wallet: {publicKey.toBase58()}</p>
              <p>Connected: {connected ? "Yes" : "No"}</p>
              <p>Program ID: {program.programId.toBase58()}</p>
              <p>Program Loaded: {program ? "Yes" : "No"}</p>
              <p>Anchor Version: 0.31.1</p>
              <div className="flex gap-2 mt-2">
                <button 
                  onClick={testWalletConnection}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Test Wallet
                </button>
                <button 
                  onClick={testProgramConnection}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  Test Program
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 shadow-xl rounded-2xl p-8">
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Campaign Title
                </label>
                <input
                  type="text"
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 focus:shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all"
                  placeholder="Enter your campaign title"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Description
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={6}
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 focus:shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all resize-none"
                  placeholder="Describe your campaign and what you hope to achieve"
                  required
                ></textarea>
              </div>

              <div>
                <label
                  htmlFor="goal"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Goal Amount (SOL)
                </label>
                <input
                  type="number"
                  id="goal"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 focus:shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all"
                  placeholder="0.0"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="deadline"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Deadline
                </label>
                <input
                  type="date"
                  id="deadline"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 focus:shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loader || !program}
                className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white py-3 px-6 rounded-lg font-medium hover:scale-105 hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:hover:scale-100"
              >
                {loader ? "Creating Campaign..." : !program ? "Program Loading..." : "Create Campaign"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}