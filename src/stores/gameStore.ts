import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import { Database } from '@/lib/supabase'

type Room = Database['public']['Tables']['rooms']['Row']
type RoomPlayer = Database['public']['Tables']['room_players']['Row'] & {
  profiles: {
    id: string
    username: string
    display_name: string
    avatar_url: string | null
    level: number
  } | null
}
type GameSession = Database['public']['Tables']['game_sessions']['Row']
type Game = Database['public']['Tables']['games']['Row']

export interface GameState {
  // Room state
  currentRoom: Room | null
  players: RoomPlayer[]
  gameSession: GameSession | null
  
  // Game state
  gameState: any
  isHost: boolean
  isPlaying: boolean
  isReady: boolean
  
  // UI state
  loading: boolean
  error: string | null
  
  // Actions
  joinRoom: (roomId: string) => Promise<void>
  leaveRoom: () => Promise<void>
  createRoom: (gameId: string, roomName: string, settings?: any) => Promise<void>
  startGame: () => Promise<void>
  endGame: () => Promise<void>
  updateGameState: (state: any) => Promise<void>
  setReady: (ready: boolean) => Promise<void>
  sendMessage: (message: string) => Promise<void>
  subscribeToRoomUpdates: (roomId: string) => void
  refreshPlayers: () => Promise<void>
  setError: (error: string | null) => void
  setLoading: (loading: boolean) => void
}

