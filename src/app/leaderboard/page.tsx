'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { Trophy, Medal, Star, Crown, Users, Target, Zap } from 'lucide-react'

interface LeaderboardEntry {
  player_id: string
  score: number
  rank: number
  profiles: {
    display_name: string
    username: string
    level: number
    avatar_url: string | null
  }
}

interface Achievement {
  id: string
  name: string
  description: string
  icon: string | null
  type: 'score' | 'streak' | 'time' | 'social' | 'special'
  points: number
  unlocked_at: string | null
}

export default function LeaderboardPage() {
  const { user, profile } = useAuth()
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [selectedPeriod, setSelectedPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'all_time'>('all_time')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadLeaderboard()
    loadAchievements()
  }, [selectedPeriod])

  const loadLeaderboard = async () => {
    try {
      const { data, error } = await supabase
        .from('leaderboards')
        .select(`
          player_id,
          score,
          rank,
          profiles!inner (
            display_name,
            username,
            level,
            avatar_url
          )
        `)
        .eq('period', selectedPeriod)
        .order('rank', { ascending: true })
        .limit(50)

      if (error) throw error
      setLeaderboard((data as unknown as LeaderboardEntry[]) || [])
    } catch (error) {
      console.error('Failed to load leaderboard:', error)
    }
  }

  const loadAchievements = async () => {
    try {
      const { data, error } = await supabase
        .from('achievements')
        .select(`
          id,
          name,
          description,
          icon,
          type,
          points,
          player_achievements!inner (
            unlocked_at
          )
        `)
        .eq('is_active', true)
        .order('points', { ascending: false })

      if (error) throw error
      
      const achievementsWithUnlock = data?.map(achievement => ({
        ...achievement,
        unlocked_at: achievement.player_achievements?.[0]?.unlocked_at || null
      })) || []

      setAchievements(achievementsWithUnlock)
    } catch (error) {
      console.error('Failed to load achievements:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-500" />
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />
      case 3:
        return <Medal className="w-6 h-6 text-amber-600" />
      default:
        return <span className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-sm font-bold text-gray-700">
          {rank}
        </span>
    }
  }

  const getAchievementIcon = (icon: string | null, type: string) => {
    if (icon) return <span className="text-2xl">{icon}</span>
    
    switch (type) {
      case 'score':
        return <Target className="w-6 h-6" />
      case 'streak':
        return <Zap className="w-6 h-6" />
      case 'time':
        return <Star className="w-6 h-6" />
      case 'social':
        return <Users className="w-6 h-6" />
      default:
        return <Trophy className="w-6 h-6" />
    }
  }

  const getPeriodLabel = (period: string) => {
    switch (period) {
      case 'daily':
        return 'Today'
      case 'weekly':
        return 'This Week'
      case 'monthly':
        return 'This Month'
      case 'all_time':
        return 'All Time'
      default:
        return 'All Time'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading leaderboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Leaderboards & Achievements</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            See how you stack up against other players and track your achievements!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Leaderboard */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Leaderboard</h2>
              <div className="flex space-x-2">
                {(['daily', 'weekly', 'monthly', 'all_time'] as const).map((period) => (
                  <button
                    key={period}
                    onClick={() => setSelectedPeriod(period)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                      selectedPeriod === period
                        ? 'bg-primary-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {getPeriodLabel(period)}
                  </button>
                ))}
              </div>
            </div>

            {leaderboard.length === 0 ? (
              <div className="text-center py-12">
                <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No scores yet</h3>
                <p className="text-gray-600">Be the first to play and appear on the leaderboard!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {leaderboard.map((entry, index) => (
                  <div
                    key={entry.player_id}
                    className={`flex items-center justify-between p-4 rounded-lg ${
                      entry.player_id === user?.id 
                        ? 'bg-primary-50 border border-primary-200' 
                        : 'bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center justify-center">
                        {getRankIcon(entry.rank)}
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                          <span className="text-white font-medium">
                            {entry.profiles?.display_name?.charAt(0) || '?'}
                          </span>
                        </div>
                        
                        <div>
                          <div className="font-medium text-gray-900">
                            {entry.profiles?.display_name || 'Unknown Player'}
                          </div>
                          <div className="text-sm text-gray-500">
                            Level {entry.profiles?.level || 1}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-xl font-bold text-gray-900">{entry.score.toLocaleString()}</div>
                      <div className="text-sm text-gray-500">points</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Achievements */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Achievements</h2>

            {achievements.length === 0 ? (
              <div className="text-center py-12">
                <Star className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No achievements yet</h3>
                <p className="text-gray-600">Start playing games to unlock achievements!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {achievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className={`flex items-center space-x-4 p-4 rounded-lg border-2 transition-colors ${
                      achievement.unlocked_at
                        ? 'bg-green-50 border-green-200'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className={`flex items-center justify-center w-12 h-12 rounded-full ${
                      achievement.unlocked_at
                        ? 'bg-green-100 text-green-600'
                        : 'bg-gray-100 text-gray-400'
                    }`}>
                      {getAchievementIcon(achievement.icon, achievement.type)}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h3 className={`font-medium ${
                          achievement.unlocked_at ? 'text-gray-900' : 'text-gray-500'
                        }`}>
                          {achievement.name}
                        </h3>
                        {achievement.unlocked_at && (
                          <span className="text-green-600 text-sm">✓</span>
                        )}
                      </div>
                      <p className={`text-sm ${
                        achievement.unlocked_at ? 'text-gray-600' : 'text-gray-400'
                      }`}>
                        {achievement.description}
                      </p>
                      {achievement.unlocked_at && (
                        <p className="text-xs text-green-600 mt-1">
                          Unlocked {new Date(achievement.unlocked_at).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    
                    <div className="text-right">
                      <div className={`font-bold ${
                        achievement.unlocked_at ? 'text-green-600' : 'text-gray-400'
                      }`}>
                        +{achievement.points}
                      </div>
                      <div className="text-xs text-gray-500">points</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Stats Summary */}
        {profile && (
          <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Stats</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary-600">{profile.level}</div>
                <div className="text-sm text-gray-500">Level</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">{profile.experience_points.toLocaleString()}</div>
                <div className="text-sm text-gray-500">Experience Points</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">{profile.total_games_played}</div>
                <div className="text-sm text-gray-500">Games Played</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">{profile.total_games_won}</div>
                <div className="text-sm text-gray-500">Games Won</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
