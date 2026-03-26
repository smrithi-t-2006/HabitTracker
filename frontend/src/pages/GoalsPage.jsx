import { useState, useEffect } from 'react'
import { goalApi, habitApi } from '../services/api'
import { Plus, Edit2, Trash2, X, TrendingUp } from 'lucide-react'
import toast from 'react-hot-toast'

function GoalModal({ goal, habits, onSave, onClose }) {
  const [form, setForm] = useState(
    goal || { habitId: '', title: '', description: '', targetValue: '', unit: '', startDate: new Date().toISOString().split('T')[0], dueDate: '' }
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.habitId || !form.title || !form.targetValue || !form.unit) {
      toast.error('Please fill in all required fields')
      return
    }
    onSave({
      ...form,
      targetValue: parseFloat(form.targetValue),
      habitId: parseInt(form.habitId),
    })
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">{goal ? 'Edit Goal' : 'New Goal'}</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Habit *</label>
            <select
              value={form.habitId || ''}
              onChange={(e) => setForm({ ...form, habitId: parseInt(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
              required
              disabled={!!goal}
            >
              <option value="">Select a habit</option>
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
              placeholder="e.g., Run 50km this month"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={form.description || ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
              rows={2}
              placeholder="Why is this goal important?"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Target Value *</label>
              <input
                type="number"
                step="0.1"
                value={form.targetValue}
                onChange={(e) => setForm({ ...form, targetValue: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="100"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit *</label>
              <input
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="km, hours, pages..."
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
              <input
                type="date"
                value={form.dueDate || ''}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 font-medium">
              Cancel
            </button>
            <button type="submit" className="flex-1 px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 font-medium">
              {goal ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function GoalsPage() {
  const [goals, setGoals] = useState([])
  const [habits, setHabits] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [filter, setFilter] = useState('active')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      console.log('Loading goals and habits...')
      const [goalsRes, habitsRes] = await Promise.all([
        goalApi.getActive(),
        habitApi.getAll()
      ])
      console.log('Goals response:', goalsRes.data)
      console.log('Habits response:', habitsRes.data)
      setGoals(goalsRes.data || [])
      setHabits(habitsRes.data || [])
    } catch (error) {
      console.error('Failed to load goals/habits:', error.response?.data || error.message)
      toast.error('Failed to load: ' + (error.response?.data?.message || error.message))
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (formData) => {
    try {
      if (editingId) {
        await goalApi.update(editingId, formData)
        toast.success('Goal updated')
      } else {
        await goalApi.create(formData)
        toast.success('Goal created')
      }
      setShowModal(false)
      setEditingId(null)
      await loadData()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed')
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Delete this goal?')) {
      try {
        await goalApi.delete(id)
        toast.success('Goal deleted')
        await loadData()
      } catch (error) {
        toast.error('Failed to delete goal')
      }
    }
  }

  const handleEdit = (goal) => {
    setEditingId(goal.id)
    setShowModal(true)
  }

  const getHabitName = (habitId) => {
    return habits.find((h) => h.id === habitId)?.name || 'Unknown'
  }

  const filteredGoals = goals.filter((g) => {
    if (filter === 'completed') return g.isCompleted
    if (filter === 'in-progress') return !g.isCompleted
    return true
  })

  const getProgressColor = (percentage) => {
    if (percentage >= 100) return 'bg-green-500'
    if (percentage >= 75) return 'bg-blue-500'
    if (percentage >= 50) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  if (loading) {
    return <div className="p-6 text-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Goals & Targets</h1>
          <button
            onClick={() => {
              setEditingId(null)
              setShowModal(true)
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 font-medium"
          >
            <Plus className="w-5 h-5" />
            New Goal
          </button>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2 mb-6">
          {['active', 'in-progress', 'completed'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filter === f ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {f.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
            </button>
          ))}
        </div>

        {/* Goals List */}
        {filteredGoals.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No goals found</p>
            <button
              onClick={() => {
                setEditingId(null)
                setShowModal(true)
              }}
              className="px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 font-medium"
            >
              Create Your First Goal
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredGoals.map((goal) => (
              <div key={goal.id} className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition border border-gray-200">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <TrendingUp className="w-5 h-5 text-blue-500" />
                      <div>
                        <h3 className="font-semibold text-gray-900">{goal.title}</h3>
                        <p className="text-sm text-gray-600">{getHabitName(goal.habitId)}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(goal)}
                      className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(goal.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {goal.description && (
                  <p className="text-sm text-gray-600 mb-3">{goal.description}</p>
                )}

                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">
                      {goal.currentProgress} / {goal.targetValue} {goal.unit}
                    </span>
                    <span className={`text-sm font-medium px-2 py-1 rounded-full ${
                      goal.isCompleted ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'
                    }`}>
                      {Math.round(goal.progressPercentage)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition ${getProgressColor(goal.progressPercentage)}`}
                      style={{ width: `${Math.min(goal.progressPercentage, 100)}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Status: <span className="font-medium">{goal.status}</span></span>
                  {goal.dueDate && <span>Due: {new Date(goal.dueDate).toLocaleDateString()}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <GoalModal
          goal={editingId ? goals.find((g) => g.id === editingId) : null}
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
