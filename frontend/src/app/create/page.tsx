"use client"

import type React from "react"

import { useState } from "react"
import * as anchor from "@coral-xyz/anchor"
import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { PublicKey } from "@solana/web3.js"
import { useProgram } from "@/lib/useProgram"
import { toast } from "sonner"
import { ArrowLeft, Wallet } from "lucide-react"
import Link from "next/link"

export default function CreateCampaignPage() {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [goal, setGoal] = useState("")
  const [deadline, setDeadline] = useState("")
  const [loader, setLoader] = useState(false)

  const { publicKey, connected } = useWallet()
  const { connection } = useConnection()
  const { program, wallet } = useProgram()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoader(true)

    try {
      if (!connected || !publicKey || !program || !wallet) {
        toast.error("Please connect your wallet and wait for the program to load.")
        return
      }

      const balance = await connection.getBalance(publicKey)
      const balanceInSOL = balance / anchor.web3.LAMPORTS_PER_SOL
      if (balanceInSOL < 0.01) {
        toast.error(
          `Insufficient SOL balance (${balanceInSOL.toFixed(4)} SOL). Please top up from https://faucet.solana.com/`,
        )
        return
      }

      if (!title.trim() || !description.trim() || !goal || !deadline) {
        toast.error("Please fill in all required fields.")
        return
      }

      const goalAmount = new anchor.BN(Math.floor(Number(goal) * anchor.web3.LAMPORTS_PER_SOL))
      const deadlineTimestamp = new anchor.BN(Math.floor(new Date(deadline).getTime() / 1000))

      if (deadlineTimestamp.toNumber() <= Math.floor(Date.now() / 1000)) {
        toast.error("Deadline must be in the future.")
        return
      }

      const [campaignPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("campaign"), publicKey.toBuffer(), Buffer.from(title)],
        program.programId,
      )

      const [vaultPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("vault"), publicKey.toBuffer(), Buffer.from(title)],
        program.programId,
      )

      const signature = await program.methods.createCampaign(title, description, goalAmount, deadlineTimestamp).rpc()

      const latestBlockhash = await connection.getLatestBlockhash()
      await connection.confirmTransaction(
        {
          signature,
          blockhash: latestBlockhash.blockhash,
          lastValidBlockHeight: latestBlockhash.lastValidBlockHeight,
        },
        "confirmed",
      )

      setTitle("")
      setDescription("")
      setGoal("")
      setDeadline("")

      toast.success(
        "🎉 Campaign created successfully!"
      )
    } catch (error: any) {
      let userMessage = "Unknown error occurred"

      if (error instanceof anchor.AnchorError) {
        const errorCode = error.error?.errorCode?.code
        const errorMessage = error.error?.errorMessage

        if (errorCode === "AccountNotSigner") {
          userMessage = "Signing error. Please reconnect your wallet."
        } else if (errorCode === "AccountAlreadyInUse") {
          userMessage = "Campaign with this title already exists. Use a different title."
        } else if (errorCode === "InsufficientFunds") {
          userMessage = "Insufficient SOL balance."
        } else {
          userMessage = `Program Error (${errorCode}): ${errorMessage || "Unknown program error"}`
        }
      } else if (error?.message?.includes("User rejected")) {
        userMessage = "Transaction was cancelled."
      } else if (error?.message?.includes("insufficient funds")) {
        userMessage = "Insufficient SOL balance."
      } else if (error?.message?.includes("blockhash not found")) {
        userMessage = "Network issue. Please try again."
      } else if (error?.message?.includes("Simulation failed")) {
        userMessage = `Transaction simulation failed: ${error.message}`
      }

      toast.error(`❌ Error: ${userMessage}`)
    } finally {
      setLoader(false)
    }
  }

  if (!connected || !publicKey) {
    return (
      <div className="min-h-screen bg-slate-900 relative">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(30,64,175,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(30,64,175,0.03)_1px,transparent_1px)] bg-[size:20px_20px]"></div>

        <header className="relative border-b border-slate-700/50 bg-slate-800/80 backdrop-blur-xl">
          <div className="container mx-auto px-6 py-5">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-slate-400 hover:text-white transition-colors">
                <ArrowLeft className="w-6 h-6" />
              </Link>
              <h1 className="text-2xl font-bold text-white">Create Campaign</h1>
            </div>
          </div>
        </header>

        <div className="relative flex items-center justify-center min-h-[calc(100vh-80px)]">
          <div className="text-center bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-12">
            <div className="w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Wallet className="w-8 h-8 text-slate-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Connect Your Wallet</h2>
            <p className="text-slate-400">You need to connect your wallet to create a campaign.</p>
          </div>
        </div>
      </div>
    )
  }

  if (!program) {
    return (
      <div className="min-h-screen bg-slate-900 relative">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(30,64,175,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(30,64,175,0.03)_1px,transparent_1px)] bg-[size:20px_20px]"></div>

        <header className="relative border-b border-slate-700/50 bg-slate-800/80 backdrop-blur-xl">
          <div className="container mx-auto px-6 py-5">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-slate-400 hover:text-white transition-colors">
                <ArrowLeft className="w-6 h-6" />
              </Link>
              <h1 className="text-2xl font-bold text-white">Create Campaign</h1>
            </div>
          </div>
        </header>

        <div className="relative flex items-center justify-center min-h-[calc(100vh-80px)]">
          <div className="text-center bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-12">
            <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <h2 className="text-2xl font-bold text-white mb-2">Loading Program...</h2>
            <p className="text-slate-400">Please wait while the program initializes.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 relative">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(30,64,175,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(30,64,175,0.03)_1px,transparent_1px)] bg-[size:20px_20px]"></div>

      {/* Header with back navigation */}
      <header className="relative border-b border-slate-700/50 bg-slate-800/80 backdrop-blur-xl">
        <div className="container mx-auto px-6 py-5">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-slate-400 hover:text-white transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <h1 className="text-2xl font-bold text-white">Create Campaign</h1>
          </div>
        </div>
      </header>

      <div className="relative container mx-auto px-6 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold tracking-tight text-white mb-4">Create New Campaign</h2>
            <p className="text-xl text-slate-400">Launch your project and start raising funds from the community</p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 shadow-xl rounded-2xl p-8">
            <form className="space-y-8" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-slate-300 mb-3">
                  Campaign Title *
                </label>
                <input
                  type="text"
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
                  placeholder="Enter your campaign title"
                  required
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-slate-300 mb-3">
                  Description *
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={6}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 resize-none"
                  placeholder="Describe your campaign and what you hope to achieve..."
                  required
                ></textarea>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="goal" className="block text-sm font-medium text-slate-300 mb-3">
                    Goal Amount (SOL) *
                  </label>
                  <input
                    type="number"
                    id="goal"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    min="0"
                    step="0.01"
                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
                    placeholder="0.0"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="deadline" className="block text-sm font-medium text-slate-300 mb-3">
                    Deadline *
                  </label>
                  <input
                    type="date"
                    id="deadline"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loader || !program}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white py-4 px-6 rounded-lg font-medium text-lg transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/25"
              >
                {loader ? (
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Creating Campaign...
                  </div>
                ) : !program ? (
                  "Program Loading..."
                ) : (
                  "Create Campaign"
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
