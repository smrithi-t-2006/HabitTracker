import { useState, useEffect } from 'react'
import { statisticsApi, habitApi } from '../services/api'
import { BarChart3, TrendingUp, Flame } from 'lucide-react'
import toast from 'react-hot-toast'

export default function StatisticsPage() {
  const [habits, setHabits] = useState([])
  const [selectedHabit, setSelectedHabit] = useState(null)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadHabits()
  }, [])

  useEffect(() => {
    if (selectedHabit) {
      loadStats()
    }
  }, [selectedHabit])

  const loadHabits = async () => {
    try {
      console.log('Loading habits for statistics...')
      const res = await habitApi.getAll()
      console.log('Habits response:', res.data)
      setHabits(res.data || [])
      if (res.data && res.data.length > 0) {
        setSelectedHabit(res.data[0].id)
      }
      setLoading(false)
    } catch (error) {
      console.error('Failed to load habits:', error.response?.data || error.message)
      toast.error('Failed to load habits: ' + (error.response?.data?.message || error.message))
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      console.log('Loading stats for habit:', selectedHabit)
      const res = await statisticsApi.getStats(selectedHabit)
      console.log('Stats response:', res.data)
      setStats(res.data)
    } catch (error) {
      console.error('Failed to load statistics:', error.response?.data || error.message)
      toast.error('Failed to load statistics: ' + (error.response?.data?.message || error.message))
    }
  }

  if (loading) {
    return <div className="p-6 text-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <BarChart3 className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">Statistics & Heatmap</h1>
        </div>

        {/* Habit Selector */}
        <div className="bg-white rounded-lg p-4 mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Habit</label>
          <select
            value={selectedHabit || ''}
            onChange={(e) => setSelectedHabit(parseInt(e.target.value))}
            className="w-full md:w-80 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
          >
            {habits.map((h) => (
              <option key={h.id} value={h.id}>{h.name}</option>
            ))}
          </select>
        </div>

        {stats && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg p-6 shadow-sm border-l-4 border-blue-500">
                <p className="text-sm text-gray-600 mb-1">Total Days Tracked</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalDaysTracked}</p>
              </div>

              <div className="bg-white rounded-lg p-6 shadow-sm border-l-4 border-orange-500">
                <div className="flex items-center gap-2 mb-1">
                  <Flame className="w-4 h-4 text-orange-500" />
                  <p className="text-sm text-gray-600">Current Streak</p>
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.currentStreak}</p>
              </div>

              <div className="bg-white rounded-lg p-6 shadow-sm border-l-4 border-red-500">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="w-4 h-4 text-red-500" />
                  <p className="text-sm text-gray-600">Longest Streak</p>
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.longestStreak}</p>
              </div>

              <div className="bg-white rounded-lg p-6 shadow-sm border-l-4 border-green-500">
                <p className="text-sm text-gray-600 mb-1">Completion Rate</p>
                <p className="text-3xl font-bold text-gray-900">{stats.completionRate.toFixed(1)}%</p>
              </div>
            </div>

            {/* Secondary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4">Total Completions</h3>
                <p className="text-4xl font-bold text-blue-600">{stats.totalCompletions}</p>
              </div>

              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4">Total Time</h3>
                <p className="text-4xl font-bold text-purple-600">
                  {Math.floor(stats.totalMinutes / 60)}h {stats.totalMinutes % 60}m
                </p>
              </div>
            </div>

            {/* Heatmap */}
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-4">Activity Heatmap (Last 12 weeks)</h3>
              <div className="grid gap-2">
                <div className="flex flex-wrap gap-1">
                  {stats.heatmapData && stats.heatmapData.slice(-84).map((day, idx) => {
                    const intensityColors = {
                      'Very High': 'bg-green-600',
                      'High': 'bg-green-500',
                      'Medium': 'bg-green-400',
                      'Low': 'bg-green-200',
                      'None': 'bg-gray-100',
                    }
                    return (
                      <div
                        key={idx}
                        className={`w-3 h-3 rounded-xs ${intensityColors[day.level] || intensityColors['None']}`}
                        title={`${day.date}: ${day.level}`}
                      />
                    )
                  })}
                </div>
                <div className="flex gap-4 mt-4 text-xs">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-xs bg-gray-100" />
                    None
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-xs bg-green-200" />
                    Low
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-xs bg-green-400" />
                    Medium
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-xs bg-green-500" />
                    High
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-xs bg-green-600" />
                    Very High
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {!stats && selectedHabit && (
          <div className="text-center py-12">
            <p className="text-gray-500">No statistics available yet</p>
          </div>
        )}
      </div>
    </div>
  )
}
