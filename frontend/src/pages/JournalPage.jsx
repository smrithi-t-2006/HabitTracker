import { useState, useEffect } from 'react'
import { journalApi, habitApi } from '../services/api'
import { Plus, Edit2, Trash2, X, Calendar, Heart } from 'lucide-react'
import toast from 'react-hot-toast'

const MOOD_OPTIONS = [
  { value: 'EXCELLENT', emoji: '😄', label: 'Excellent' },
  { value: 'GOOD', emoji: '🙂', label: 'Good' },
  { value: 'NEUTRAL', emoji: '😐', label: 'Neutral' },
  { value: 'BAD', emoji: '😟', label: 'Bad' },
  { value: 'TERRIBLE', emoji: '😢', label: 'Terrible' },
]

function JournalModal({ entry, habits, onSave, onClose }) {
  const [form, setForm] = useState(
    entry || { habitId: '', title: '', content: '', mood: '', entryDate: new Date().toISOString().split('T')[0], duration: 0, tags: '' }
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.habitId || !form.title) {
      toast.error('Please fill in required fields')
      return
    }
    onSave({
      ...form,
      habitId: parseInt(form.habitId),
      duration: form.duration ? parseInt(form.duration) : 0,
    })
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">{entry ? 'Edit Entry' : 'New Entry'}</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Habit *</label>
            <select
              value={form.habitId}
              onChange={(e) => setForm({ ...form, habitId: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
              required
              disabled={!!entry}
            >
              <option value="">Select habit</option>
              {habits.map((h) => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="e.g., Morning run"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mood</label>
            <div className="flex gap-2">
              {MOOD_OPTIONS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setForm({ ...form, mood: m.value })}
                  className={`text-2xl p-2 rounded-lg transition ${
                    form.mood === m.value ? 'bg-blue-100 ring-2 ring-blue-500' : 'hover:bg-gray-100'
                  }`}
                  title={m.label}
                >
                  {m.emoji}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              value={form.content || ''}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
              rows={3}
              placeholder="How did it go?"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input
                type="date"
                value={form.entryDate}
                onChange={(e) => setForm({ ...form, entryDate: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration (min)</label>
              <input
                type="number"
                value={form.duration || 0}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="0"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
            <input
              value={form.tags || ''}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="tag1, tag2, tag3"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 font-medium">
              Cancel
            </button>
            <button type="submit" className="flex-1 px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 font-medium">
              {entry ? 'Update' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function JournalPage() {
  const [entries, setEntries] = useState([])
  const [habits, setHabits] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [selectedHabit, setSelectedHabit] = useState('')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

  useEffect(() => {
    loadData()
  }, [selectedHabit, selectedDate])

  const loadData = async () => {
    try {
      setLoading(true)
      console.log('Loading journal data...')
      const habitsRes = await habitApi.getAll()
      console.log('Habits response:', habitsRes.data)
      setHabits(habitsRes.data || [])

      if (selectedHabit) {
        const entriesRes = await journalApi.getByDate(selectedHabit, selectedDate)
        console.log('Journal entries response:', entriesRes.data)
        setEntries(entriesRes.data || [])
      }
    } catch (error) {
      console.error('Failed to load journal entries:', error.response?.data || error.message)
      toast.error('Failed to load entries: ' + (error.response?.data?.message || error.message))
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (formData) => {
    try {
      if (editingId) {
        await journalApi.update(editingId, formData)
        toast.success('Entry updated')
      } else {
        await journalApi.create(formData)
        toast.success('Entry saved')
      }
      setShowModal(false)
      setEditingId(null)
      await loadData()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed')
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Delete this entry?')) {
      try {
        await journalApi.delete(id)
        toast.success('Entry deleted')
        await loadData()
      } catch (error) {
        toast.error('Failed to delete entry')
      }
    }
  }

  const getMoodEmoji = (mood) => {
    const moodMap = { EXCELLENT: '😄', GOOD: '🙂', NEUTRAL: '😐', BAD: '😟', TERRIBLE: '😢' }
    return moodMap[mood] || '😐'
  }

  if (loading) {
    return <div className="p-6 text-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Heart className="w-8 h-8 text-red-500" />
            <h1 className="text-3xl font-bold text-gray-900">Journal</h1>
          </div>
          <button
            onClick={() => {
              setEditingId(null)
              setShowModal(true)
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 font-medium"
          >
            <Plus className="w-5 h-5" />
            New Entry
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg p-4 mb-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Habit</label>
              <select
                value={selectedHabit}
                onChange={(e) => setSelectedHabit(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="">All habits</option>
                {habits.map((h) => (
                  <option key={h.id} value={h.id}>{h.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Entries */}
        {entries.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No entries for this date</p>
          </div>
        ) : (
          <div className="space-y-4">
            {entries.map((entry) => (
              <div key={entry.id} className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition border border-gray-200">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">{getMoodEmoji(entry.mood)}</span>
                      <div>
                        <h3 className="font-semibold text-gray-900">{entry.title}</h3>
                        <p className="text-sm text-gray-600">{entry.habitName}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingId(entry.id)
                        setShowModal(true)
                      }}
                      className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {entry.content && <p className="text-gray-700 mb-3">{entry.content}</p>}

                <div className="flex items-center gap-4 text-sm text-gray-600">
                  {entry.duration > 0 && (
                    <span>⏱️ {entry.duration} minutes</span>
                  )}
                  {entry.tags && (
                    <span>🏷️ {entry.tags}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <JournalModal
          entry={editingId ? entries.find((e) => e.id === editingId) : null}
          habits={habits}
          onSave={handleSave}
          onClose={() => {
            setShowModal(false)
            setEditingId(null)
          }}
        />
      )}
    </div>
  )
}
