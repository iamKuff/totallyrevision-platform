'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { Shield, Users, Gamepad2, AlertTriangle, Ban, CheckCircle, XCircle, Eye, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

interface Report {
  id: string
  reporter_id: string
  reported_player_id: string
  room_id: string
  reason: string
  description: string | null
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed'
  created_at: string
  profiles_reporter: {
    display_name: string
    username: string
  }
  profiles_reported: {
    display_name: string
    username: string
  }
}

interface User {
  id: string
  username: string
  display_name: string
  level: number
  total_games_played: number
  total_games_won: number
  is_online: boolean
  created_at: string
  last_seen: string
}

interface GameSession {
  id: string
  room_id: string
  game_id: string
  status: 'waiting' | 'playing' | 'finished' | 'cancelled'
  started_at: string
  finished_at: string | null
  duration_seconds: number | null
  winner_id: string | null
  profiles_winner: {
    display_name: string
  } | null
}

export default function AdminPage() {
  const { user, profile } = useAuth()
  const [activeTab, setActiveTab] = useState<'reports' | 'users' | 'sessions'>('reports')
  const [reports, setReports] = useState<Report[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [sessions, setSessions] = useState<GameSession[]>([])
  const [loading, setLoading] = useState(true)

  // Check if user is admin (you might want to implement proper admin role checking)
  const isAdmin = profile?.level && profile.level >= 100

  useEffect(() => {
    if (isAdmin) {
      loadData()
    } else {
      setLoading(false)
    }
  }, [isAdmin, activeTab])

  const loadData = async () => {
    setLoading(true)
    try {
      switch (activeTab) {
        case 'reports':
          await loadReports()
          break
        case 'users':
          await loadUsers()
          break
        case 'sessions':
          await loadSessions()
          break
      }
    } catch (error) {
      console.error('Failed to load data:', error)
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const loadReports = async () => {
    const { data, error } = await supabase
      .from('reports')
      .select(`
        *,
        profiles_reporter:reporter_id (
          display_name,
          username
        ),
        profiles_reported:reported_player_id (
          display_name,
          username
        )
      `)
      .order('created_at', { ascending: false })

    if (error) throw error
    setReports(data || [])
  }

  const loadUsers = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100)

    if (error) throw error
    setUsers(data || [])
  }

  const loadSessions = async () => {
    const { data, error } = await supabase
      .from('game_sessions')
      .select(`
        *,
        profiles_winner:winner_id (
          display_name
        )
      `)
      .order('started_at', { ascending: false })
      .limit(50)

    if (error) throw error
    setSessions(data || [])
  }

  const handleReportAction = async (reportId: string, action: 'resolve' | 'dismiss') => {
    try {
      const { error } = await supabase
        .from('reports')
        .update({
          status: action === 'resolve' ? 'resolved' : 'dismissed',
          reviewed_at: new Date().toISOString(),
          reviewed_by: user?.id
        })
        .eq('id', reportId)

      if (error) throw error

      toast.success(`Report ${action === 'resolve' ? 'resolved' : 'dismissed'} successfully`)
      loadReports()
    } catch (error) {
      console.error('Failed to update report:', error)
      toast.error('Failed to update report')
    }
  }

  const banUser = async (userId: string) => {
    if (!confirm('Are you sure you want to ban this user?')) return

    try {
      // You might want to implement a proper ban system
      // For now, we'll just update their profile
      const { error } = await supabase
        .from('profiles')
        .update({ level: 0 }) // Set level to 0 as a simple ban indicator
        .eq('id', userId)

      if (error) throw error

      toast.success('User banned successfully')
      loadUsers()
    } catch (error) {
      console.error('Failed to ban user:', error)
      toast.error('Failed to ban user')
    }
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to access the admin panel.</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin panel...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Panel</h1>
          <p className="text-gray-600">Manage users, reports, and game sessions</p>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'reports', label: 'Reports', icon: AlertTriangle },
                { id: 'users', label: 'Users', icon: Users },
                { id: 'sessions', label: 'Game Sessions', icon: Gamepad2 }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          {activeTab === 'reports' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Reports</h2>
                <button
                  onClick={loadReports}
                  className="text-primary-600 hover:text-primary-700 font-medium"
                >
                  Refresh
                </button>
              </div>

              {reports.length === 0 ? (
                <div className="text-center py-12">
                  <AlertTriangle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No reports</h3>
                  <p className="text-gray-600">All clear! No reports to review.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reports.map((report) => (
                    <div key={report.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              report.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              report.status === 'resolved' ? 'bg-green-100 text-green-800' :
                              report.status === 'dismissed' ? 'bg-gray-100 text-gray-800' :
                              'bg-blue-100 text-blue-800'
                            }`}>
                              {report.status}
                            </span>
                            <span className="text-sm text-gray-500">
                              {new Date(report.created_at).toLocaleString()}
                            </span>
                          </div>
                          
                          <div className="mb-2">
                            <span className="font-medium text-gray-900">Reporter:</span> {report.profiles_reporter?.display_name}
                            <span className="mx-2 text-gray-400">•</span>
                            <span className="font-medium text-gray-900">Reported:</span> {report.profiles_reported?.display_name}
                          </div>
                          
                          <div className="mb-2">
                            <span className="font-medium text-gray-900">Reason:</span> {report.reason}
                          </div>
                          
                          {report.description && (
                            <div className="mb-2">
                              <span className="font-medium text-gray-900">Description:</span>
                              <p className="text-gray-600 mt-1">{report.description}</p>
                            </div>
                          )}
                        </div>
                        
                        {report.status === 'pending' && (
                          <div className="flex space-x-2 ml-4">
                            <button
                              onClick={() => handleReportAction(report.id, 'resolve')}
                              className="flex items-center space-x-1 px-3 py-1 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                            >
                              <CheckCircle className="w-4 h-4" />
                              <span>Resolve</span>
                            </button>
                            <button
                              onClick={() => handleReportAction(report.id, 'dismiss')}
                              className="flex items-center space-x-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                            >
                              <XCircle className="w-4 h-4" />
                              <span>Dismiss</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'users' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Users</h2>
                <button
                  onClick={loadUsers}
                  className="text-primary-600 hover:text-primary-700 font-medium"
                >
                  Refresh
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Level
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Games
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                              <span className="text-white text-sm font-medium">
                                {user.display_name.charAt(0)}
                              </span>
                            </div>
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900">{user.display_name}</div>
                              <div className="text-sm text-gray-500">@{user.username}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {user.level}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {user.total_games_played} ({user.total_games_won} won)
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            user.is_online ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {user.is_online ? 'Online' : 'Offline'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => banUser(user.id)}
                            className="text-red-600 hover:text-red-900 flex items-center space-x-1"
                          >
                            <Ban className="w-4 h-4" />
                            <span>Ban</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'sessions' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Game Sessions</h2>
                <button
                  onClick={loadSessions}
                  className="text-primary-600 hover:text-primary-700 font-medium"
                >
                  Refresh
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Session ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Game
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Duration
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Winner
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Started
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {sessions.map((session) => (
                      <tr key={session.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                          {session.id.slice(0, 8)}...
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {session.game_id === '550e8400-e29b-41d4-a716-446655440001' ? 'Word Battle' :
                           session.game_id === '550e8400-e29b-41d4-a716-446655440002' ? 'Math Rush' :
                           session.game_id === '550e8400-e29b-41d4-a716-446655440003' ? 'Memory Master' :
                           'Unknown'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            session.status === 'finished' ? 'bg-green-100 text-green-800' :
                            session.status === 'playing' ? 'bg-blue-100 text-blue-800' :
                            session.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {session.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {session.duration_seconds ? `${Math.floor(session.duration_seconds / 60)}m ${session.duration_seconds % 60}s` : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {session.profiles_winner?.display_name || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(session.started_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
