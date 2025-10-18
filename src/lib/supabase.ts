import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
})

// Database types
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string
          display_name: string
          avatar_url: string | null
          bio: string | null
          level: number
          experience_points: number
          total_games_played: number
          total_games_won: number
          created_at: string
          updated_at: string
          last_seen: string
          is_online: boolean
          preferences: any
          settings: any
        }
        Insert: {
          id: string
          username: string
          display_name: string
          avatar_url?: string | null
          bio?: string | null
          level?: number
          experience_points?: number
          total_games_played?: number
          total_games_won?: number
          created_at?: string
          updated_at?: string
          last_seen?: string
          is_online?: boolean
          preferences?: any
          settings?: any
        }
        Update: {
          id?: string
          username?: string
          display_name?: string
          avatar_url?: string | null
          bio?: string | null
          level?: number
          experience_points?: number
          total_games_played?: number
          total_games_won?: number
          created_at?: string
          updated_at?: string
          last_seen?: string
          is_online?: boolean
          preferences?: any
          settings?: any
        }
      }
      games: {
        Row: {
          id: string
          name: string
          description: string | null
          min_players: number
          max_players: number
          estimated_duration_minutes: number
          is_active: boolean
          game_config: any
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          min_players?: number
          max_players?: number
          estimated_duration_minutes?: number
          is_active?: boolean
          game_config?: any
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          min_players?: number
          max_players?: number
          estimated_duration_minutes?: number
          is_active?: boolean
          game_config?: any
          created_at?: string
          updated_at?: string
        }
      }
      rooms: {
        Row: {
          id: string
          name: string
          game_id: string
          host_id: string
          status: 'waiting' | 'playing' | 'finished' | 'cancelled'
          max_players: number
          current_players: number
          settings: any
          created_at: string
          updated_at: string
          started_at: string | null
          finished_at: string | null
        }
        Insert: {
          id?: string
          name: string
          game_id: string
          host_id: string
          status?: 'waiting' | 'playing' | 'finished' | 'cancelled'
          max_players?: number
          current_players?: number
          settings?: any
          created_at?: string
          updated_at?: string
          started_at?: string | null
          finished_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          game_id?: string
          host_id?: string
          status?: 'waiting' | 'playing' | 'finished' | 'cancelled'
          max_players?: number
          current_players?: number
          settings?: any
          created_at?: string
          updated_at?: string
          started_at?: string | null
          finished_at?: string | null
        }
      }
      room_players: {
        Row: {
          id: string
          room_id: string
          player_id: string
          status: 'waiting' | 'ready' | 'playing' | 'finished' | 'disconnected'
          joined_at: string
          left_at: string | null
          position: number | null
          score: number
          game_data: any
        }
        Insert: {
          id?: string
          room_id: string
          player_id: string
          status?: 'waiting' | 'ready' | 'playing' | 'finished' | 'disconnected'
          joined_at?: string
          left_at?: string | null
          position?: number | null
          score?: number
          game_data?: any
        }
        Update: {
          id?: string
          room_id?: string
          player_id?: string
          status?: 'waiting' | 'ready' | 'playing' | 'finished' | 'disconnected'
          joined_at?: string
          left_at?: string | null
          position?: number | null
          score?: number
          game_data?: any
        }
      }
      game_sessions: {
        Row: {
          id: string
          room_id: string
          game_id: string
          status: 'waiting' | 'playing' | 'finished' | 'cancelled'
          game_state: any
          started_at: string
          finished_at: string | null
          duration_seconds: number | null
          winner_id: string | null
          results: any
        }
        Insert: {
          id?: string
          room_id: string
          game_id: string
          status?: 'waiting' | 'playing' | 'finished' | 'cancelled'
          game_state?: any
          started_at?: string
          finished_at?: string | null
          duration_seconds?: number | null
          winner_id?: string | null
          results?: any
        }
        Update: {
          id?: string
          room_id?: string
          game_id?: string
          status?: 'waiting' | 'playing' | 'finished' | 'cancelled'
          game_state?: any
          started_at?: string
          finished_at?: string | null
          duration_seconds?: number | null
          winner_id?: string | null
          results?: any
        }
      }
      player_stats: {
        Row: {
          id: string
          player_id: string
          game_id: string
          games_played: number
          games_won: number
          total_score: number
          best_score: number
          average_score: number
          total_play_time_seconds: number
          longest_streak: number
          current_streak: number
          last_played: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          player_id: string
          game_id: string
          games_played?: number
          games_won?: number
          total_score?: number
          best_score?: number
          average_score?: number
          total_play_time_seconds?: number
          longest_streak?: number
          current_streak?: number
          last_played?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          player_id?: string
          game_id?: string
          games_played?: number
          games_won?: number
          total_score?: number
          best_score?: number
          average_score?: number
          total_play_time_seconds?: number
          longest_streak?: number
          current_streak?: number
          last_played?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      achievements: {
        Row: {
          id: string
          name: string
          description: string
          icon: string | null
          type: 'score' | 'streak' | 'time' | 'social' | 'special'
          game_id: string | null
          requirements: any
          points: number
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description: string
          icon?: string | null
          type: 'score' | 'streak' | 'time' | 'social' | 'special'
          game_id?: string | null
          requirements: any
          points?: number
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          icon?: string | null
          type?: 'score' | 'streak' | 'time' | 'social' | 'special'
          game_id?: string | null
          requirements?: any
          points?: number
          is_active?: boolean
          created_at?: string
        }
      }
      player_achievements: {
        Row: {
          id: string
          player_id: string
          achievement_id: string
          unlocked_at: string
          game_session_id: string | null
        }
        Insert: {
          id?: string
          player_id: string
          achievement_id: string
          unlocked_at?: string
          game_session_id?: string | null
        }
        Update: {
          id?: string
          player_id?: string
          achievement_id?: string
          unlocked_at?: string
          game_session_id?: string | null
        }
      }
      leaderboards: {
        Row: {
          id: string
          game_id: string
          period: string
          player_id: string
          score: number
          rank: number | null
          period_start: string | null
          period_end: string | null
          created_at: string
        }
        Insert: {
          id?: string
          game_id: string
          period?: string
          player_id: string
          score: number
          rank?: number | null
          period_start?: string | null
          period_end?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          game_id?: string
          period?: string
          player_id?: string
          score?: number
          rank?: number | null
          period_start?: string | null
          period_end?: string | null
          created_at?: string
        }
      }
      chat_messages: {
        Row: {
          id: string
          room_id: string
          player_id: string
          message: string
          message_type: string
          created_at: string
          is_deleted: boolean
          deleted_at: string | null
        }
        Insert: {
          id?: string
          room_id: string
          player_id: string
          message: string
          message_type?: string
          created_at?: string
          is_deleted?: boolean
          deleted_at?: string | null
        }
        Update: {
          id?: string
          room_id?: string
          player_id?: string
          message?: string
          message_type?: string
          created_at?: string
          is_deleted?: boolean
          deleted_at?: string | null
        }
      }
      friends: {
        Row: {
          id: string
          player_id: string
          friend_id: string
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          player_id: string
          friend_id: string
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          player_id?: string
          friend_id?: string
          status?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}