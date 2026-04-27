import { useState } from 'react'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSent(true)
  }

  return (
    <section id="contact" className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-16 items-start">
        {/* Left */}
        <div className="flex-1">
          <span className="text-xs font-semibold text-orange-500 uppercase tracking-widest">Contact</span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">Get in touch</h2>
          <p className="text-gray-500 mb-8 max-w-md">
            Have questions or want a demo? Our team is ready to help you get started with NGO Connect.
          </p>
          <div className="flex flex-col gap-4">
            {[['📧', 'Email', 'hello@ngoconnect.org'], ['📞', 'Phone', '+1 (800) 123-4567'], ['📍', 'Address', '123 Impact Ave, New York, NY']].map(([icon, label, val]) => (
              <div key={label} className="flex items-center gap-3">
                <span className="text-xl">{icon}</span>
                <div>
                  <p className="text-xs text-gray-400">{label}</p>
                  <p className="text-sm font-medium text-gray-700">{val}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Form */}
        <div className="flex-1 w-full bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
          {sent ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">✅</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Message Sent!</h3>
              <p className="text-gray-500 text-sm">We'll get back to you within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {[['name', 'Your Name', 'text'], ['email', 'Email Address', 'email']].map(([field, placeholder, type]) => (
                <input key={field} type={type} placeholder={placeholder} required
                  value={form[field]}
                  onChange={e => setForm({ ...form, [field]: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 transition-colors" />
              ))}
              <textarea placeholder="Your Message" rows={4} required
                value={form.message}
                onChange={e => setForm({ ...form, message: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-orange-400 transition-colors resize-none" />
              <button type="submit"
                className="w-full py-3 bg-orange-500 text-white font-semibold rounded-xl hover:bg-orange-600 transition-colors text-sm">
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
