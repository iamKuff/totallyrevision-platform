'use client'

import { useState, useEffect, useCallback } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { useAuth } from '@/contexts/AuthContext'
import { Clock, Users, Trophy, CheckCircle, XCircle, Zap } from 'lucide-react'
import toast from 'react-hot-toast'

interface MathProblem {
  id: string
  question: string
  answer: number
  options: number[]
  difficulty: 'easy' | 'medium' | 'hard'
  timeLimit: number
}

interface MathRushState {
  currentProblem: MathProblem | null
  problemIndex: number
  totalProblems: number
  timeLeft: number
  problemStartTime: number
  players: {
    id: string
    name: string
    score: number
    correctAnswers: number
    totalAnswers: number
    streak: number
    bestStreak: number
    isReady: boolean
  }[]
  gameStatus: 'waiting' | 'playing' | 'problem-transition' | 'finished'
  userAnswer: number | null
  showResult: boolean
  isCorrect: boolean
}

const OPERATIONS = ['+', '-', '*'] as const
const DIFFICULTY_SETTINGS = {
  easy: { range: [1, 10], timeLimit: 15 },
  medium: { range: [1, 50], timeLimit: 12 },
  hard: { range: [1, 100], timeLimit: 10 }
}

export default function MathRushGame() {
  const { user, profile } = useAuth()
  const { currentRoom, players, gameState, updateGameState, isPlaying } = useGameStore()
  
  const [gameData, setGameData] = useState<MathRushState | null>(null)
  const [userInput, setUserInput] = useState('')
  const [showTransition, setShowTransition] = useState(false)

  useEffect(() => {
    if (gameState) {
      setGameData(gameState as MathRushState)
    }
  }, [gameState])

  useEffect(() => {
    if (gameData?.gameStatus === 'playing' && gameData.currentProblem) {
      const timer = setInterval(() => {
        setGameData(prev => {
          if (!prev || !prev.currentProblem) return null
          const timeLeft = Math.max(0, prev.currentProblem.timeLimit - (Date.now() - prev.problemStartTime) / 1000)
          
          if (timeLeft <= 0) {
            // Time's up
            handleTimeUp()
            return { ...prev, timeLeft: 0, gameStatus: 'problem-transition' }
          }
          
          return { ...prev, timeLeft }
        })
      }, 100)

      return () => clearInterval(timer)
    }
  }, [gameData?.gameStatus, gameData?.currentProblem])

  const generateProblem = (difficulty: 'easy' | 'medium' | 'hard'): MathProblem => {
    const settings = DIFFICULTY_SETTINGS[difficulty]
    const operation = OPERATIONS[Math.floor(Math.random() * OPERATIONS.length)]
    
    let num1: number, num2: number, answer: number
    
    switch (operation) {
      case '+':
        num1 = Math.floor(Math.random() * (settings.range[1] - settings.range[0] + 1)) + settings.range[0]
        num2 = Math.floor(Math.random() * (settings.range[1] - settings.range[0] + 1)) + settings.range[0]
        answer = num1 + num2
        break
      case '-':
        num1 = Math.floor(Math.random() * (settings.range[1] - settings.range[0] + 1)) + settings.range[0]
        num2 = Math.floor(Math.random() * (settings.range[1] - settings.range[0] + 1)) + settings.range[0]
        // Ensure positive result
        if (num1 < num2) [num1, num2] = [num2, num1]
        answer = num1 - num2
        break
      case '*':
        num1 = Math.floor(Math.random() * Math.min(12, settings.range[1] - settings.range[0] + 1)) + settings.range[0]
        num2 = Math.floor(Math.random() * Math.min(12, settings.range[1] - settings.range[0] + 1)) + settings.range[0]
        answer = num1 * num2
        break
    }
    
    const question = `${num1} ${operation} ${num2} = ?`
    
    // Generate wrong options
    const options = [answer]
    while (options.length < 4) {
      const wrongAnswer = answer + Math.floor(Math.random() * 20) - 10
      if (wrongAnswer !== answer && wrongAnswer >= 0 && !options.includes(wrongAnswer)) {
        options.push(wrongAnswer)
      }
    }
    
    // Shuffle options
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[options[i], options[j]] = [options[j], options[i]]
    }
    
    return {
      id: Math.random().toString(36).substr(2, 9),
      question,
      answer,
      options,
      difficulty,
      timeLimit: settings.timeLimit
    }
  }

  const initializeGame = useCallback(() => {
    if (!currentRoom || !players.length) return

    const difficulty = currentRoom.settings?.difficulty || 'medium'
    const initialState: MathRushState = {
      currentProblem: null,
      problemIndex: 0,
      totalProblems: 20,
      timeLeft: 0,
      problemStartTime: 0,
      players: players.map(p => ({
        id: p.player_id,
        name: p.profiles?.display_name || 'Unknown',
        score: 0,
        correctAnswers: 0,
        totalAnswers: 0,
        streak: 0,
        bestStreak: 0,
        isReady: false
      })),
      gameStatus: 'playing',
      userAnswer: null,
      showResult: false,
      isCorrect: false
    }

    // Generate first problem
    const firstProblem = generateProblem(difficulty as 'easy' | 'medium' | 'hard')
    initialState.currentProblem = firstProblem
    initialState.timeLeft = firstProblem.timeLimit
    initialState.problemStartTime = Date.now()

    setGameData(initialState)
    updateGameState(initialState)
  }, [currentRoom, players, updateGameState])

  useEffect(() => {
    if (isPlaying && !gameData) {
      initializeGame()
    }
  }, [isPlaying, gameData, initializeGame])

  const handleAnswerSelect = (answer: number) => {
    if (!gameData || !gameData.currentProblem || gameData.userAnswer !== null) return

    const isCorrect = answer === gameData.currentProblem.answer
    const timeBonus = Math.floor(gameData.timeLeft * 10)
    const baseScore = isCorrect ? 100 : 0
    const totalScore = baseScore + timeBonus

    // Update player stats
    const playerIndex = gameData.players.findIndex(p => p.id === user?.id)
    if (playerIndex !== -1) {
      const player = gameData.players[playerIndex]
      player.totalAnswers++
      if (isCorrect) {
        player.correctAnswers++
        player.streak++
        player.bestStreak = Math.max(player.bestStreak, player.streak)
        player.score += totalScore
      } else {
        player.streak = 0
      }
    }

    const updatedGameData = {
      ...gameData,
      userAnswer: answer,
      showResult: true,
      isCorrect
    }

    setGameData(updatedGameData)
    updateGameState(updatedGameData)

    if (isCorrect) {
      toast.success(`Correct! +${totalScore} points`)
    } else {
      toast.error(`Wrong! The answer was ${gameData.currentProblem.answer}`)
    }

    // Show result for 2 seconds before next problem
    setTimeout(() => {
      nextProblem()
    }, 2000)
  }

  const nextProblem = () => {
    if (!gameData) return

    if (gameData.problemIndex >= gameData.totalProblems - 1) {
      // Game finished
      const finalData = {
        ...gameData,
        gameStatus: 'finished' as const,
        showResult: false
      }
      
      setGameData(finalData)
      updateGameState(finalData)
      return
    }

    // Next problem
    const difficulty = currentRoom?.settings?.difficulty || 'medium'
    const nextProblem = generateProblem(difficulty as 'easy' | 'medium' | 'hard')
    
    const nextProblemData = {
      ...gameData,
      currentProblem: nextProblem,
      problemIndex: gameData.problemIndex + 1,
      timeLeft: nextProblem.timeLimit,
      problemStartTime: Date.now(),
      userAnswer: null,
      showResult: false,
      isCorrect: false
    }
    
    setGameData(nextProblemData)
    updateGameState(nextProblemData)
  }

  const handleTimeUp = () => {
    if (!gameData || !gameData.currentProblem) return

    // Update player stats for time up
    const playerIndex = gameData.players.findIndex(p => p.id === user?.id)
    if (playerIndex !== -1) {
      const player = gameData.players[playerIndex]
      player.totalAnswers++
      player.streak = 0
    }

    const updatedGameData = {
      ...gameData,
      userAnswer: -1, // Special value for time up
      showResult: true,
      isCorrect: false
    }

    setGameData(updatedGameData)
    updateGameState(updatedGameData)

    toast.error('Time\'s up!')

    // Show result for 2 seconds before next problem
    setTimeout(() => {
      nextProblem()
    }, 2000)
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
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl w-full">
          <div className="text-center mb-8">
            <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
              isWinner ? 'bg-gradient-to-br from-yellow-400 to-orange-500' : 'bg-gray-200'
            }`}>
              <Trophy className={`w-8 h-8 ${isWinner ? 'text-white' : 'text-gray-400'}`} />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              {isWinner ? 'Math Master!' : 'Game Complete!'}
            </h2>
            <p className="text-gray-600">
              {isWinner ? 'You dominated the math challenge!' : `${winner.name} won the math challenge!`}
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
                      {player.correctAnswers}/{player.totalAnswers} correct ({Math.round(player.correctAnswers / player.totalAnswers * 100)}%)
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-gray-900">{player.score}</div>
                  <div className="text-sm text-gray-500">Best streak: {player.bestStreak}</div>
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

  if (!gameData.currentProblem) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Generating problem...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Game Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Math Rush</h1>
              <p className="text-gray-600">Problem {gameData.problemIndex + 1} of {gameData.totalProblems}</p>
            </div>
            
            <div className="flex items-center space-x-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary-600">{gameData.timeLeft.toFixed(1)}s</div>
                <div className="text-sm text-gray-500">Time Left</div>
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
                <h2 className="text-4xl font-bold text-gray-900 mb-6">
                  {gameData.currentProblem.question}
                </h2>
                
                {gameData.showResult && (
                  <div className={`mb-6 p-4 rounded-lg ${
                    gameData.isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    <div className="flex items-center justify-center space-x-2">
                      {gameData.isCorrect ? (
                        <CheckCircle className="w-6 h-6" />
                      ) : (
                        <XCircle className="w-6 h-6" />
                      )}
                      <span className="text-lg font-medium">
                        {gameData.isCorrect ? 'Correct!' : `Wrong! Answer: ${gameData.currentProblem.answer}`}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                {gameData.currentProblem.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(option)}
                    disabled={gameData.userAnswer !== null}
                    className={`p-6 text-2xl font-bold rounded-xl border-2 transition-all duration-200 ${
                      gameData.userAnswer === option
                        ? gameData.isCorrect
                          ? 'bg-green-500 text-white border-green-500'
                          : 'bg-red-500 text-white border-red-500'
                        : gameData.userAnswer !== null
                        ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                        : 'bg-white text-gray-900 border-gray-300 hover:border-primary-500 hover:bg-primary-50'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {/* Player Stats */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Progress</h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {gameData.players.find(p => p.id === user?.id)?.correctAnswers || 0}
                  </div>
                  <div className="text-sm text-gray-500">Correct</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    {gameData.players.find(p => p.id === user?.id)?.streak || 0}
                  </div>
                  <div className="text-sm text-gray-500">Current Streak</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">
                    {gameData.players.find(p => p.id === user?.id)?.bestStreak || 0}
                  </div>
                  <div className="text-sm text-gray-500">Best Streak</div>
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
                          <div className="text-sm text-gray-500">{player.correctAnswers}/{player.totalAnswers}</div>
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
