const steps = [
  { num: '01', title: 'Register or Join', desc: 'NGOs, volunteers, and donors can sign up in minutes and get instant access to the platform.' },
  { num: '02', title: 'Find Your Role', desc: 'Admins manage operations, volunteers discover causes to support, and donors fund the missions they care about.' },
  { num: '03', title: 'Collaborate & Contribute', desc: 'Work together on projects, attend events, donate to campaigns, and stay updated in real time.' },
  { num: '04', title: 'Track Your Impact', desc: 'Everyone can see the difference they make — from funds raised to lives changed and goals achieved.' },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-xs font-semibold text-orange-500 uppercase tracking-widest">How It Works</span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-gray-900">One platform, every role</h2>
          <p className="mt-4 text-gray-500 max-w-xl mx-auto">
            Whether you're an admin, volunteer, or donor — NGO Connect is built for everyone involved in creating change.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map(({ num, title, desc }, i) => (
            <div key={num} className="relative flex flex-col items-start">
              {i < steps.length - 1 && (
                <div className="hidden lg:block absolute top-6 left-full w-full h-px bg-gray-200 z-0" style={{ width: 'calc(100% - 3rem)' }} />
              )}
              <div className="w-12 h-12 rounded-full bg-gray-900 text-white flex items-center justify-center font-bold text-sm mb-4 z-10 shrink-0">
                {num}
              </div>
              <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
