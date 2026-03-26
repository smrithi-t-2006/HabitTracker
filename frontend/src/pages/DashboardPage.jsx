import { useState, useEffect } from 'react'
import { analyticsApi, habitApi } from '../services/api'
import { Activity, Target, Flame, AlertTriangle, TrendingUp, CheckCircle2, Circle } from 'lucide-react'
import toast from 'react-hot-toast'

function StatCard({ icon: Icon, label, value, color, subtext }) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold mt-1" style={{ color }}>{value}</p>
          {subtext && <p className="text-xs text-gray-400 mt-1">{subtext}</p>}
        </div>
        <div className="p-3 rounded-lg" style={{ backgroundColor: color + '15' }}>
          <Icon className="w-6 h-6" style={{ color }} />
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null)
  const [todayHabits, setTodayHabits] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      console.log('Loading dashboard data...')
      const [dashRes, todayRes] = await Promise.all([
        analyticsApi.getDashboard(),
        habitApi.getToday()
      ])
      console.log('Dashboard response:', dashRes.data)
      console.log('Today habits response:', todayRes.data)
      setDashboard(dashRes.data)
      setTodayHabits(todayRes.data || [])
    } catch (err) {
      console.error('Failed to load dashboard:', err.response?.data || err.message)
      toast.error('Failed to load dashboard: ' + (err.response?.data?.message || err.message))
    } finally {
      setLoading(false)
    }
  }

  const handleToggle = async (habitId, currentStatus) => {
    try {
      await habitApi.log(habitId, { completed: !currentStatus })
      toast.success(!currentStatus ? 'Habit completed!' : 'Habit unchecked')
      loadData()
    } catch (err) {
      toast.error('Failed to update')
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-gray-500">Loading dashboard...</p></div>

  const score = dashboard?.productivityScore

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back! Here's your habit overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Activity}
          label="Daily Score"
          value={`${Math.round(score?.dailyScore || 0)}%`}
          color="#3b82f6"
          subtext={`Weekly: ${Math.round(score?.weeklyScore || 0)}%`}
        />
        <StatCard
          icon={Target}
          label="Completed Today"
          value={`${dashboard?.completedToday || 0}/${dashboard?.totalHabits || 0}`}
          color="#22c55e"
        />
        <StatCard
          icon={Flame}
          label="Best Streak"
          value={`${dashboard?.currentBestStreak || 0} days`}
          color="#f59e0b"
        />
        <StatCard
          icon={TrendingUp}
          label="Behavior Profile"
          value={dashboard?.behaviorProfile || 'N/A'}
          color="#8b5cf6"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Today's Habits */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Today's Habits</h2>
          {todayHabits.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No habits yet. Create one on the Habits page!</p>
          ) : (
            <div className="space-y-3">
              {todayHabits.map((habit) => (
                <div
                  key={habit.habitId}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                    habit.completed ? 'bg-green-50' : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                  onClick={() => handleToggle(habit.habitId, habit.completed)}
                >
                  {habit.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-gray-300 flex-shrink-0" />
                  )}
                  <span className={`text-sm ${habit.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                    {habit.habitName}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Risk Alerts */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Risk Alerts</h2>
          {(!dashboard?.atRiskHabits || dashboard.atRiskHabits.length === 0) ? (
            <div className="text-center py-8">
              <CheckCircle2 className="w-12 h-12 text-green-400 mx-auto mb-2" />
              <p className="text-gray-400">No at-risk habits. Great job!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {dashboard.atRiskHabits.map((risk) => (
                <div key={risk.habitId} className="flex items-start gap-3 p-3 rounded-lg bg-red-50">
                  <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-red-700">{risk.habitName}</p>
                    <p className="text-xs text-red-500">{Math.round(risk.riskPercentage)}% failure risk</p>
                    {risk.riskFactors?.map((f, i) => (
                      <p key={i} className="text-xs text-red-400 mt-0.5">• {f}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
