"use client"

import { useEffect, useState } from "react"
import { useWallet } from "@solana/wallet-adapter-react"
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui"
import { Search, Plus } from "lucide-react"
import Link from "next/link"
import { useProgram } from "@/lib/useProgram"
import * as anchor from "@coral-xyz/anchor"

const CircularLoader = () => (
  <div className="flex justify-center items-center py-12">
    <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
  </div>
)

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const { publicKey } = useWallet()
  const [mounted, setMounted] = useState(false)

  const { program } = useProgram()
  const [campaigns, setCampaigns] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const fetchCampaigns = async () => {
    if (!program) return
    setLoading(true)
    try {
      const accounts = await (program.account as any).campaign.all();

      // Map account data into something UI-friendly
      const parsed = accounts.map((c:any, index:any) => ({
        id: index, // you can also use c.publicKey.toBase58()
        pubkey: c.publicKey.toBase58(),
        title: c.account.title,
        description: c.account.description,
        goal: Number(c.account.goal) / anchor.web3.LAMPORTS_PER_SOL,
        raised: Number(c.account.raised) / anchor.web3.LAMPORTS_PER_SOL,
        deadline: new Date(Number(c.account.deadline) * 1000).toISOString(),
        creator: c.account.creator.toBase58(),
      }))

      setCampaigns(parsed)
    } catch (err) {
      console.error("Error fetching campaigns:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (program) {
      fetchCampaigns()
    }
  }, [program])

  const filteredCampaigns = campaigns.filter(
    (campaign) =>
      campaign.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      campaign.description.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div className="min-h-screen bg-slate-900 relative">
      {/* Grid background pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(30,64,175,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(30,64,175,0.03)_1px,transparent_1px)] bg-[size:20px_20px]"></div>

      {/* Header */}
      <header className="relative border-b border-slate-700/50 bg-slate-800/80 backdrop-blur-xl">
        <div className="container mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-white">CrowdFund</h1>
            <WalletMultiButton className="!bg-blue-600 hover:!bg-blue-700 !rounded-lg !font-medium" />
          </div>
        </div>
      </header>

      <div className="relative container mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold tracking-tight text-white mb-6">Support Innovative Projects</h2>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-8">
            Discover and fund amazing projects that make a difference in the world
          </p>

          {publicKey && (
            <div className="inline-flex items-center px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
              <div className="w-2 h-2 bg-emerald-500 rounded-full mr-3"></div>
              <p className="text-sm text-emerald-400 font-medium">
                Connected: {publicKey.toBase58().slice(0, 8)}...{publicKey.toBase58().slice(-8)}
              </p>
            </div>
          )}
        </div>

        {/* Search and Add Section */}
        <div className="flex flex-col sm:flex-row gap-4 mb-12 max-w-2xl mx-auto">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search campaigns..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-800/50 backdrop-blur-md border border-slate-600/50 text-white placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Link href="/create">
              <button className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 transition-all duration-300 text-white font-medium">
                <Plus className="h-5 w-5" />
                Create
              </button>
            </Link>
            <Link href="/my-campaigns">
              <button className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-700 hover:bg-slate-600 transition-all duration-300 text-white font-medium">
                My Campaigns
              </button>
            </Link>
          </div>
        </div>

        {/* Campaigns Grid */}
        {loading ? (
          <CircularLoader />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCampaigns.map((campaign) => (
              <div
                key={campaign.pubkey}
                className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 shadow-xl rounded-2xl p-6 hover:border-blue-500/50 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300"
              >
                <h3 className="text-xl font-bold text-white mb-3 line-clamp-2">{campaign.title}</h3>
                <p className="text-slate-300 mb-6 line-clamp-3 text-sm leading-relaxed">{campaign.description}</p>

                <div className="mb-6">
                  <div className="flex justify-between text-sm text-slate-400 mb-3">
                    <span className="font-medium">{campaign.raised} SOL raised</span>
                    <span>{campaign.goal} SOL goal</span>
                  </div>
                  <div className="w-full bg-slate-700/50 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-blue-600 to-emerald-500 h-2 rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min((campaign.raised / campaign.goal) * 100, 100)}%`,
                      }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-sm text-slate-400 mt-3">
                    <span className="font-medium text-emerald-400">
                      {Math.round((campaign.raised / campaign.goal) * 100)}% funded
                    </span>
                    <span>{mounted ? `${new Date(campaign.deadline).toLocaleDateString()}` : "—"}</span>
                  </div>
                </div>

                <Link href={`/campaign/${campaign.pubkey}`}>
                  <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-medium transition-all duration-200">
                    View Campaign
                  </button>
                </Link>
              </div>
            ))}
          </div>
        )}

        {filteredCampaigns.length === 0 && !loading && (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-400 text-lg">No campaigns found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  )
}
