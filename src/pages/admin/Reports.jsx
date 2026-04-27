import { useState } from 'react'
import { jsPDF } from 'jspdf'
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx'
import { saveAs } from 'file-saver'

const REPORTS = [
  {
    id: 1, area: 'Chennai North', type: '3-Month', date: '2025-01-15', status: 'Completed',
    questions: [
      'How many households were served this quarter?',
      'What are the primary needs identified in the area?',
      'Rate the availability of clean water (1-5)',
      'Are there any new health concerns reported?',
      'How many volunteers were active this quarter?',
      'What infrastructure improvements are needed?',
    ],
    answers: {
      0: '320 households', 1: 'Food, clean water, medical aid', 2: '3/5',
      3: 'Dengue cases rising', 4: '45 volunteers', 5: 'Road repair needed',
    },
  },
  {
    id: 2, area: 'Mumbai East', type: '6-Month', date: '2025-03-01', status: 'Pending',
    questions: [], answers: {},
  },
  {
    id: 3, area: 'Kolkata South', type: 'Yearly', date: '2024-12-10', status: 'Completed',
    questions: [
      'Provide an annual summary of community development',
      'How many beneficiaries were served this year?',
      'What was the total funds utilized and for what purpose?',
      'Rate the overall NGO impact in this area (1-5)',
    ],
    answers: {
      0: 'Significant improvement in sanitation and education',
      1: '2,400 beneficiaries',
      2: '$85,000 — education, health, infrastructure',
      3: '4.5/5',
    },
  },
]