export const useGameStore = create<GameState>((set, get) => ({
  // Initial state
  currentRoom: null,
  players: [],
  gameSession: null,
  gameState: null,
  isHost: false,
  isPlaying: false,
  isReady: false,
  loading: false,
  error: null,

  // Actions
  joinRoom: async (roomId: string) => {
    set({ loading: true, error: null })
    
    try {
      // Get room details
      const { data: room, error: roomError } = await supabase
        .from('rooms')
        .select('*')
        .eq('id', roomId)
        .single()

      if (roomError) throw roomError

      // Get players in room
      const { data: players, error: playersError } = await supabase
        .from('room_players')
        .select(`
          *,
          profiles!inner (
            id,
            username,
            display_name,
            avatar_url,
            level
          )
        `)
        .eq('room_id', roomId)

      if (playersError) throw playersError

      // Join room as player
      const { data: session } = await supabase.auth.getSession()
      if (!session.session?.user) throw new Error('Not authenticated')

      const { error: joinError } = await supabase
        .from('room_players')
        .insert({
          room_id: roomId,
          player_id: session.session.user.id,
          status: 'waiting'
        })

      if (joinError && joinError.code !== '23505') throw joinError // Ignore duplicate key error

      // Update room player count
      await supabase
        .from('rooms')
        .update({ current_players: players.length + 1 })
        .eq('id', roomId)

      set({
        currentRoom: room,
        players: players || [],
        isHost: room.host_id === session.session.user.id,
        loading: false
      })

      // Subscribe to room updates
      get().subscribeToRoomUpdates(roomId)
      
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to join room', loading: false })
    }
  },

  leaveRoom: async () => {
    const { currentRoom } = get()
    if (!currentRoom) return

    try {
      const { data: session } = await supabase.auth.getSession()
      if (!session.session?.user) return

      // Remove player from room
      await supabase
        .from('room_players')
        .delete()
        .eq('room_id', currentRoom.id)
        .eq('player_id', session.session.user.id)

      // Update room player count
      const { data: players } = await supabase
        .from('room_players')
        .select('id')
        .eq('room_id', currentRoom.id)

      await supabase
        .from('rooms')
        .update({ current_players: players?.length || 0 })
        .eq('id', currentRoom.id)

      set({
        currentRoom: null,
        players: [],
        gameSession: null,
        gameState: null,
        isHost: false,
        isPlaying: false,
        isReady: false
      })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to leave room' })
    }
  },

  createRoom: async (gameId: string, roomName: string, settings = {}) => {
    set({ loading: true, error: null })
    
    try {
      const { data: session } = await supabase.auth.getSession()
      if (!session.session?.user) throw new Error('Not authenticated')

      // Create room
      const { data: room, error: roomError } = await supabase
        .from('rooms')
        .insert({
          name: roomName,
          game_id: gameId,
          host_id: session.session.user.id,
          settings
        })
        .select()
        .single()

      if (roomError) throw roomError

      // Join room as host
      await supabase
        .from('room_players')
        .insert({
          room_id: room.id,
          player_id: session.session.user.id,
          status: 'ready'
        })

      set({
        currentRoom: room,
        players: [],
        isHost: true,
        isReady: true,
        loading: false
      })

      // Subscribe to room updates
      get().subscribeToRoomUpdates(room.id)
      
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to create room', loading: false })
    }
  },

  startGame: async () => {
    const { currentRoom } = get()
    if (!currentRoom || !get().isHost) return

    try {
      // Create game session
      const { data: gameSession, error: sessionError } = await supabase
        .from('game_sessions')
        .insert({
          room_id: currentRoom.id,
          game_id: currentRoom.game_id,
          status: 'playing',
          game_state: {}
        })
        .select()
        .single()

      if (sessionError) throw sessionError

      // Update room status
      await supabase
        .from('rooms')
        .update({ 
          status: 'playing',
          started_at: new Date().toISOString()
        })
        .eq('id', currentRoom.id)

      // Update all players to playing status
      await supabase
        .from('room_players')
        .update({ status: 'playing' })
        .eq('room_id', currentRoom.id)

      set({
        gameSession,
        isPlaying: true,
        gameState: {}
      })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to start game' })
    }
  },

  endGame: async () => {
    const { currentRoom, gameSession } = get()
    if (!currentRoom || !gameSession) return

    try {
      // Update game session
      await supabase
        .from('game_sessions')
        .update({
          status: 'finished',
          finished_at: new Date().toISOString(),
          duration_seconds: Math.floor((Date.now() - new Date(gameSession.started_at).getTime()) / 1000)
        })
        .eq('id', gameSession.id)

      // Update room status
      await supabase
        .from('rooms')
        .update({ 
          status: 'finished',
          finished_at: new Date().toISOString()
        })
        .eq('id', currentRoom.id)

      // Update all players to finished status
      await supabase
        .from('room_players')
        .update({ status: 'finished' })
        .eq('room_id', currentRoom.id)

      set({
        isPlaying: false,
        gameState: null
      })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to end game' })
    }
  },

  updateGameState: async (state: any) => {
    const { gameSession } = get()
    if (!gameSession) return

    try {
      await supabase
        .from('game_sessions')
        .update({ game_state: state })
        .eq('id', gameSession.id)

      set({ gameState: state })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update game state' })
    }
  },

  setReady: async (ready: boolean) => {
    const { currentRoom } = get()
    if (!currentRoom) return

    try {
      const { data: session } = await supabase.auth.getSession()
      if (!session.session?.user) return

      await supabase
        .from('room_players')
        .update({ status: ready ? 'ready' : 'waiting' })
        .eq('room_id', currentRoom.id)
        .eq('player_id', session.session.user.id)

      set({ isReady: ready })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to update ready status' })
    }
  },

  sendMessage: async (message: string) => {
    const { currentRoom } = get()
    if (!currentRoom) return

    try {
      const { data: session } = await supabase.auth.getSession()
      if (!session.session?.user) return

      await supabase
        .from('chat_messages')
        .insert({
          room_id: currentRoom.id,
          player_id: session.session.user.id,
          message,
          message_type: 'text'
        })
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to send message' })
    }
  },

  subscribeToRoomUpdates: (roomId: string) => {
    // Subscribe to room changes
    supabase
      .channel(`room:${roomId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'room_players',
        filter: `room_id=eq.${roomId}`
      }, (payload) => {
        // Refresh players list
        get().refreshPlayers()
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'rooms',
        filter: `id=eq.${roomId}`
      }, (payload) => {
        // Update room state
        set({ currentRoom: payload.new as Room })
      })
      .subscribe()
  },

  refreshPlayers: async () => {
    const { currentRoom } = get()
    if (!currentRoom) return

    try {
      const { data: players } = await supabase
        .from('room_players')
        .select(`
          *,
          profiles!inner (
            id,
            username,
            display_name,
            avatar_url,
            level
          )
        `)
        .eq('room_id', currentRoom.id)

      set({ players: players || [] })
    } catch (error) {
      console.error('Failed to refresh players:', error)
    }
  },

  setError: (error: string | null) => set({ error }),
  setLoading: (loading: boolean) => set({ loading })
}))
