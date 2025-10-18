'use client'

import { useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useGameStore } from '@/stores/gameStore'
import { useAuth } from '@/contexts/AuthContext'
import GameLobby from '@/components/GameLobby'
import WordBattleGame from '@/games/WordBattle'
import MathRushGame from '@/games/MathRush'
import MemoryMasterGame from '@/games/MemoryMaster'
import { supabase } from '@/lib/supabase'

export default function RoomPage() {
  const params = useParams()
  const roomId = params.id as string
  const { user, loading: authLoading } = useAuth()
  const { 
    currentRoom, 
    isPlaying, 
    joinRoom, 
    loading, 
    error 
  } = useGameStore()

  useEffect(() => {
    if (!authLoading && user && roomId) {
      joinRoom(roomId)
    }
  }, [authLoading, user, roomId, joinRoom])

  // Get game component based on current room's game
  const getGameComponent = () => {
    if (!currentRoom) return null

    switch (currentRoom.game_id) {
      case '550e8400-e29b-41d4-a716-446655440001': // Word Battle
        return <WordBattleGame />
      case '550e8400-e29b-41d4-a716-446655440002': // Math Rush
        return <MathRushGame />
      case '550e8400-e29b-41d4-a716-446655440003': // Memory Master
        return <MemoryMasterGame />
      default:
        return <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Unknown Game</h2>
            <p className="text-gray-600">This game type is not supported yet.</p>
          </div>
        </div>
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading room...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.href = '/games'}
            className="btn-primary"
          >
            Back to Games
          </button>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Sign In Required</h2>
          <p className="text-gray-600 mb-4">Please sign in to join this room.</p>
          <button
            onClick={() => window.location.href = '/auth/signin'}
            className="btn-primary"
          >
            Sign In
          </button>
        </div>
      </div>
    )
  }

  if (!currentRoom) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Room Not Found</h2>
          <p className="text-gray-600 mb-4">This room doesn't exist or you don't have access to it.</p>
          <button
            onClick={() => window.location.href = '/games'}
            className="btn-primary"
          >
            Back to Games
          </button>
        </div>
      </div>
    )
  }

  // Show game if playing, otherwise show lobby
  if (isPlaying) {
    return getGameComponent()
  }

  return <GameLobby />
}
