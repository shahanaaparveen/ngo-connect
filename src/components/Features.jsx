const features = [
  {
    icon: '📊',
    title: 'Real-Time Dashboard',
    desc: 'Monitor donations, volunteers, and project progress with live analytics and visual reports.',
  },
  {
    icon: '🤝',
    title: 'Volunteer Management',
    desc: 'Onboard, schedule, and communicate with volunteers effortlessly from one place.',
  },
  {
    icon: '💰',
    title: 'Donation Tracking',
    desc: 'Accept and track donations with automated receipts, reports, and donor profiles.',
  },
  {
    icon: '📁',
    title: 'Project Management',
    desc: 'Create and manage campaigns, assign tasks, and track milestones end-to-end.',
  },
  {
    icon: '📣',
    title: 'Outreach Tools',
    desc: 'Send newsletters, announcements, and updates to your community in one click.',
  },
  {
    icon: '🔒',
    title: 'Secure & Compliant',
    desc: 'Enterprise-grade security with role-based access control and audit logs.',
  },
]

export default function Features() {
  return (
    <section id="features" className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-xs font-semibold text-orange-500 uppercase tracking-widest">Features</span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-gray-900">Everything your NGO needs</h2>
          <p className="mt-4 text-gray-500 max-w-xl mx-auto">
            A complete toolkit designed specifically for non-profits to operate efficiently and scale their impact.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon, title, desc }) => (
            <div key={title}
              className="bg-white rounded-2xl p-6 border border-gray-100 hover:border-orange-200 hover:shadow-lg transition-all group">
              <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-2xl mb-4 group-hover:bg-orange-100 transition-colors">
                {icon}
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
