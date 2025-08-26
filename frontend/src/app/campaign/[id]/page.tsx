"use client"

import { useEffect, useState } from "react"
import { PublicKey } from "@solana/web3.js"
import { useProgram } from "@/lib/useProgram"
import { useWallet } from "@solana/wallet-adapter-react"
import * as anchor from "@coral-xyz/anchor"
import { toast } from "sonner"
import { ArrowLeft, Calendar, Target, TrendingUp, User, Heart, Share2 } from "lucide-react"
import Link from "next/link"

const CircularLoader = () => (
  <div className="flex justify-center items-center py-12">
    <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
  </div>
)

export default function CampaignDetailsPage({ params }: { params: { id: string } }) {
  const { program } = useProgram()
  const { publicKey } = useWallet()

  const [campaign, setCampaign] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [donateModal, setDonateModal] = useState(false)
  const [donationAmount, setDonationAmount] = useState<string>("")
  const [donating, setDonating] = useState(false)

  useEffect(() => {
    const fetchCampaign = async () => {
      if (!program) return
      setLoading(true)
      setError(null)

      try {
        const pubkey = new PublicKey(params.id)
        const account = await (program.account as any).campaign.fetch(pubkey)

        setCampaign({
          id: params.id,
          title: account.title,
          description: account.description,
          goal: account.goal.toNumber() / 1e9, // lamports → SOL
          raised: account.raised.toNumber() / 1e9,
          deadline: new Date(account.deadline.toNumber() * 1000),
          creator: account.creator.toBase58(),
        })
      } catch (err: any) {
        console.error(err)
        setError("Failed to load campaign.")
      } finally {
        setLoading(false)
      }
    }

    fetchCampaign()
  }, [program, params.id])

  // 🔹 Handle donation
  const handleDonate = async () => {
    if (!program || !publicKey || !campaign) return
    try {
      setDonating(true)
      const lamports = Number.parseFloat(donationAmount) * 1e9

      const tx = await program.methods
        .donate(new anchor.BN(lamports))
        .accounts({
          campaign: new PublicKey(campaign.id),
          donor: publicKey,
        })
        .rpc()

      console.log("Donation successful:", tx)
      toast.success("Donation successful! ✅")

      setDonateModal(false)
      setDonationAmount("")

      // Refresh campaign data
      setCampaign((prev:any) => ({
        ...prev,
        raised: prev.raised + Number.parseFloat(donationAmount),
      }))
    } catch (err) {
      console.error("Donation failed:", err)
      toast.error("Donation failed ❌")
    } finally {
      setDonating(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 relative">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(30,64,175,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(30,64,175,0.03)_1px,transparent_1px)] bg-[size:20px_20px]"></div>

        <header className="relative border-b border-slate-700/50 bg-slate-800/80 backdrop-blur-xl">
          <div className="container mx-auto px-6 py-5">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-slate-400 hover:text-white transition-colors">
                <ArrowLeft className="w-6 h-6" />
              </Link>
              <h1 className="text-2xl font-bold text-white">Campaign Details</h1>
            </div>
          </div>
        </header>

        <div className="relative">
          <CircularLoader />
        </div>
      </div>
    )
  }

  if (error || !campaign) {
    return (
      <div className="min-h-screen bg-slate-900 relative">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(30,64,175,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(30,64,175,0.03)_1px,transparent_1px)] bg-[size:20px_20px]"></div>

        <header className="relative border-b border-slate-700/50 bg-slate-800/80 backdrop-blur-xl">
          <div className="container mx-auto px-6 py-5">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-slate-400 hover:text-white transition-colors">
                <ArrowLeft className="w-6 h-6" />
              </Link>
              <h1 className="text-2xl font-bold text-white">Campaign Details</h1>
            </div>
          </div>
        </header>

        <div className="relative flex justify-center items-center min-h-[calc(100vh-80px)]">
          <div className="text-center bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-12">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-red-400 text-2xl">!</span>
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Campaign Not Found</h2>
            <p className="text-slate-400">{error || "This campaign doesn't exist or has been removed."}</p>
          </div>
        </div>
      </div>
    )
  }

  const progressPercentage = Math.min((campaign.raised / campaign.goal) * 100, 100)
  const daysLeft = Math.max(0, Math.ceil((campaign.deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
  const isExpired = campaign.deadline.getTime() < Date.now()

  return (
    <div className="min-h-screen bg-slate-900 relative">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(30,64,175,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(30,64,175,0.03)_1px,transparent_1px)] bg-[size:20px_20px]"></div>

      {/* Header with back navigation */}
      <header className="relative border-b border-slate-700/50 bg-slate-800/80 backdrop-blur-xl">
        <div className="container mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-slate-400 hover:text-white transition-colors">
                <ArrowLeft className="w-6 h-6" />
              </Link>
              <h1 className="text-2xl font-bold text-white">Campaign Details</h1>
            </div>
            <div className="flex items-center gap-3">
              <button className="p-2 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-lg transition-colors">
                <Share2 className="w-5 h-5" />
              </button>
              <button className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-700/50 rounded-lg transition-colors">
                <Heart className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="relative container mx-auto px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Campaign Header */}
              <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 shadow-xl rounded-2xl p-8">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <h1 className="text-4xl font-bold tracking-tight text-white mb-4 leading-tight">
                      {campaign.title}
                    </h1>
                    <div className="flex items-center gap-4 text-slate-400">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        <span className="text-sm">
                          Creator: {campaign.creator.slice(0, 8)}...{campaign.creator.slice(-8)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div
                    className={`px-4 py-2 rounded-full text-sm font-medium ${
                      isExpired
                        ? "bg-red-500/10 border border-red-500/20 text-red-400"
                        : "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                    }`}
                  >
                    {isExpired ? "Expired" : "Active"}
                  </div>
                </div>

                {/* Progress Section */}
                <div className="mb-8">
                  <div className="flex justify-between items-end mb-4">
                    <div>
                      <div className="text-3xl font-bold text-white mb-1">{campaign.raised.toFixed(2)} SOL</div>
                      <div className="text-slate-400">raised of {campaign.goal} SOL goal</div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-emerald-400 mb-1">{Math.round(progressPercentage)}%</div>
                      <div className="text-slate-400 text-sm">funded</div>
                    </div>
                  </div>

                  <div className="w-full bg-slate-700/50 rounded-full h-4 mb-4">
                    <div
                      className="bg-gradient-to-r from-blue-600 to-emerald-500 h-4 rounded-full transition-all duration-1000 relative overflow-hidden"
                      style={{ width: `${progressPercentage}%` }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="bg-slate-700/30 rounded-lg p-4">
                      <div className="flex items-center justify-center mb-2">
                        <TrendingUp className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div className="text-lg font-bold text-white">{campaign.raised.toFixed(2)}</div>
                      <div className="text-sm text-slate-400">SOL Raised</div>
                    </div>
                    <div className="bg-slate-700/30 rounded-lg p-4">
                      <div className="flex items-center justify-center mb-2">
                        <Target className="w-5 h-5 text-blue-400" />
                      </div>
                      <div className="text-lg font-bold text-white">{campaign.goal}</div>
                      <div className="text-sm text-slate-400">SOL Goal</div>
                    </div>
                    <div className="bg-slate-700/30 rounded-lg p-4">
                      <div className="flex items-center justify-center mb-2">
                        <Calendar className="w-5 h-5 text-slate-400" />
                      </div>
                      <div className="text-lg font-bold text-white">{daysLeft}</div>
                      <div className="text-sm text-slate-400">Days Left</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Campaign Description */}
              <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 shadow-xl rounded-2xl p-8">
                <h2 className="text-2xl font-bold text-white mb-6">About This Campaign</h2>
                <div className="prose prose-invert max-w-none">
                  <p className="text-slate-300 leading-relaxed text-lg whitespace-pre-wrap">{campaign.description}</p>
                </div>
              </div>

              {/* Campaign Timeline */}
              <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 shadow-xl rounded-2xl p-8">
                <h2 className="text-2xl font-bold text-white mb-6">Campaign Timeline</h2>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-slate-700/30 rounded-lg">
                    <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                    <div>
                      <div className="font-medium text-white">Campaign Created</div>
                      <div className="text-sm text-slate-400">Campaign launched and accepting donations</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-slate-700/30 rounded-lg">
                    <div className={`w-3 h-3 rounded-full ${isExpired ? "bg-red-500" : "bg-slate-500"}`}></div>
                    <div>
                      <div className="font-medium text-white">Campaign Deadline</div>
                      <div className="text-sm text-slate-400">
                        {campaign.deadline.toLocaleDateString()} at {campaign.deadline.toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Donation Card */}
              <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 shadow-xl rounded-2xl p-6 sticky top-6">
                <h3 className="text-xl font-bold text-white mb-6">Support This Campaign</h3>

                {!publicKey ? (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 bg-slate-700/50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <User className="w-6 h-6 text-slate-400" />
                    </div>
                    <p className="text-slate-400 mb-4">Connect your wallet to donate</p>
                  </div>
                ) : isExpired ? (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Calendar className="w-6 h-6 text-red-400" />
                    </div>
                    <p className="text-red-400 mb-2 font-medium">Campaign Expired</p>
                    <p className="text-slate-400 text-sm">This campaign is no longer accepting donations</p>
                  </div>
                ) : (
                  <button
                    onClick={() => setDonateModal(true)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 px-6 rounded-lg font-medium text-lg transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/25"
                  >
                    Donate Now
                  </button>
                )}

                {/* Quick donation amounts */}
                {publicKey && !isExpired && (
                  <div className="mt-6">
                    <p className="text-sm text-slate-400 mb-3">Quick amounts:</p>
                    <div className="grid grid-cols-3 gap-2">
                      {[0.1, 0.5, 1.0].map((amount) => (
                        <button
                          key={amount}
                          onClick={() => {
                            setDonationAmount(amount.toString())
                            setDonateModal(true)
                          }}
                          className="py-2 px-3 bg-slate-700/50 hover:bg-slate-600/50 text-white rounded-lg text-sm font-medium transition-colors"
                        >
                          {amount} SOL
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Campaign Stats */}
              <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 shadow-xl rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-4">Campaign Stats</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Progress</span>
                    <span className="text-white font-medium">{Math.round(progressPercentage)}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Remaining</span>
                    <span className="text-white font-medium">
                      {Math.max(0, campaign.goal - campaign.raised).toFixed(2)} SOL
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Time Left</span>
                    <span className={`font-medium ${isExpired ? "text-red-400" : "text-white"}`}>
                      {isExpired ? "Expired" : `${daysLeft} days`}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 🔹 Donate Modal */}
      {donateModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 border border-slate-700/50 rounded-2xl p-8 w-full max-w-md">
            <h2 className="text-2xl font-bold text-white mb-6">Donate to Campaign</h2>
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-300 mb-3">Donation Amount (SOL)</label>
              <input
                type="number"
                placeholder="0.0"
                value={donationAmount}
                onChange={(e) => setDonationAmount(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-slate-700/50 text-white border border-slate-600/50 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                min="0"
                step="0.01"
              />
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleDonate}
                disabled={donating || !donationAmount || Number.parseFloat(donationAmount) <= 0}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium transition-colors"
              >
                {donating ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Donating...
                  </div>
                ) : (
                  "Confirm Donation"
                )}
              </button>
              <button
                onClick={() => {
                  setDonateModal(false)
                  setDonationAmount("")
                }}
                disabled={donating}
                className="flex-1 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white py-3 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
