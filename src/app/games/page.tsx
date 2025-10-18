'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { Gamepad2, Users, Clock, Play, Crown, Star } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface Game {
  id: string
  name: string
  description: string
  min_players: number
  max_players: number
  estimated_duration_minutes: number
  is_active: boolean
  game_config: any
}

interface Room {
  id: string
  name: string
  game_id: string
  host_id: string
  status: 'waiting' | 'playing' | 'finished' | 'cancelled'
  max_players: number
  current_players: number
  settings: any
  created_at: string
  profiles: {
    display_name: string
  }
}

export default function GamesPage() {
  const { user } = useAuth()
  const [games, setGames] = useState<Game[]>([])
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateRoom, setShowCreateRoom] = useState(false)
  const [selectedGame, setSelectedGame] = useState<Game | null>(null)
  const [newRoomName, setNewRoomName] = useState('')

  useEffect(() => {
    loadGames()
    loadRooms()
  }, [])

  const loadGames = async () => {
    try {
      const { data, error } = await supabase
        .from('games')
        .select('*')
        .eq('is_active', true)
        .order('name')

      if (error) throw error
      setGames(data || [])
    } catch (error) {
      console.error('Failed to load games:', error)
      toast.error('Failed to load games')
    }
  }

  const loadRooms = async () => {
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select(`
          *,
          profiles:host_id (
            display_name
          )
        `)
        .eq('status', 'waiting')
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) throw error
      setRooms(data || [])
    } catch (error) {
      console.error('Failed to load rooms:', error)
      toast.error('Failed to load rooms')
    } finally {
      setLoading(false)
    }
  }

  const createRoom = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedGame || !newRoomName.trim() || !user) return

    try {
      const { data, error } = await supabase
        .from('rooms')
        .insert({
          name: newRoomName.trim(),
          game_id: selectedGame.id,
          host_id: user.id,
          settings: {}
        })
        .select()
        .single()

      if (error) throw error

      // Join the room
      await supabase
        .from('room_players')
        .insert({
          room_id: data.id,
          player_id: user.id,
          status: 'ready'
        })

      toast.success('Room created successfully!')
      setShowCreateRoom(false)
      setSelectedGame(null)
      setNewRoomName('')
      loadRooms()
      
      // Redirect to the room
      window.location.href = `/room/${data.id}`
    } catch (error) {
      console.error('Failed to create room:', error)
      toast.error('Failed to create room')
    }
  }

  const joinRoom = async (roomId: string) => {
    if (!user) {
      toast.error('Please sign in to join a room')
      return
    }

    try {
      // Check if room is full
      const { data: room } = await supabase
        .from('rooms')
        .select('current_players, max_players')
        .eq('id', roomId)
        .single()

      if (room && room.current_players >= room.max_players) {
        toast.error('Room is full')
        return
      }

      // Join the room
      const { error } = await supabase
        .from('room_players')
        .insert({
          room_id: roomId,
          player_id: user.id,
          status: 'waiting'
        })

      if (error) throw error

      toast.success('Joined room successfully!')
      loadRooms()
      
      // Redirect to the room
      window.location.href = `/room/${roomId}`
    } catch (error) {
      console.error('Failed to join room:', error)
      toast.error('Failed to join room')
    }
  }

  const getGameIcon = (gameName: string) => {
    switch (gameName.toLowerCase()) {
      case 'word battle':
        return '📝'
      case 'math rush':
        return '🔢'
      case 'memory master':
        return '🧠'
      default:
        return '🎮'
    }
  }

  const getGameColor = (gameName: string) => {
    switch (gameName.toLowerCase()) {
      case 'word battle':
        return 'from-blue-500 to-purple-500'
      case 'math rush':
        return 'from-green-500 to-teal-500'
      case 'memory master':
        return 'from-orange-500 to-red-500'
      default:
        return 'from-gray-500 to-gray-600'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading games...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Choose Your Game</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Select a game and join an existing room or create your own to start playing with friends!
          </p>
        </div>

        {/* Games Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {games.map((game) => (
            <div key={game.id} className="game-card group">
              <div className={`w-full h-32 bg-gradient-to-br ${getGameColor(game.name)} rounded-lg mb-6 flex items-center justify-center group-hover:scale-105 transition-transform duration-200`}>
                <span className="text-6xl">{getGameIcon(game.name)}</span>
              </div>
              
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                {game.name}
              </h3>
              
              <p className="text-gray-600 mb-4">
                {game.description}
              </p>
              
              <div className="flex justify-between items-center text-sm text-gray-500 mb-6">
                <span className="flex items-center">
                  <Users className="w-4 h-4 mr-1" />
                  {game.min_players}-{game.max_players} players
                </span>
                <span className="flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  {game.estimated_duration_minutes} min
                </span>
              </div>
              
              <button
                onClick={() => {
                  setSelectedGame(game)
                  setShowCreateRoom(true)
                }}
                className="w-full btn-primary flex items-center justify-center"
              >
                <Play className="w-4 h-4 mr-2" />
                Create Room
              </button>
            </div>
          ))}
        </div>

        {/* Available Rooms */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Available Rooms</h2>
            <button
              onClick={loadRooms}
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              Refresh
            </button>
          </div>

          {rooms.length === 0 ? (
            <div className="text-center py-12">
              <Gamepad2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No rooms available</h3>
              <p className="text-gray-600">Be the first to create a room!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {rooms.map((room) => (
                <div key={room.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900">{room.name}</h3>
                    <span className="text-sm text-gray-500">
                      {room.current_players}/{room.max_players}
                    </span>
                  </div>
                  
                  <div className="flex items-center text-sm text-gray-600 mb-3">
                    <Crown className="w-4 h-4 mr-1" />
                    Host: {room.profiles?.display_name || 'Unknown'}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">
                      {new Date(room.created_at).toLocaleTimeString()}
                    </span>
                    <button
                      onClick={() => joinRoom(room.id)}
                      className="btn-primary px-4 py-2 text-sm"
                    >
                      Join
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Create Room Modal */}
        {showCreateRoom && selectedGame && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
              <div className="p-6">
                <div className="text-center mb-6">
                  <div className={`inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br ${getGameColor(selectedGame.name)} rounded-full mb-4`}>
                    <span className="text-3xl">{getGameIcon(selectedGame.name)}</span>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Create Room</h2>
                  <p className="text-gray-600">{selectedGame.name}</p>
                </div>

                <form onSubmit={createRoom} className="space-y-4">
                  <div>
                    <label htmlFor="roomName" className="block text-sm font-medium text-gray-700 mb-2">
                      Room Name
                    </label>
                    <input
                      type="text"
                      id="roomName"
                      value={newRoomName}
                      onChange={(e) => setNewRoomName(e.target.value)}
                      className="w-full input-field"
                      placeholder="Enter room name..."
                      required
                      maxLength={50}
                    />
                  </div>

                  <div className="flex space-x-3">
                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateRoom(false)
                        setSelectedGame(null)
                        setNewRoomName('')
                      }}
                      className="flex-1 btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 btn-primary"
                    >
                      Create Room
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
