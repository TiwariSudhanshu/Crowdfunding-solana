export default function CreateCampaignPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-extrabold tracking-tight text-white mb-4">Create New Campaign</h1>
            <p className="text-gray-400">Launch your project and start raising funds from the community</p>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 shadow-xl rounded-2xl p-8">
            <form className="space-y-6">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-300 mb-2">
                  Campaign Title
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 focus:shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all"
                  placeholder="Enter your campaign title"
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={6}
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 focus:shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all resize-none"
                  placeholder="Describe your campaign and what you hope to achieve"
                ></textarea>
              </div>

              <div>
                <label htmlFor="goal" className="block text-sm font-medium text-gray-300 mb-2">
                  Goal Amount (SOL)
                </label>
                <input
                  type="number"
                  id="goal"
                  name="goal"
                  min="0"
                  step="0.1"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 focus:shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all"
                  placeholder="0.0"
                />
              </div>

              <div>
                <label htmlFor="deadline" className="block text-sm font-medium text-gray-300 mb-2">
                  Deadline
                </label>
                <input
                  type="date"
                  id="deadline"
                  name="deadline"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 focus:shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all"
                />
              </div>

              <button
                type="submit"
                disabled
                className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white py-3 px-6 rounded-lg font-medium cursor-not-allowed opacity-50"
              >
                Create Campaign
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
