'use client'

import { useState, useEffect, useCallback } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { useAuth } from '@/contexts/AuthContext'
import { Clock, Users, Trophy, Brain, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'

interface MemoryPattern {
  id: string
  sequence: number[]
  colors: string[]
  difficulty: 'easy' | 'medium' | 'hard'
  displayTime: number
}

interface MemoryMasterState {
  currentPattern: MemoryPattern | null
  patternIndex: number
  totalPatterns: number
  timeLeft: number
  patternStartTime: number
  players: {
    id: string
    name: string
    score: number
    correctSequences: number
    totalSequences: number
    longestSequence: number
    isReady: boolean
  }[]
  gameStatus: 'waiting' | 'showing' | 'guessing' | 'result' | 'finished'
  userSequence: number[]
  showSequence: boolean
  isCorrect: boolean
  currentStep: number
}

const COLORS = [
  '#ef4444', // red
  '#3b82f6', // blue
  '#10b981', // green
  '#f59e0b', // yellow
  '#8b5cf6', // purple
  '#06b6d4', // cyan
  '#84cc16', // lime
  '#f97316', // orange
]

const DIFFICULTY_SETTINGS = {
  easy: { maxLength: 4, displayTime: 2000, colors: 4 },
  medium: { maxLength: 6, displayTime: 1500, colors: 6 },
  hard: { maxLength: 8, displayTime: 1000, colors: 8 }
}

export default function MemoryMasterGame() {
  const { user, profile } = useAuth()
  const { currentRoom, players, gameState, updateGameState, isPlaying } = useGameStore()
  
  const [gameData, setGameData] = useState<MemoryMasterState | null>(null)
  const [showPattern, setShowPattern] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)

  useEffect(() => {
    if (gameState) {
      setGameData(gameState as MemoryMasterState)
    }
  }, [gameState])

  useEffect(() => {
    if (gameData?.gameStatus === 'showing' && gameData.currentPattern) {
      // Show the pattern sequence
      showPatternSequence()
    }
  }, [gameData?.gameStatus, gameData?.currentPattern])

  const generatePattern = (difficulty: 'easy' | 'medium' | 'hard', length: number): MemoryPattern => {
    const settings = DIFFICULTY_SETTINGS[difficulty]
    const availableColors = COLORS.slice(0, settings.colors)
    
    const sequence: number[] = []
    const colors: string[] = []
    
    for (let i = 0; i < length; i++) {
      const colorIndex = Math.floor(Math.random() * availableColors.length)
      sequence.push(colorIndex)
      colors.push(availableColors[colorIndex])
    }
    
    return {
      id: Math.random().toString(36).substr(2, 9),
      sequence,
      colors,
      difficulty,
      displayTime: settings.displayTime
    }
  }

  const initializeGame = useCallback(() => {
    if (!currentRoom || !players.length) return

    const difficulty = currentRoom.settings?.difficulty || 'medium'
    const initialState: MemoryMasterState = {
      currentPattern: null,
      patternIndex: 0,
      totalPatterns: 10,
      timeLeft: 0,
      patternStartTime: 0,
      players: players.map(p => ({
        id: p.player_id,
        name: p.profiles?.display_name || 'Unknown',
        score: 0,
        correctSequences: 0,
        totalSequences: 0,
        longestSequence: 0,
        isReady: false
      })),
      gameStatus: 'showing',
      userSequence: [],
      showSequence: false,
      isCorrect: false,
      currentStep: 0
    }

    // Generate first pattern
    const firstPattern = generatePattern(difficulty as 'easy' | 'medium' | 'hard', 3)
    initialState.currentPattern = firstPattern
    initialState.timeLeft = firstPattern.displayTime / 1000

    setGameData(initialState)
    updateGameState(initialState)
  }, [currentRoom, players, updateGameState])

  useEffect(() => {
    if (isPlaying && !gameData) {
      initializeGame()
    }
  }, [isPlaying, gameData, initializeGame])

  const showPatternSequence = async () => {
    if (!gameData || !gameData.currentPattern) return

    setShowPattern(true)
    
    // Show each color in sequence
    for (let i = 0; i < gameData.currentPattern.sequence.length; i++) {
      setHighlightedIndex(i)
      await new Promise(resolve => setTimeout(resolve, 600))
      setHighlightedIndex(-1)
      await new Promise(resolve => setTimeout(resolve, 200))
    }
    
    // Hide pattern and start guessing
    setShowPattern(false)
    
    const updatedGameData = {
      ...gameData,
      gameStatus: 'guessing' as const,
      timeLeft: 30,
      patternStartTime: Date.now(),
      userSequence: [],
      currentStep: 0
    }
    
    setGameData(updatedGameData)
    updateGameState(updatedGameData)
  }

  const handleColorClick = (colorIndex: number) => {
    if (!gameData || !gameData.currentPattern || gameData.gameStatus !== 'guessing') return

    const newUserSequence = [...gameData.userSequence, colorIndex]
    
    // Check if this step is correct
    const isStepCorrect = newUserSequence[newUserSequence.length - 1] === gameData.currentPattern.sequence[newUserSequence.length - 1]
    
    if (!isStepCorrect) {
      // Wrong sequence
      const updatedGameData = {
        ...gameData,
        userSequence: newUserSequence,
        gameStatus: 'result' as const,
        isCorrect: false
      }
      
      setGameData(updatedGameData)
      updateGameState(updatedGameData)
      
      toast.error('Wrong sequence!')
      
      // Update player stats
      const playerIndex = updatedGameData.players.findIndex(p => p.id === user?.id)
      if (playerIndex !== -1) {
        updatedGameData.players[playerIndex].totalSequences++
        updatedGameData.players[playerIndex].longestSequence = Math.max(
          updatedGameData.players[playerIndex].longestSequence,
          newUserSequence.length - 1
        )
      }
      
      setTimeout(() => {
        nextPattern()
      }, 2000)
      return
    }
    
    // Check if sequence is complete
    if (newUserSequence.length === gameData.currentPattern.sequence.length) {
      // Correct sequence!
      const timeBonus = Math.floor((30 - (Date.now() - gameData.patternStartTime) / 1000) * 10)
      const baseScore = gameData.currentPattern.sequence.length * 100
      const totalScore = baseScore + timeBonus
      
      const updatedGameData = {
        ...gameData,
        userSequence: newUserSequence,
        gameStatus: 'result' as const,
        isCorrect: true
      }
      
      // Update player stats
      const playerIndex = updatedGameData.players.findIndex(p => p.id === user?.id)
      if (playerIndex !== -1) {
        const player = updatedGameData.players[playerIndex]
        player.totalSequences++
        player.correctSequences++
        player.longestSequence = Math.max(player.longestSequence, newUserSequence.length)
        player.score += totalScore
      }
      
      setGameData(updatedGameData)
      updateGameState(updatedGameData)
      
      toast.success(`Perfect! +${totalScore} points`)
      
      setTimeout(() => {
        nextPattern()
      }, 2000)
      return
    }
    
    // Continue sequence
    const updatedGameData = {
      ...gameData,
      userSequence: newUserSequence,
      currentStep: newUserSequence.length
    }
    
    setGameData(updatedGameData)
    updateGameState(updatedGameData)
  }

  const nextPattern = () => {
    if (!gameData) return

    if (gameData.patternIndex >= gameData.totalPatterns - 1) {
      // Game finished
      const finalData = {
        ...gameData,
        gameStatus: 'finished' as const
      }
      
      setGameData(finalData)
      updateGameState(finalData)
      return
    }

    // Next pattern
    const difficulty = currentRoom?.settings?.difficulty || 'medium'
    const nextLength = Math.min(
      DIFFICULTY_SETTINGS[difficulty as keyof typeof DIFFICULTY_SETTINGS].maxLength,
      3 + gameData.patternIndex
    )
    const nextPattern = generatePattern(difficulty as 'easy' | 'medium' | 'hard', nextLength)
    
    const nextPatternData = {
      ...gameData,
      currentPattern: nextPattern,
      patternIndex: gameData.patternIndex + 1,
      timeLeft: nextPattern.displayTime / 1000,
      gameStatus: 'showing' as const,
      userSequence: [],
      showSequence: false,
      isCorrect: false,
      currentStep: 0
    }
    
    setGameData(nextPatternData)
    updateGameState(nextPatternData)
  }

  if (!gameData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading game...</p>
        </div>
      </div>
    )
  }

  if (gameData.gameStatus === 'finished') {
    const sortedPlayers = [...gameData.players].sort((a, b) => b.score - a.score)
    const winner = sortedPlayers[0]
    const isWinner = winner.id === user?.id

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl w-full">
          <div className="text-center mb-8">
            <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
              isWinner ? 'bg-gradient-to-br from-yellow-400 to-orange-500' : 'bg-gray-200'
            }`}>
              <Brain className={`w-8 h-8 ${isWinner ? 'text-white' : 'text-gray-400'}`} />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              {isWinner ? 'Memory Master!' : 'Game Complete!'}
            </h2>
            <p className="text-gray-600">
              {isWinner ? 'You have an incredible memory!' : `${winner.name} has the best memory!`}
            </p>
          </div>

          <div className="space-y-4 mb-8">
            <h3 className="text-xl font-semibold text-gray-900">Final Scores</h3>
            {sortedPlayers.map((player, index) => (
              <div key={player.id} className={`flex items-center justify-between p-4 rounded-lg ${
                index === 0 ? 'bg-gradient-to-r from-yellow-100 to-orange-100 border-2 border-yellow-300' : 'bg-gray-50'
              }`}>
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                    index === 0 ? 'bg-yellow-500 text-white' : 'bg-gray-300 text-gray-700'
                  }`}>
                    {index + 1}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{player.name}</div>
                    <div className="text-sm text-gray-500">
                      {player.correctSequences}/{player.totalSequences} correct
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-gray-900">{player.score}</div>
                  <div className="text-sm text-gray-500">Longest: {player.longestSequence}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              onClick={() => window.location.href = '/games'}
              className="btn-primary"
            >
              Play Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!gameData.currentPattern) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Generating pattern...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Game Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Memory Master</h1>
              <p className="text-gray-600">Pattern {gameData.patternIndex + 1} of {gameData.totalPatterns}</p>
            </div>
            
            <div className="flex items-center space-x-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary-600">
                  {gameData.gameStatus === 'showing' ? 'Watch!' : 'Remember!'}
                </div>
                <div className="text-sm text-gray-500">
                  {gameData.gameStatus === 'showing' ? 'Memorize the sequence' : 'Repeat the sequence'}
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {gameData.players.find(p => p.id === user?.id)?.score || 0}
                </div>
                <div className="text-sm text-gray-500">Your Score</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Game Area */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-6">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  {gameData.gameStatus === 'showing' ? 'Watch the sequence!' : 'Repeat the sequence!'}
                </h2>
                
                {gameData.gameStatus === 'result' && (
                  <div className={`mb-6 p-4 rounded-lg ${
                    gameData.isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    <div className="flex items-center justify-center space-x-2">
                      {gameData.isCorrect ? (
                        <Eye className="w-6 h-6" />
                      ) : (
                        <EyeOff className="w-6 h-6" />
                      )}
                      <span className="text-lg font-medium">
                        {gameData.isCorrect ? 'Perfect memory!' : 'Try to remember better next time!'}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-4 gap-4 max-w-md mx-auto">
                {gameData.currentPattern.colors.map((color, index) => (
                  <button
                    key={index}
                    onClick={() => handleColorClick(index)}
                    disabled={gameData.gameStatus !== 'guessing'}
                    className={`w-20 h-20 rounded-xl border-4 transition-all duration-200 ${
                      highlightedIndex === index
                        ? 'scale-110 shadow-lg'
                        : gameData.gameStatus === 'guessing'
                        ? 'hover:scale-105 cursor-pointer'
                        : 'cursor-not-allowed opacity-50'
                    }`}
                    style={{
                      backgroundColor: color,
                      borderColor: highlightedIndex === index ? '#ffffff' : color,
                      boxShadow: highlightedIndex === index ? '0 0 20px rgba(0,0,0,0.3)' : 'none'
                    }}
                  />
                ))}
              </div>
              
              {gameData.gameStatus === 'guessing' && (
                <div className="mt-6 text-center">
                  <p className="text-gray-600 mb-2">Your sequence:</p>
                  <div className="flex justify-center space-x-2">
                    {gameData.userSequence.map((colorIndex, index) => (
                      <div
                        key={index}
                        className="w-8 h-8 rounded-full border-2 border-gray-300"
                        style={{ backgroundColor: gameData.currentPattern?.colors[colorIndex] }}
                      />
                    ))}
                    {gameData.userSequence.length < (gameData.currentPattern?.sequence.length || 0) && (
                      <div className="w-8 h-8 rounded-full border-2 border-dashed border-gray-400 bg-gray-100" />
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Player Stats */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Progress</h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {gameData.players.find(p => p.id === user?.id)?.correctSequences || 0}
                  </div>
                  <div className="text-sm text-gray-500">Correct</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    {gameData.players.find(p => p.id === user?.id)?.longestSequence || 0}
                  </div>
                  <div className="text-sm text-gray-500">Longest</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">
                    {gameData.currentPattern.sequence.length}
                  </div>
                  <div className="text-sm text-gray-500">Current Length</div>
                </div>
              </div>
            </div>
          </div>

          {/* Leaderboard */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Live Scores</h3>
              <div className="space-y-3">
                {[...gameData.players]
                  .sort((a, b) => b.score - a.score)
                  .map((player, index) => (
                    <div
                      key={player.id}
                      className={`flex items-center justify-between p-3 rounded-lg ${
                        player.id === user?.id ? 'bg-primary-50 border border-primary-200' : 'bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                          index === 0 ? 'bg-yellow-500 text-white' : 'bg-gray-300 text-gray-700'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{player.name}</div>
                          <div className="text-sm text-gray-500">{player.correctSequences}/{player.totalSequences}</div>
                        </div>
                      </div>
                      <div className="text-lg font-bold text-gray-900">{player.score}</div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
