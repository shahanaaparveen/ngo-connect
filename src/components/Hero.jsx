export default function Hero() {
  return (
    <section id="home" className="pt-32 pb-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-16">
        {/* Text */}
        <div className="flex-1 text-center lg:text-left">
          <span className="inline-block px-3 py-1 text-xs font-semibold bg-orange-100 text-orange-600 rounded-full mb-4 uppercase tracking-wide">
            NGO Management Platform
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
            Manage Your NGO <br />
            <span className="text-orange-500">Smarter & Faster</span>
          </h1>
          <p className="text-lg text-gray-500 max-w-xl mx-auto lg:mx-0 mb-8">
            NGO Connect is an all-in-one platform to streamline operations, manage volunteers, track donations, and amplify your impact — all from one dashboard.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <a href="/login"
              className="px-7 py-3 bg-orange-500 text-white font-semibold rounded-xl hover:bg-orange-600 transition-colors text-sm shadow-lg shadow-orange-200">
              Get Started Free
            </a>
            <a href="#how-it-works"
              className="px-7 py-3 bg-gray-100 text-gray-800 font-semibold rounded-xl hover:bg-gray-200 transition-colors text-sm">
              See How It Works
            </a>
          </div>

          {/* Stats removed */}
        </div>

        {/* Visual */}
        <div className="flex-1 w-full max-w-lg">
          <div className="relative bg-gray-900 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-3 h-3 rounded-full bg-red-400"></span>
              <span className="w-3 h-3 rounded-full bg-yellow-400"></span>
              <span className="w-3 h-3 rounded-full bg-green-400"></span>
              <span className="ml-auto text-xs text-gray-500">Dashboard Preview</span>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[['Total Donors', '1,284', 'text-orange-400'], ['Active Projects', '34', 'text-green-400'], ['Volunteers', '892', 'text-blue-400'], ['Funds Raised', '$48K', 'text-purple-400']].map(([label, val, color]) => (
                <div key={label} className="bg-gray-800 rounded-xl p-4">
                  <p className="text-xs text-gray-400 mb-1">{label}</p>
                  <p className={`text-xl font-bold ${color}`}>{val}</p>
                </div>
              ))}
            </div>
            <div className="bg-gray-800 rounded-xl p-4">
              <p className="text-xs text-gray-400 mb-3">Monthly Donations</p>
              <div className="flex items-end gap-2 h-16">
                {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 100].map((h, i) => (
                  <div key={i} className="flex-1 bg-orange-500 rounded-sm opacity-80 hover:opacity-100 transition-opacity"
                    style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