export default function Reports() {
  const [selected, setSelected] = useState(null)

  const report = REPORTS.find(r => r.id === selected)

  const exportPDF = () => {
    if (!report) return
    const doc = new jsPDF()
    doc.setFontSize(18)
    doc.setTextColor(234, 88, 12)
    doc.text('NGO Connect — Survey Report', 14, 20)
    doc.setFontSize(12)
    doc.setTextColor(0, 0, 0)
    doc.text(`Area: ${report.area}`, 14, 32)
    doc.text(`Survey Type: ${report.type}`, 14, 40)
    doc.text(`Date: ${report.date}`, 14, 48)
    doc.text(`Status: ${report.status}`, 14, 56)
    doc.line(14, 60, 196, 60)
    let y = 68
    report.questions.forEach((q, i) => {
      if (y > 270) { doc.addPage(); y = 20 }
      doc.setFontSize(11)
      doc.setFont(undefined, 'bold')
      doc.text(`Q${i + 1}. ${q}`, 14, y, { maxWidth: 180 })
      y += 8
      doc.setFont(undefined, 'normal')
      doc.setFontSize(10)
      doc.setTextColor(80, 80, 80)
      doc.text(`A: ${report.answers[i] || 'No response'}`, 14, y, { maxWidth: 180 })
      doc.setTextColor(0, 0, 0)
      y += 12
    })
    doc.save(`${report.area}_${report.type}_Survey.pdf`)
  }

  const exportWord = async () => {
    if (!report) return
    const children = [
      new Paragraph({ text: 'NGO Connect — Survey Report', heading: HeadingLevel.HEADING_1 }),
      new Paragraph({ children: [new TextRun({ text: `Area: ${report.area}`, bold: true })] }),
      new Paragraph({ children: [new TextRun(`Survey Type: ${report.type}`)] }),
      new Paragraph({ children: [new TextRun(`Date: ${report.date}`)] }),
      new Paragraph({ children: [new TextRun(`Status: ${report.status}`)] }),
      new Paragraph({ text: '' }),
      ...report.questions.flatMap((q, i) => [
        new Paragraph({ children: [new TextRun({ text: `Q${i + 1}. ${q}`, bold: true })] }),
        new Paragraph({ children: [new TextRun(`Answer: ${report.answers[i] || 'No response'}`)] }),
        new Paragraph({ text: '' }),
      ]),
    ]
    const doc = new Document({ sections: [{ children }] })
    const blob = await Packer.toBlob(doc)
    saveAs(blob, `${report.area}_${report.type}_Survey.docx`)
  }

  const printReport = () => {
    if (!report) return
    const content = `
      <html><head><title>${report.area} Survey Report</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 40px; color: #111; }
        h1 { color: #ea580c; } h2 { color: #374151; font-size: 14px; }
        .meta { color: #6b7280; font-size: 13px; margin-bottom: 20px; }
        .qa { margin-bottom: 16px; border-left: 3px solid #ea580c; padding-left: 12px; }
        .q { font-weight: bold; font-size: 13px; } .a { color: #374151; font-size: 13px; margin-top: 4px; }
      </style></head><body>
      <h1>NGO Connect — Survey Report</h1>
      <div class="meta">
        <b>Area:</b> ${report.area} &nbsp;|&nbsp;
        <b>Type:</b> ${report.type} &nbsp;|&nbsp;
        <b>Date:</b> ${report.date} &nbsp;|&nbsp;
        <b>Status:</b> ${report.status}
      </div>
      ${report.questions.map((q, i) => `
        <div class="qa">
          <div class="q">Q${i + 1}. ${q}</div>
          <div class="a">A: ${report.answers[i] || 'No response'}</div>
        </div>`).join('')}
      </body></html>`
    const win = window.open('', '_blank')
    win.document.write(content)
    win.document.close()
    win.print()
  }

  const typeColor = { '3-Month': 'bg-orange-100 text-orange-700', '6-Month': 'bg-purple-100 text-purple-700', 'Yearly': 'bg-gray-100 text-gray-700' }
  const statusColor = { Completed: 'bg-green-100 text-green-700', Pending: 'bg-yellow-100 text-yellow-700' }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Reports</h1>
      <p className="text-sm text-gray-500 mb-6">View, export and print completed survey reports</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Report List */}
        <div className="lg:col-span-1 flex flex-col gap-3">
          {REPORTS.map(r => (
            <button key={r.id} onClick={() => setSelected(r.id)}
              className={`text-left p-4 rounded-2xl border-2 transition-all
                ${selected === r.id ? 'border-orange-400 bg-orange-50' : 'border-gray-100 bg-white hover:border-gray-200'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${typeColor[r.type]}`}>{r.type}</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColor[r.status]}`}>{r.status}</span>
              </div>
              <p className="font-semibold text-gray-900 text-sm">{r.area}</p>
              <p className="text-xs text-gray-400 mt-0.5">{r.date}</p>
            </button>
          ))}
        </div>

        {/* Report Detail */}
        <div className="lg:col-span-2">
          {!report ? (
            <div className="bg-white rounded-2xl border border-gray-100 h-full flex items-center justify-center p-12 text-center">
              <div>
                <span className="text-4xl">📄</span>
                <p className="mt-3 text-gray-400 text-sm">Select a report to view details and export options</p>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">{report.area}</h2>
                  <p className="text-sm text-gray-400">{report.type} Survey — {report.date}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusColor[report.status]}`}>{report.status}</span>
              </div>

              {/* Export Buttons */}
              {report.status === 'Completed' && (
                <div className="flex gap-2 mb-6 flex-wrap">
                  <button onClick={exportPDF}
                    className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white text-xs font-semibold rounded-xl hover:bg-red-600 transition-colors">
                    📕 Export PDF
                  </button>
                  <button onClick={exportWord}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-xl hover:bg-blue-700 transition-colors">
                    📘 Export Word
                  </button>
                  <button onClick={printReport}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-700 text-white text-xs font-semibold rounded-xl hover:bg-gray-800 transition-colors">
                    🖨️ Print
                  </button>
                </div>
              )}

              {report.questions.length === 0 ? (
                <p className="text-sm text-gray-400 italic">No survey data available yet.</p>
              ) : (
                <div className="flex flex-col gap-4 max-h-96 overflow-y-auto pr-1">
                  {report.questions.map((q, i) => (
                    <div key={i} className="border-l-4 border-orange-400 pl-4">
                      <p className="text-sm font-semibold text-gray-800">Q{i + 1}. {q}</p>
                      <p className="text-sm text-gray-500 mt-1">{report.answers[i] || <span className="italic text-gray-300">No response</span>}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
