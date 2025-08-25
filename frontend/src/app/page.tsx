"use client";

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { Search, Plus } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const { publicKey } = useWallet();

  const campaigns = [
    {
      id: 1,
      title: "Solar Energy for Rural Communities",
      description:
        "Bringing clean, renewable energy to underserved rural areas through solar panel installations.",
      goal: 50,
      raised: 32.5,
      deadline: "2024-03-15",
    },
    {
      id: 2,
      title: "Ocean Cleanup Initiative",
      description:
        "Advanced technology to remove plastic waste from our oceans and protect marine life.",
      goal: 75,
      raised: 68.2,
      deadline: "2024-02-28",
    },
    {
      id: 3,
      title: "Education for All",
      description:
        "Building schools and providing educational resources in developing countries worldwide.",
      goal: 100,
      raised: 45.8,
      deadline: "2024-04-10",
    },
    {
      id: 4,
      title: "Clean Water Access",
      description:
        "Installing water purification systems in communities without access to clean drinking water.",
      goal: 60,
      raised: 28.3,
      deadline: "2024-05-20",
    },
    {
      id: 5,
      title: "Wildlife Conservation",
      description:
        "Protecting endangered species through habitat preservation and anti-poaching efforts.",
      goal: 85,
      raised: 71.9,
      deadline: "2024-04-30",
    },
    {
      id: 6,
      title: "Medical Research Fund",
      description:
        "Supporting breakthrough research for rare diseases affecting children worldwide.",
      goal: 120,
      raised: 89.4,
      deadline: "2024-06-15",
    },
  ];

  

  const filteredCampaigns = campaigns.filter(
    (campaign) =>
      campaign.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      campaign.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-white">Crowdfunding</h1>
            <WalletMultiButton />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-extrabold tracking-tight text-white mb-4">
            Support Innovative Projects
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
            Discover and fund amazing projects that make a difference in the
            world
          </p>

          {publicKey && (
            <p className="text-sm text-green-400 mb-6">
              Connected: {publicKey.toBase58().slice(0, 8)}...
              {publicKey.toBase58().slice(-8)}
            </p>
          )}
        </div>

        {/* Search and Add Section */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8 max-w-2xl mx-auto">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search campaigns..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/5 backdrop-blur-md border border-white/20 text-white placeholder:text-gray-400 focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all duration-300 shadow-md hover:bg-white/10"
            />
          </div>

          {/* Create Campaign Button */}
          <Link href="/create">
            <button className="flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/50 transition-all duration-300 text-white font-semibold">
              <Plus className="h-5 w-5" />
              Create Campaign
            </button>
          </Link>
        </div>

        {/* Campaigns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCampaigns.map((campaign) => (
            <div
              key={campaign.id}
              className="bg-white/5 backdrop-blur-xl border border-white/10 shadow-xl rounded-2xl p-6 hover:shadow-[0_0_30px_rgba(139,92,246,0.3)] transition-all duration-300"
            >
              <h3 className="text-xl font-bold text-white mb-3">
                {campaign.title}
              </h3>
              <p className="text-gray-300 mb-4 line-clamp-3">
                {campaign.description}
              </p>

              <div className="mb-4">
                <div className="flex justify-between text-sm text-gray-400 mb-2">
                  <span>{campaign.raised} SOL raised</span>
                  <span>{campaign.goal} SOL goal</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${(campaign.raised / campaign.goal) * 100}%`,
                    }}
                  ></div>
                </div>
                <div className="text-sm text-gray-400 mt-2">
                  {Math.round((campaign.raised / campaign.goal) * 100)}% funded
                </div>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-400">
                  Deadline: {new Date(campaign.deadline).toLocaleDateString()}
                </p>
              </div>

              <Link href={`/campaign/${campaign.id}`}>
                <button className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white hover:shadow-[0_0_20px_rgba(139,92,246,0.7)] transition-all duration-200 font-medium">
                  View Campaign
                </button>
              </Link>
            </div>
          ))}
        </div>

        {filteredCampaigns.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">
              No campaigns found matching your search.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
