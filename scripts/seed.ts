import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function seedDatabase() {
  console.log('🌱 Starting database seeding...')

  try {
    // Seed games
    console.log('📝 Seeding games...')
    const { error: gamesError } = await supabase
      .from('games')
      .upsert([
        {
          id: '550e8400-e29b-41d4-a716-446655440001',
          name: 'Word Battle',
          description: 'Fast-paced word guessing game where players compete to find words from scrambled letters',
          min_players: 2,
          max_players: 6,
          estimated_duration_minutes: 5,
          game_config: {
            rounds: 5,
            timePerRound: 30,
            wordLength: [4, 8]
          }
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440002',
          name: 'Math Rush',
          description: 'Quick math challenges where speed and accuracy determine the winner',
          min_players: 2,
          max_players: 8,
          estimated_duration_minutes: 3,
          game_config: {
            difficulty: 'medium',
            operations: ['addition', 'subtraction', 'multiplication'],
            timeLimit: 20
          }
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440003',
          name: 'Memory Master',
          description: 'Test your memory with increasingly complex patterns and sequences',
          min_players: 2,
          max_players: 4,
          estimated_duration_minutes: 4,
          game_config: {
            maxSequenceLength: 10,
            patternTypes: ['colors', 'numbers', 'shapes'],
            difficultyIncrease: true
          }
        }
      ])

    if (gamesError) throw gamesError
    console.log('✅ Games seeded successfully')

    // Seed achievements
    console.log('🏆 Seeding achievements...')
    const { error: achievementsError } = await supabase
      .from('achievements')
      .upsert([
        // Word Battle achievements
        {
          name: 'First Word',
          description: 'Play your first game of Word Battle',
          icon: '🎯',
          type: 'special',
          game_id: '550e8400-e29b-41d4-a716-446655440001',
          requirements: { gamesPlayed: 1 },
          points: 10
        },
        {
          name: 'Word Master',
          description: 'Score 100+ points in a single Word Battle game',
          icon: '🏆',
          type: 'score',
          game_id: '550e8400-e29b-41d4-a716-446655440001',
          requirements: { singleGameScore: 100 },
          points: 25
        },
        {
          name: 'Speed Demon',
          description: 'Win 5 games in a row',
          icon: '⚡',
          type: 'streak',
          game_id: '550e8400-e29b-41d4-a716-446655440001',
          requirements: { winStreak: 5 },
          points: 50
        },
        {
          name: 'Vocabulary King',
          description: 'Play 50 games of Word Battle',
          icon: '👑',
          type: 'special',
          game_id: '550e8400-e29b-41d4-a716-446655440001',
          requirements: { gamesPlayed: 50 },
          points: 100
        },
        
        // Math Rush achievements
        {
          name: 'Number Cruncher',
          description: 'Play your first game of Math Rush',
          icon: '🔢',
          type: 'special',
          game_id: '550e8400-e29b-41d4-a716-446655440002',
          requirements: { gamesPlayed: 1 },
          points: 10
        },
        {
          name: 'Lightning Fast',
          description: 'Complete 10 problems in under 30 seconds',
          icon: '⚡',
          type: 'time',
          game_id: '550e8400-e29b-41d4-a716-446655440002',
          requirements: { problemsInTime: 10, timeLimit: 30 },
          points: 30
        },
        {
          name: 'Perfect Score',
          description: 'Get 100% accuracy in a Math Rush game',
          icon: '💯',
          type: 'score',
          game_id: '550e8400-e29b-41d4-a716-446655440002',
          requirements: { accuracy: 100 },
          points: 40
        },
        {
          name: 'Math Wizard',
          description: 'Play 30 games of Math Rush',
          icon: '🧙',
          type: 'special',
          game_id: '550e8400-e29b-41d4-a716-446655440002',
          requirements: { gamesPlayed: 30 },
          points: 75
        },
        
        // Memory Master achievements
        {
          name: 'Memory Lane',
          description: 'Play your first game of Memory Master',
          icon: '🧠',
          type: 'special',
          game_id: '550e8400-e29b-41d4-a716-446655440003',
          requirements: { gamesPlayed: 1 },
          points: 10
        },
        {
          name: 'Pattern Pro',
          description: 'Complete a sequence of length 8 or more',
          icon: '🎨',
          type: 'score',
          game_id: '550e8400-e29b-41d4-a716-446655440003',
          requirements: { maxSequenceLength: 8 },
          points: 35
        },
        {
          name: 'Focus Master',
          description: 'Win 3 games in a row',
          icon: '🎯',
          type: 'streak',
          game_id: '550e8400-e29b-41d4-a716-446655440003',
          requirements: { winStreak: 3 },
          points: 45
        },
        {
          name: 'Memory Legend',
          description: 'Play 25 games of Memory Master',
          icon: '🏅',
          type: 'special',
          game_id: '550e8400-e29b-41d4-a716-446655440003',
          requirements: { gamesPlayed: 25 },
          points: 60
        },
        
        // Social achievements
        {
          name: 'Social Butterfly',
          description: 'Add 5 friends',
          icon: '🦋',
          type: 'social',
          game_id: null,
          requirements: { friendsCount: 5 },
          points: 20
        },
        {
          name: 'Team Player',
          description: 'Play 10 multiplayer games',
          icon: '🤝',
          type: 'social',
          game_id: null,
          requirements: { multiplayerGames: 10 },
          points: 30
        },
        {
          name: 'Chatty Cathy',
          description: 'Send 100 messages',
          icon: '💬',
          type: 'social',
          game_id: null,
          requirements: { messagesSent: 100 },
          points: 15
        },
        
        // Special achievements
        {
          name: 'Early Bird',
          description: 'Play your first game within 24 hours of registration',
          icon: '🐦',
          type: 'special',
          game_id: null,
          requirements: { firstGameWithinHours: 24 },
          points: 25
        },
        {
          name: 'Night Owl',
          description: 'Play a game between midnight and 6 AM',
          icon: '🦉',
          type: 'special',
          game_id: null,
          requirements: { nightGame: true },
          points: 20
        },
        {
          name: 'Century Club',
          description: 'Play 100 total games',
          icon: '💯',
          type: 'special',
          game_id: null,
          requirements: { totalGames: 100 },
          points: 150
        },
        {
          name: 'Unstoppable',
          description: 'Win 10 games in a row across any game',
          icon: '🚀',
          type: 'streak',
          game_id: null,
          requirements: { totalWinStreak: 10 },
          points: 100
        }
      ])

    if (achievementsError) throw achievementsError
    console.log('✅ Achievements seeded successfully')

    console.log('🎉 Database seeding completed successfully!')
    
  } catch (error) {
    console.error('❌ Error seeding database:', error)
    process.exit(1)
  }
}

seedDatabase()
