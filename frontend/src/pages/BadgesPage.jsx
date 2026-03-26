import { useState, useEffect } from 'react'
import { badgeApi } from '../services/api'
import { Trophy, Lock, Star } from 'lucide-react'
import toast from 'react-hot-toast'

export default function BadgesPage() {
  const [allBadges, setAllBadges] = useState([])
  const [userBadges, setUserBadges] = useState([])
  const [earnedCount, setEarnedCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      console.log('Loading badges...')
      const [allRes, userRes, countRes] = await Promise.all([
        badgeApi.getAll(),
        badgeApi.getUserBadges(),
        badgeApi.getEarnedCount()
      ])
      console.log('All badges response:', allRes.data)
      console.log('User badges response:', userRes.data)
      console.log('Earned count response:', countRes.data)
      setAllBadges(allRes.data || [])
      setUserBadges(userRes.data || [])
      setEarnedCount(countRes.data || 0)
    } catch (error) {
      console.error('Failed to load badges:', error.response?.data || error.message)
      toast.error('Failed to load badges: ' + (error.response?.data?.message || error.message))
    } finally {
      setLoading(false)
    }
  }

  const getBadgeEarnStatus = (badgeId) => {
    return userBadges.find((ub) => ub.badge.id === badgeId)
  }

  const getBadgeIcon = (badgeName) => {
    const icons = {
      'First Step': '🎯',
      'Week Warrior': '🔥',
      'Month Master': '👑',
      'Consistency': '⭐',
      'Social Butterfly': '🦋',
      'Legend': '🏆',
      '7 Day Streak': '🔥',
      '30 Day Streak': '💪',
      'Habit Hacker': '⚡',
    }
    return icons[badgeName] || '🏅'
  }

  const filteredBadges = allBadges.filter((badge) => {
    if (filter === 'earned') {
      return userBadges.some((ub) => ub.badge.id === badge.id && ub.isEarned)
    }
    if (filter === 'locked') {
      return !userBadges.some((ub) => ub.badge.id === badge.id && ub.isEarned)
    }
    return true
  })

  if (loading) {
    return <div className="p-6 text-center">Loading badges...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Trophy className="w-8 h-8 text-yellow-500" />
            <h1 className="text-3xl font-bold text-gray-900">Achievements & Badges</h1>
          </div>
          <div className="flex gap-4">
            <div className="bg-white rounded-lg p-4 flex items-center gap-3 flex-1">
              <Star className="w-6 h-6 text-yellow-500" />
              <div>
                <p className="text-sm text-gray-600">Badges Earned</p>
                <p className="text-2xl font-bold text-gray-900">{earnedCount}</p>
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 flex items-center gap-3 flex-1">
              <Lock className="w-6 h-6 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">Total Available</p>
                <p className="text-2xl font-bold text-gray-900">{allBadges.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2 mb-6">
          {['all', 'earned', 'locked'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filter === f ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Badges Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBadges.map((badge) => {
            const earnStatus = getBadgeEarnStatus(badge.id)
            const isEarned = earnStatus?.isEarned || false

            return (
              <div
                key={badge.id}
                className={`rounded-lg p-6 transition border-2 ${
                  isEarned
                    ? 'bg-white border-yellow-300 shadow-lg'
                    : 'bg-gray-100 border-gray-300 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="text-4xl">{badge.icon || getBadgeIcon(badge.name)}</div>
                  {isEarned && <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />}
                </div>

                <h3 className="font-semibold text-gray-900 mb-1">{badge.name}</h3>
                <p className="text-sm text-gray-600 mb-3">{badge.description}</p>

                <div className="bg-gray-200 rounded-full h-2 mb-2">
                  <div
                    className={`h-2 rounded-full ${badge.color || 'bg-blue-500'}`}
                    style={{ width: `${earnStatus ? (earnStatus.progress / badge.requiredCount) * 100 : 0}%` }}
                  />
                </div>

                <p className="text-xs text-gray-600">
                  {earnStatus?.progress || 0} / {badge.requiredCount} {badge.category}
                </p>

                {isEarned && earnStatus?.earnedAt && (
                  <p className="text-xs text-green-600 mt-2 font-medium">
                    ✓ Earned {new Date(earnStatus.earnedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            )
          })}
        </div>

        {filteredBadges.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No {filter} badges to display</p>
          </div>
        )}
      </div>
    </div>
  )
}
