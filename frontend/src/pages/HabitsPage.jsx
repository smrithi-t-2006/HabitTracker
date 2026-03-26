import { useState, useEffect } from 'react'
import { habitApi } from '../services/api'
import { Plus, Edit2, Trash2, Flame, X, Clock } from 'lucide-react'
import toast from 'react-hot-toast'

const CATEGORIES = ['Health', 'Fitness', 'Learning', 'Productivity', 'Mindfulness', 'Social', 'Finance', 'Other']
const DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD']
const COLORS = ['#4CAF50', '#2196F3', '#FF9800', '#E91E63', '#9C27B0', '#00BCD4', '#FF5722', '#607D8B']

function HabitModal({ habit, onSave, onClose }) {
  const [form, setForm] = useState(
    habit || { name: '', description: '', category: 'Health', difficulty: 'MEDIUM', frequency: 'DAILY', color: '#4CAF50' }
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(form)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">{habit ? 'Edit Habit' : 'New Habit'}</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="e.g., Morning Exercise" required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
              rows={2} placeholder="Optional description"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
            <div className="flex gap-2">
              {DIFFICULTIES.map(d => (
                <button key={d} type="button"
                  onClick={() => setForm({ ...form, difficulty: d })}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                    form.difficulty === d
                      ? d === 'EASY' ? 'bg-green-100 text-green-700 border-2 border-green-400'
                        : d === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700 border-2 border-yellow-400'
                        : 'bg-red-100 text-red-700 border-2 border-red-400'
                      : 'bg-gray-100 text-gray-500 border-2 border-transparent'
                  }`}
                >{d}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
            <div className="flex gap-2">
              {COLORS.map(c => (
                <button key={c} type="button"
                  onClick={() => setForm({ ...form, color: c })}
                  className={`w-8 h-8 rounded-full border-2 transition ${form.color === c ? 'border-gray-800 scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <button type="submit"
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
          >{habit ? 'Update Habit' : 'Create Habit'}</button>
        </form>
      </div>
    </div>
  )
}

export default function HabitsPage() {
  const [habits, setHabits] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingHabit, setEditingHabit] = useState(null)

  useEffect(() => { loadHabits() }, [])

  const loadHabits = async () => {
    try {
      console.log('Loading habits...')
      const res = await habitApi.getAll()
      console.log('Habits response:', res.data)
      setHabits(res.data || [])
    } catch (err) { 
      console.error('Failed to load habits:', err.response?.data || err.message)
      toast.error('Failed to load habits: ' + (err.response?.data?.message || err.message))
    }
    finally { setLoading(false) }
  }

  const handleSave = async (form) => {
    try {
      if (editingHabit) {
        await habitApi.update(editingHabit.id, form)
        toast.success('Habit updated!')
      } else {
        await habitApi.create(form)
        toast.success('Habit created!')
      }
      setShowModal(false)
      setEditingHabit(null)
      loadHabits()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this habit? This cannot be undone.')) return
    try {
      await habitApi.delete(id)
      toast.success('Habit deleted')
      loadHabits()
    } catch (err) { toast.error('Failed to delete') }
  }

  const openEdit = (habit) => {
    setEditingHabit(habit)
    setShowModal(true)
  }

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-gray-500">Loading habits...</p></div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">My Habits</h1>
          <p className="text-gray-500 mt-1">{habits.length} active habits</p>
        </div>
        <button
          onClick={() => { setEditingHabit(null); setShowModal(true) }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4" /> Add Habit
        </button>
      </div>

      {habits.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
          <p className="text-gray-400 text-lg mb-2">No habits yet</p>
          <p className="text-gray-400 text-sm">Click "Add Habit" to get started!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {habits.map((habit) => (
            <div key={habit.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: habit.color }} />
                  <div>
                    <h3 className="font-semibold text-gray-800">{habit.name}</h3>
                    <p className="text-xs text-gray-400">{habit.category} • {habit.difficulty}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(habit)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                    <Edit2 className="w-4 h-4 text-gray-400" />
                  </button>
                  <button onClick={() => handleDelete(habit.id)} className="p-1.5 hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" />
                  </button>
                </div>
              </div>

              {habit.description && (
                <p className="text-sm text-gray-500 mt-2">{habit.description}</p>
              )}

              <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
                {habit.streak && (
                  <div className="flex items-center gap-1">
                    <Flame className="w-4 h-4 text-orange-500" />
                    <span className="text-sm text-gray-600">{habit.streak.currentStreak} day streak</span>
                  </div>
                )}
                {habit.streak && (
                  <span className="text-xs text-gray-400">Best: {habit.streak.longestStreak}</span>
                )}
              </div>

              {habit.reminder && habit.reminder.isEnabled && (
                <div className="flex items-center gap-1 mt-2">
                  <Clock className="w-3 h-3 text-blue-400" />
                  <span className="text-xs text-blue-400">Reminder at {habit.reminder.reminderTime}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <HabitModal
          habit={editingHabit}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditingHabit(null) }}
        />
      )}
    </div>
  )
}
