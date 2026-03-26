import { useState, useEffect } from 'react'
import { insightApi } from '../services/api'
import { Lightbulb, AlertTriangle, TrendingUp, RefreshCw, CheckCheck, Zap } from 'lucide-react'
import toast from 'react-hot-toast'

const typeConfig = {
  TIP: { icon: Lightbulb, color: '#3b82f6', bg: 'bg-blue-50', label: 'Tip' },
  RISK_ALERT: { icon: AlertTriangle, color: '#ef4444', bg: 'bg-red-50', label: 'Risk Alert' },
  PROGRESS: { icon: TrendingUp, color: '#22c55e', bg: 'bg-green-50', label: 'Progress' },
  ADAPTIVE_SUGGESTION: { icon: Zap, color: '#f59e0b', bg: 'bg-yellow-50', label: 'Suggestion' },
}

export default function InsightsPage() {
  const [insights, setInsights] = useState([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [filter, setFilter] = useState('all')

  useEffect(() => { loadInsights() }, [])

  const loadInsights = async () => {
    try {
      const res = await insightApi.getAll()
      setInsights(res.data)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const generateNew = async () => {
    setGenerating(true)
    try {
      const res = await insightApi.generate()
      toast.success(`Generated ${res.data.length} new insights!`)
      loadInsights()
    } catch (err) { toast.error('Failed to generate insights') }
    finally { setGenerating(false) }
  }

  const markRead = async (id) => {
    try {
      await insightApi.markRead(id)
      setInsights(insights.map(i => i.id === id ? { ...i, isRead: true } : i))
    } catch (err) { console.error(err) }
  }

  const markAllRead = async () => {
    try {
      await insightApi.markAllRead()
      setInsights(insights.map(i => ({ ...i, isRead: true })))
      toast.success('All marked as read')
    } catch (err) { console.error(err) }
  }

  const filtered = filter === 'all'
    ? insights
    : filter === 'unread'
      ? insights.filter(i => !i.isRead)
      : insights.filter(i => i.type === filter)

  const unreadCount = insights.filter(i => !i.isRead).length

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-gray-500">Loading insights...</p></div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Insights & Feedback</h1>
          <p className="text-gray-500 mt-1">{unreadCount} unread insights</p>
        </div>
        <div className="flex gap-3">
          {unreadCount > 0 && (
            <button onClick={markAllRead}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition text-sm"
            >
              <CheckCheck className="w-4 h-4" /> Mark All Read
            </button>
          )}
          <button onClick={generateNew} disabled={generating}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
            {generating ? 'Generating...' : 'Generate Insights'}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {[
          { key: 'all', label: 'All' },
          { key: 'unread', label: `Unread (${unreadCount})` },
          { key: 'TIP', label: 'Tips' },
          { key: 'RISK_ALERT', label: 'Risk Alerts' },
          { key: 'PROGRESS', label: 'Progress' },
          { key: 'ADAPTIVE_SUGGESTION', label: 'Suggestions' },
        ].map(f => (
          <button key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-lg text-sm transition ${
              filter === f.key
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'
            }`}
          >{f.label}</button>
        ))}
      </div>

      {/* Insights List */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
          <Lightbulb className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 text-lg">No insights yet</p>
          <p className="text-gray-400 text-sm mt-1">Click "Generate Insights" to get personalized feedback</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(insight => {
            const config = typeConfig[insight.type] || typeConfig.TIP
            const Icon = config.icon
            return (
              <div
                key={insight.id}
                onClick={() => !insight.isRead && markRead(insight.id)}
                className={`flex items-start gap-4 p-4 rounded-xl border transition cursor-pointer ${
                  insight.isRead
                    ? 'bg-white border-gray-100 opacity-70'
                    : `${config.bg} border-transparent shadow-sm`
                }`}
              >
                <div className="p-2 rounded-lg" style={{ backgroundColor: config.color + '20' }}>
                  <Icon className="w-5 h-5" style={{ color: config.color }} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: config.color + '20', color: config.color }}
                    >{config.label}</span>
                    {!insight.isRead && <span className="w-2 h-2 bg-blue-500 rounded-full" />}
                  </div>
                  <p className="text-sm text-gray-700">{insight.message}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(insight.generatedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
