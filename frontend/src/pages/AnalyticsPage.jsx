import { useState, useEffect } from 'react'
import { analyticsApi } from '../services/api'
import {
  LineChart, Line, BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import { TrendingUp, TrendingDown, Minus, AlertTriangle, UserCheck } from 'lucide-react'

export default function AnalyticsPage() {
  const [score, setScore] = useState(null)
  const [trends, setTrends] = useState([])
  const [dayPerf, setDayPerf] = useState([])
  const [risks, setRisks] = useState([])
  const [cluster, setCluster] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadAll() }, [])

  const loadAll = async () => {
    try {
      const [s, t, d, r, c] = await Promise.all([
        analyticsApi.getScore(),
        analyticsApi.getTrends(),
        analyticsApi.getDayPerformance(),
        analyticsApi.getFailureRisks(),
        analyticsApi.getCluster()
      ])
      setScore(s.data)
      setTrends(t.data)
      setDayPerf(d.data)
      setRisks(r.data)
      setCluster(c.data)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const riskColor = (level) => {
    switch (level) {
      case 'LOW': return '#22c55e'
      case 'MEDIUM': return '#f59e0b'
      case 'HIGH': return '#f97316'
      case 'CRITICAL': return '#ef4444'
      default: return '#94a3b8'
    }
  }

  const trendIcon = (t) => {
    if (t === 'IMPROVING') return <TrendingUp className="w-4 h-4 text-green-500" />
    if (t === 'DECLINING') return <TrendingDown className="w-4 h-4 text-red-500" />
    return <Minus className="w-4 h-4 text-gray-400" />
  }

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-gray-500">Loading analytics...</p></div>

  const dayPerfShort = dayPerf.map((d) => {
    const dayLabel = typeof d?.dayOfWeek === 'string' ? d.dayOfWeek.slice(0, 3) : 'N/A'
    return { ...d, day: dayLabel }
  })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Analytics</h1>
        <p className="text-gray-500 mt-1">Deep dive into your habit data</p>
      </div>

      {/* Productivity Score Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Daily Score', value: score?.dailyScore, color: '#3b82f6' },
          { label: 'Weekly Score', value: score?.weeklyScore, color: '#8b5cf6' },
          { label: 'Monthly Score', value: score?.monthlyScore, color: '#06b6d4' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 text-center">
            <p className="text-sm text-gray-500 mb-2">{label}</p>
            <div className="relative w-32 h-32 mx-auto">
              <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                <circle cx="50" cy="50" r="42" fill="none" stroke={color} strokeWidth="8"
                  strokeDasharray={`${(value || 0) * 2.64} 264`}
                  strokeLinecap="round" transform="rotate(-90 50 50)" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold" style={{ color }}>{Math.round(value || 0)}%</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Trend Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Weekly Trends</h2>
          {trends.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={trends.map((t, i) => ({ name: `Week ${i + 1}`, score: t.score }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-400 text-center py-8">Not enough data yet</p>}

          <div className="mt-4 space-y-2">
            {trends.map((t, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Week {i + 1}</span>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{Math.round(t.score)}%</span>
                  {trendIcon(t.trend)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Day Performance */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Day-of-Week Performance</h2>
          {dayPerfShort.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={dayPerfShort}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="completionRate" radius={[6, 6, 0, 0]}>
                  {dayPerfShort.map((entry, index) => (
                    <Cell key={index} fill={entry.completionRate >= 70 ? '#22c55e' : entry.completionRate >= 40 ? '#f59e0b' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-400 text-center py-8">Not enough data yet</p>}
        </div>

        {/* Failure Risk */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Failure Probability</h2>
          {risks.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No habits to analyze</p>
          ) : (
            <div className="space-y-4">
              {risks.map(r => (
                <div key={r.habitId}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">{r.habitName}</span>
                    <span className="text-sm font-bold" style={{ color: riskColor(r.riskLevel) }}>
                      {Math.round(r.riskPercentage)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className="h-2.5 rounded-full transition-all" style={{
                      width: `${Math.min(r.riskPercentage, 100)}%`,
                      backgroundColor: riskColor(r.riskLevel)
                    }} />
                  </div>
                  {r.riskFactors?.length > 0 && (
                    <div className="mt-1">
                      {r.riskFactors.map((f, i) => (
                        <p key={i} className="text-xs text-gray-400">• {f}</p>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Behavior Cluster */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Behavior Profile</h2>
          {cluster ? (
            <div className="text-center py-4">
              <div className="w-20 h-20 mx-auto bg-purple-100 rounded-full flex items-center justify-center mb-4">
                <UserCheck className="w-10 h-10 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-purple-700">{cluster.clusterName}</h3>
              <p className="text-sm text-gray-500 mt-2 max-w-xs mx-auto">{cluster.description}</p>

              {cluster.details && (
                <div className="mt-6 grid grid-cols-3 gap-4 text-center">
                  {cluster.details.weekdayRate !== undefined && (
                    <div>
                      <p className="text-xs text-gray-400">Weekday</p>
                      <p className="font-bold text-gray-700">{Math.round(cluster.details.weekdayRate * 100)}%</p>
                    </div>
                  )}
                  {cluster.details.weekendRate !== undefined && (
                    <div>
                      <p className="text-xs text-gray-400">Weekend</p>
                      <p className="font-bold text-gray-700">{Math.round(cluster.details.weekendRate * 100)}%</p>
                    </div>
                  )}
                  {cluster.details.overallRate7d !== undefined && (
                    <div>
                      <p className="text-xs text-gray-400">7-Day</p>
                      <p className="font-bold text-gray-700">{Math.round(cluster.details.overallRate7d * 100)}%</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : <p className="text-gray-400 text-center py-8">Not enough data</p>}
        </div>
      </div>
    </div>
  )
}
