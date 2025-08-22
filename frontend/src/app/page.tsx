"use client";
// import { useProgram } from "@/lib/useProgram";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui"

export default function HomePage() {
  const campaigns = [
    {
      id: 1,
      title: "Solar Energy for Rural Communities",
      description: "Bringing clean, renewable energy to underserved rural areas through solar panel installations.",
      goal: 50,
      raised: 32.5,
      deadline: "2024-03-15",
    },
    {
      id: 2,
      title: "Ocean Cleanup Initiative",
      description: "Advanced technology to remove plastic waste from our oceans and protect marine life.",
      goal: 75,
      raised: 68.2,
      deadline: "2024-02-28",
    },
    {
      id: 3,
      title: "Education for All",
      description: "Building schools and providing educational resources in developing countries worldwide.",
      goal: 100,
      raised: 45.8,
      deadline: "2024-04-10",
    },
  ]
    const { publicKey } = useWallet();
  // const program = useProgram();

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black py-8">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold tracking-tight text-white mb-4">Crowdfunding Platform</h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Support innovative projects and make a difference in the world
          </p>
        </div>
      <div className="flex flex-col items-center justify-center h-screen gap-6">
      <WalletMultiButton />  {/* wallet connect UI */}

      {publicKey && <p>Connected Wallet: {publicKey.toBase58()}</p>}
      {/* {program && <p>Program ready to call instructions!</p>} */}
    </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {campaigns.map((campaign) => (
            <div
              key={campaign.id}
              className="bg-white/5 backdrop-blur-xl border border-white/10 shadow-xl rounded-2xl p-6 hover:shadow-[0_0_30px_rgba(139,92,246,0.3)] transition-all duration-300"
            >
              <h3 className="text-xl font-bold text-white mb-3">{campaign.title}</h3>
              <p className="text-gray-300 mb-4 line-clamp-3">{campaign.description}</p>

              <div className="mb-4">
                <div className="flex justify-between text-sm text-gray-400 mb-2">
                  <span>{campaign.raised} SOL raised</span>
                  <span>{campaign.goal} SOL goal</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(campaign.raised / campaign.goal) * 100}%` }}
                  ></div>
                </div>
                <div className="text-sm text-gray-400 mt-2">
                  {Math.round((campaign.raised / campaign.goal) * 100)}% funded
                </div>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-400">Deadline: {new Date(campaign.deadline).toLocaleDateString()}</p>
              </div>

              <button className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white py-2 px-4 rounded-lg hover:shadow-[0_0_20px_rgba(139,92,246,0.7)] transition-all duration-200 font-medium">
                View Campaign
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
