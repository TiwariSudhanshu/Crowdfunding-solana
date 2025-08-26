"use client"

import { useEffect, useState } from "react"
import { useProgram } from "@/lib/useProgram"
import { useWallet } from "@solana/wallet-adapter-react"
import { PublicKey } from "@solana/web3.js"
import { toast } from "sonner"
import { ArrowLeft, Wallet, Plus } from "lucide-react"
import Link from "next/link"

const CircularLoader = () => (
  <div className="flex justify-center items-center py-12">
    <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
  </div>
)

export default function MyCampaignsPage() {
  const { program } = useProgram()
  const { publicKey } = useWallet()

  const [campaigns, setCampaigns] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [withdrawing, setWithdrawing] = useState<string | null>(null)

  useEffect(() => {
    const fetchMyCampaigns = async () => {
      if (!program || !publicKey) return
      setLoading(true)
      setError(null)

      try {
        const accounts = await (program.account as any).campaign.all([
          {
            memcmp: {
              offset: 8, // after discriminator
              bytes: publicKey.toBase58(), // filter by creator
            },
          },
        ])

        const formatted = accounts.map((acc:any) => ({
          id: acc.publicKey.toBase58(),
          title: acc.account.title,
          description: acc.account.description,
          goal: acc.account.goal.toNumber() / 1e9,
          raised: acc.account.raised.toNumber() / 1e9,
          deadline: new Date(acc.account.deadline.toNumber() * 1000),
          creator: acc.account.creator.toBase58(),
        }))

        setCampaigns(formatted)
      } catch (err) {
        console.error(err)
        setError("Failed to fetch campaigns.")
      } finally {
        setLoading(false)
      }
    }

    fetchMyCampaigns()
  }, [program, publicKey])

  const handleWithdraw = async (campaignId: string) => {
    if (!program || !publicKey) return
    try {
      setWithdrawing(campaignId)
      await program.methods
        .withdraw() // assuming withdraw takes no args
        .accounts({
          campaign: new PublicKey(campaignId),
          creator: publicKey,
        })
        .rpc()

      // refresh after withdraw
      toast.success("Withdraw successful")
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === campaignId
            ? { ...c, raised: 0 } // reset or refetch
            : c,
        ),
      )
    } catch (err) {
      console.error("Withdraw failed", err)
      toast.error("Withdraw failed. Check console.")
    } finally {
      setWithdrawing(null)
    }
  }

  if (!publicKey) {
    return (
      <div className="min-h-screen bg-slate-900 relative">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(30,64,175,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(30,64,175,0.03)_1px,transparent_1px)] bg-[size:20px_20px]"></div>

        <header className="relative border-b border-slate-700/50 bg-slate-800/80 backdrop-blur-xl">
          <div className="container mx-auto px-6 py-5">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-slate-400 hover:text-white transition-colors">
                <ArrowLeft className="w-6 h-6" />
              </Link>
              <h1 className="text-2xl font-bold text-white">My Campaigns</h1>
            </div>
          </div>
        </header>

        <div className="relative flex justify-center items-center min-h-[calc(100vh-80px)]">
          <div className="text-center bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-12">
            <div className="w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Wallet className="w-8 h-8 text-slate-400" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Connect Your Wallet</h2>
            <p className="text-slate-400">You need to connect your wallet to view your campaigns.</p>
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
            <h1 className="text-2xl font-bold text-white">My Campaigns</h1>
          </div>
        </div>
      </header>

      <div className="relative container mx-auto px-6 py-12">
        {loading ? (
          <CircularLoader />
        ) : error ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-red-400 text-2xl">!</span>
            </div>
            <p className="text-red-400 text-lg">{error}</p>
          </div>
        ) : campaigns.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Plus className="w-8 h-8 text-slate-400" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">No Campaigns Yet</h2>
            <p className="text-slate-400 mb-6">You haven't created any campaigns yet.</p>
            <Link href="/create">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
                Create Your First Campaign
              </button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {campaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 shadow-xl rounded-2xl p-8 hover:border-blue-500/50 transition-all duration-300"
              >
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-2xl font-bold text-white">{campaign.title}</h2>
                  <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 text-sm font-medium">
                    Active
                  </span>
                </div>

                <p className="text-slate-300 mb-6 leading-relaxed">{campaign.description}</p>

                <div className="mb-6">
                  <div className="flex justify-between text-sm text-slate-400 mb-3">
                    <span className="font-medium">{campaign.raised} SOL raised</span>
                    <span>{campaign.goal} SOL goal</span>
                  </div>
                  <div className="w-full bg-slate-700/50 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-blue-600 to-emerald-500 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min((campaign.raised / campaign.goal) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-sm text-slate-400 mt-3">
                    <span className="font-medium text-emerald-400">
                      {Math.round((campaign.raised / campaign.goal) * 100)}% funded
                    </span>
                    <span>Deadline: {campaign.deadline.toLocaleDateString()}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleWithdraw(campaign.id)}
                  disabled={withdrawing === campaign.id || campaign.raised === 0}
                  className={`w-full py-3 px-6 rounded-lg font-medium transition-all duration-200 ${
                    withdrawing === campaign.id
                      ? "bg-slate-600 cursor-not-allowed text-slate-400"
                      : campaign.raised === 0
                        ? "bg-slate-700 cursor-not-allowed text-slate-500"
                        : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
                >
                  {withdrawing === campaign.id ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
                      Withdrawing...
                    </div>
                  ) : campaign.raised === 0 ? (
                    "No Funds to Withdraw"
                  ) : (
                    `Withdraw ${campaign.raised} SOL`
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
