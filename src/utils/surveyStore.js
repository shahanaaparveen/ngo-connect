const API = 'http://localhost:5000/api/surveys'

export async function getSurveys() {
  const res = await fetch(API)
  if (!res.ok) throw new Error('Failed to fetch surveys')
  return res.json()
}

export async function addSurvey(survey) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...survey, status: 'Draft' }),
  })
  if (!res.ok) throw new Error('Failed to create survey')
  return res.json()
}

export async function updateSurvey(id, changes) {
  const res = await fetch(`${API}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
  })
  if (!res.ok) throw new Error('Failed to update survey')
  return res.json()
}

export async function submitResponse(surveyId, answers, userId) {
  const res = await fetch(`${API}/${surveyId}/respond`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answers, userId }),
  })
  if (!res.ok) throw new Error('Failed to submit response')
  return res.json()
}

export async function publishSurvey(id) {
  const res = await fetch(`${API}/${id}/publish`, { method: 'POST' })
  if (!res.ok) throw new Error('Failed to publish survey')
  return res.json()
}

export async function deleteSurvey(id) {
  const res = await fetch(`${API}/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Failed to delete survey')
  return res.json()
}
