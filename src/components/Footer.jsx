export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-orange-500 flex items-center justify-center text-white font-bold text-xs">N</span>
          <span className="font-bold text-white text-sm">NGO <span className="text-orange-500">Connect</span></span>
        </div>
        <p className="text-xs text-center">© {new Date().getFullYear()} NGO Connect. All rights reserved.</p>
        <div className="flex gap-5 text-xs">
          {['Privacy', 'Terms', 'Support'].map(l => (
            <a key={l} href="#" className="hover:text-orange-400 transition-colors">{l}</a>
          ))}
        </div>
      </div>
    </footer>
  )
}
