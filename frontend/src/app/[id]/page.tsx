export default function CampaignDetailsPage({ params }: { params: { id: string } }) {
  // Dummy campaign data
  const campaign = {
    id: params.id,
    title: "Solar Energy for Rural Communities",
    description:
      "Bringing clean, renewable energy to underserved rural areas through solar panel installations. This project aims to provide sustainable electricity to over 500 families in remote villages, improving their quality of life and enabling economic opportunities. Our team has extensive experience in renewable energy projects and has already secured partnerships with local communities and government agencies.",
    goal: 50,
    raised: 32.5,
    deadline: "2024-03-15",
    creator: "7xKXtg2CW9to3QnemgkqFqmkpbVw7edHSuupiXbpPiKv",
  }

  const donations = [
    { wallet: "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM", amount: 5.2 },
    { wallet: "4vJ9JU1bJJE96FWSJKvHsmmFADCg4gpZQff4P3bkLKi", amount: 12.8 },
    { wallet: "2FmTTuiyzWgdVAoMRPQH6BbWxds9wsEWYKMwXjoyKGrM", amount: 8.5 },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 shadow-xl rounded-2xl p-8 mb-8">
            <h1 className="text-4xl font-extrabold tracking-tight text-white mb-4">{campaign.title}</h1>

            <div className="mb-6">
              <p className="text-gray-300 leading-relaxed">{campaign.description}</p>
            </div>

            <div className="mb-6">
              <div className="flex justify-between text-sm text-gray-400 mb-2">
                <span>{campaign.raised} SOL raised</span>
                <span>{campaign.goal} SOL goal</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-indigo-500 to-purple-500 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${(campaign.raised / campaign.goal) * 100}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-sm text-gray-400 mt-2">
                <span>{Math.round((campaign.raised / campaign.goal) * 100)}% funded</span>
                <span>Deadline: {new Date(campaign.deadline).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-sm text-gray-400">
                <span className="font-medium text-gray-300">Creator:</span> {campaign.creator}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <button
                disabled
                className="flex-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white py-3 px-6 rounded-lg font-medium cursor-not-allowed opacity-50"
              >
                Donate
              </button>
              <button
                disabled
                className="flex-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white py-3 px-6 rounded-lg font-medium cursor-not-allowed opacity-50"
              >
                Withdraw
              </button>
              <button
                disabled
                className="flex-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white py-3 px-6 rounded-lg font-medium cursor-not-allowed opacity-50"
              >
                Refund
              </button>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 shadow-xl rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Donation History</h2>

            <div className="space-y-4">
              {donations.map((donation, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center p-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg"
                >
                  <div>
                    <p className="font-mono text-sm text-gray-400">{donation.wallet}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                      {donation.amount} SOL
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
