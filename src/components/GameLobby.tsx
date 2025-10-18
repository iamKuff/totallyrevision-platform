'use client'

import { useState, useEffect } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { Users, Settings, Play, MessageCircle, Crown, Clock } from 'lucide-react'
import toast from 'react-hot-toast'

interface ChatMessage {
  id: string
  player_id: string
  message: string
  message_type: string
  created_at: string
  profiles: {
    display_name: string
    username: string
  } | null
}

export default function GameLobby() {
  const { user, profile } = useAuth()
  const { 
    currentRoom, 
    players, 
    isHost, 
    isPlaying, 
    isReady, 
    loading, 
    error,
    setReady,
    startGame,
    sendMessage,
    setError
  } = useGameStore()
  
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [showSettings, setShowSettings] = useState(false)

  useEffect(() => {
    if (!currentRoom) return

    // Load chat messages
    loadChatMessages()

    // Subscribe to new messages
    const channel = supabase
      .channel(`chat:${currentRoom.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `room_id=eq.${currentRoom.id}`
      }, (payload) => {
        const newMessage = payload.new as ChatMessage
        setChatMessages(prev => [...prev, newMessage])
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentRoom])

  const loadChatMessages = async () => {
    if (!currentRoom) return

    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select(`
          id,
          player_id,
          message,
          message_type,
          created_at,
          profiles:player_id (
            display_name,
            username
          )
        `)
        .eq('room_id', currentRoom.id)
        .order('created_at', { ascending: true })
        .limit(50)

      if (error) throw error
      setChatMessages((data as unknown as ChatMessage[]) || [])
    } catch (error) {
      console.error('Failed to load chat messages:', error)
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim()) return

    try {
      await sendMessage(newMessage.trim())
      setNewMessage('')
    } catch (error) {
      toast.error('Failed to send message')
    }
  }

  const handleStartGame = async () => {
    if (!isHost) return
    
    const readyPlayers = players.filter(p => p.status === 'ready')
    if (readyPlayers.length < 2) {
      toast.error('Need at least 2 players ready to start')
      return
    }

    try {
      await startGame()
      toast.success('Game started!')
    } catch (error) {
      toast.error('Failed to start game')
    }
  }

  const handleToggleReady = async () => {
    try {
      await setReady(!isReady)
      toast.success(isReady ? 'Not ready' : 'Ready!')
    } catch (error) {
      toast.error('Failed to update ready status')
    }
  }

  if (!currentRoom) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">No Room Selected</h2>
          <p className="text-gray-600">Join a room to start playing!</p>
        </div>
      </div>
    )
  }

  const readyPlayers = players.filter(p => p.status === 'ready')
  const canStart = isHost && readyPlayers.length >= 2 && !isPlaying

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{currentRoom.name}</h1>
              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                <span className="flex items-center">
                  <Users className="w-4 h-4 mr-1" />
                  {players.length}/{currentRoom.max_players} players
                </span>
                <span className="flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  {currentRoom.status}
                </span>
                {isHost && (
                  <span className="flex items-center text-primary-600">
                    <Crown className="w-4 h-4 mr-1" />
                    Host
                  </span>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {isHost && (
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Settings className="w-5 h-5" />
                </button>
              )}
              
              {!isHost && (
                <button
                  onClick={handleToggleReady}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    isReady 
                      ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {isReady ? 'Ready' : 'Not Ready'}
                </button>
              )}
              
              {canStart && (
                <button
                  onClick={handleStartGame}
                  className="btn-primary flex items-center"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Start Game
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Players List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Players</h3>
              <div className="space-y-3">
                {players.map((player) => (
                  <div key={player.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-medium">
                          {player.profiles?.display_name?.charAt(0) || '?'}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {player.profiles?.display_name || 'Unknown'}
                        </div>
                        <div className="text-sm text-gray-500">
                          Level {player.profiles?.level || 1}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {player.status === 'ready' && (
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      )}
                      {player.status === 'waiting' && (
                        <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                      )}
                      {player.status === 'playing' && (
                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      )}
                      <span className="text-sm text-gray-500 capitalize">
                        {player.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Chat */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 h-96 flex flex-col">
              <div className="flex items-center mb-4">
                <MessageCircle className="w-5 h-5 mr-2 text-gray-600" />
                <h3 className="text-lg font-semibold text-gray-900">Chat</h3>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-2 mb-4">
                {chatMessages.map((message) => (
                  <div key={message.id} className="flex items-start space-x-2">
                    <div className="w-6 h-6 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs font-medium">
                        {message.profiles?.display_name?.charAt(0) || '?'}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-gray-900 text-sm">
                          {message.profiles?.display_name || 'Unknown'}
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(message.created_at).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm mt-1">{message.message}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <form onSubmit={handleSendMessage} className="flex space-x-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 input-field"
                  maxLength={500}
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="btn-primary px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Send
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <div className="mt-2 text-sm text-red-700">{error}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
