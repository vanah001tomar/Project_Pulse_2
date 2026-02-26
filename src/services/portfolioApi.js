import { request } from './apiClient'

const listThemes = () => request('/themes')
const createTheme = (payload) => request('/themes', { method: 'POST', body: payload })
const updateTheme = (themeId, payload) => request(`/themes/${themeId}`, { method: 'PATCH', body: payload })
const deleteTheme = (themeId) => request(`/themes/${themeId}`, { method: 'DELETE' })

const listEpics = (themeId) => request(`/themes/${themeId}/epics`)
const createEpic = (themeId, payload) =>
  request(`/themes/${themeId}/epics`, { method: 'POST', body: payload })
const updateEpic = (themeId, epicId, payload) =>
  request(`/themes/${themeId}/epics/${epicId}`, { method: 'PATCH', body: payload })
const deleteEpic = (themeId, epicId) =>
  request(`/themes/${themeId}/epics/${epicId}`, { method: 'DELETE' })

const listFeatures = (epicId) => request(`/epics/${epicId}/features`)
const createFeature = (themeId, epicId, payload) =>
  request(`/epics/${epicId}/features`, { method: 'POST', body: payload })
const updateFeature = (epicId, featureId, payload) =>
  request(`/epics/${epicId}/features/${featureId}`, { method: 'PATCH', body: payload })
const updateDependencies = (epicId, featureId, blockedBy) =>
  request(`/epics/${epicId}/features/${featureId}/dependencies`, { method: 'PUT', body: { blockedBy } })
const deleteFeature = (epicId, featureId) => request(`/epics/${epicId}/features/${featureId}`, { method: 'DELETE' })

const listNotes = (themeId, epicId) =>
  request(`/themes/${themeId}/epics/${epicId}/notes`)
const createNote = (themeId, epicId, payload) =>
  request(`/themes/${themeId}/epics/${epicId}/notes`, { method: 'POST', body: payload })
const deleteNote = (themeId, epicId, noteId) =>
  request(`/themes/${themeId}/epics/${epicId}/notes/${noteId}`, { method: 'DELETE' })

const listSuggestions = (themeId, epicId) =>
  request(`/themes/${themeId}/epics/${epicId}/suggestions`)
const createSuggestion = (themeId, epicId, payload) =>
  request(`/themes/${themeId}/epics/${epicId}/suggestions`, { method: 'POST', body: payload })
const toggleSuggestionLike = (suggestionId, liked) =>
  request(`/suggestions/${suggestionId}/like`, { method: 'PATCH', body: { liked } })
const deleteSuggestion = (suggestionId) =>
  request(`/suggestions/${suggestionId}`, { method: 'DELETE' })

const listActivity = (themeId, epicId, limit = 20) =>
  request(`/themes/${themeId}/epics/${epicId}/activity?limit=${limit}`)

const portfolioApi = {
  listThemes,
  createTheme,
  updateTheme,
  deleteTheme,
  listEpics,
  createEpic,
  updateEpic,
  deleteEpic,
  listFeatures,
  createFeature,
  updateFeature,
  updateDependencies,
  deleteFeature,
  listNotes,
  createNote,
  deleteNote,
  listSuggestions,
  createSuggestion,
  toggleSuggestionLike,
  deleteSuggestion,
  listActivity,
}

export default portfolioApi
