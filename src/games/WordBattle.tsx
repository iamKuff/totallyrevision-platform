'use client'

import { useState, useEffect, useCallback } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { useAuth } from '@/contexts/AuthContext'
import { Clock, Users, Trophy, CheckCircle, XCircle } from 'lucide-react'
import toast from 'react-hot-toast'

interface WordBattleState {
  currentRound: number
  totalRounds: number
  currentWord: string
  scrambledWord: string
  timeLeft: number
  roundStartTime: number
  roundDuration: number
  players: {
    id: string
    name: string
    score: number
    wordsFound: string[]
    isReady: boolean
  }[]
  gameStatus: 'waiting' | 'playing' | 'round-transition' | 'finished'
  foundWords: Set<string>
  validWords: string[]
}

const WORD_LISTS = {
  easy: ['CAT', 'DOG', 'SUN', 'MOON', 'STAR', 'TREE', 'BIRD', 'FISH', 'BOOK', 'CAKE'],
  medium: ['HOUSE', 'RIVER', 'OCEAN', 'MOUNTAIN', 'FOREST', 'CASTLE', 'GARDEN', 'BRIDGE', 'TEMPLE', 'PALACE'],
  hard: ['ELEPHANT', 'BUTTERFLY', 'ADVENTURE', 'MYSTERY', 'TREASURE', 'JOURNEY', 'DISCOVERY', 'CHALLENGE', 'VICTORY', 'CELEBRATION']
}

export default function WordBattleGame() {
  const { user, profile } = useAuth()
  const { currentRoom, players, gameState, updateGameState, isPlaying } = useGameStore()
  
  const [gameData, setGameData] = useState<WordBattleState | null>(null)
  const [userInput, setUserInput] = useState('')
  const [foundWords, setFoundWords] = useState<string[]>([])
  const [showResults, setShowResults] = useState(false)

  useEffect(() => {
    if (gameState) {
      setGameData(gameState as WordBattleState)
    }
  }, [gameState])

  useEffect(() => {
    if (gameData?.gameStatus === 'playing') {
      const timer = setInterval(() => {
        setGameData(prev => {
          if (!prev) return null
          const timeLeft = Math.max(0, prev.roundDuration - (Date.now() - prev.roundStartTime) / 1000)
          
          if (timeLeft <= 0) {
            // Round ended
            handleRoundEnd()
            return { ...prev, timeLeft: 0, gameStatus: 'round-transition' }
          }
          
          return { ...prev, timeLeft }
        })
      }, 100)

      return () => clearInterval(timer)
    }
  }, [gameData?.gameStatus])

  const scrambleWord = (word: string): string => {
    const letters = word.split('')
    for (let i = letters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[letters[i], letters[j]] = [letters[j], letters[i]]
    }
    return letters.join('')
  }

  const generateValidWords = (word: string): string[] => {
    const validWords = new Set<string>()
    
    // Add the original word
    validWords.add(word.toLowerCase())
    
    // Generate shorter words from the letters
    const letters = word.toLowerCase().split('')
    const generateWords = (current: string, remaining: string[]) => {
      if (current.length >= 3) {
        validWords.add(current)
      }
      
      for (let i = 0; i < remaining.length; i++) {
        const newCurrent = current + remaining[i]
        const newRemaining = [...remaining]
        newRemaining.splice(i, 1)
        generateWords(newCurrent, newRemaining)
      }
    }
    
    generateWords('', letters)
    
    return Array.from(validWords).slice(0, 20) // Limit to 20 valid words
  }

  const initializeGame = useCallback(() => {
    if (!currentRoom || !players.length) return

    const difficulty = currentRoom.settings?.difficulty || 'medium'
    const wordList = WORD_LISTS[difficulty as keyof typeof WORD_LISTS] || WORD_LISTS.medium
    const randomWord = wordList[Math.floor(Math.random() * wordList.length)]
    
    const initialState: WordBattleState = {
      currentRound: 1,
      totalRounds: 5,
      currentWord: randomWord,
      scrambledWord: scrambleWord(randomWord),
      timeLeft: 30,
      roundStartTime: Date.now(),
      roundDuration: 30,
      players: players.map(p => ({
        id: p.player_id,
        name: p.profiles?.display_name || 'Unknown',
        score: 0,
        wordsFound: [],
        isReady: false
      })),
      gameStatus: 'playing',
      foundWords: new Set<string>(),
      validWords: generateValidWords(randomWord)
    }

    setGameData(initialState)
    updateGameState(initialState)
  }, [currentRoom, players, updateGameState])

  useEffect(() => {
    if (isPlaying && !gameData) {
      initializeGame()
    }
  }, [isPlaying, gameData, initializeGame])

  const handleWordSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!userInput.trim() || !gameData) return

    const word = userInput.trim().toLowerCase()
    
    if (gameData.foundWords.has(word)) {
      toast.error('Word already found!')
      setUserInput('')
      return
    }

    if (gameData.validWords.includes(word)) {
      // Valid word found
      const newFoundWords = [...foundWords, word]
      setFoundWords(newFoundWords)
      
      // Update game state
      const updatedGameData = {
        ...gameData,
        foundWords: new Set<string>([...Array.from(gameData.foundWords), word])
      }
      
      // Update player score
      const playerIndex = updatedGameData.players.findIndex(p => p.id === user?.id)
      if (playerIndex !== -1) {
        updatedGameData.players[playerIndex].score += word.length * 10
        updatedGameData.players[playerIndex].wordsFound.push(word)
      }
      
      setGameData(updatedGameData)
      updateGameState(updatedGameData)
      
      toast.success(`Found "${word}"! +${word.length * 10} points`)
      setUserInput('')
    } else {
      toast.error('Invalid word!')
      setUserInput('')
    }
  }

  const handleRoundEnd = () => {
    if (!gameData) return
    
    setShowResults(true)
    
    // Show results for 3 seconds before next round
    setTimeout(() => {
      if (gameData.currentRound < gameData.totalRounds) {
        // Next round
        const difficulty = currentRoom?.settings?.difficulty || 'medium'
        const wordList = WORD_LISTS[difficulty as keyof typeof WORD_LISTS] || WORD_LISTS.medium
        const randomWord = wordList[Math.floor(Math.random() * wordList.length)]
        
        const nextRoundData = {
          ...gameData,
          currentRound: gameData.currentRound + 1,
          currentWord: randomWord,
          scrambledWord: scrambleWord(randomWord),
          timeLeft: 30,
          roundStartTime: Date.now(),
          gameStatus: 'playing' as const,
          foundWords: new Set<string>(),
          validWords: generateValidWords(randomWord)
        }
        
        setGameData(nextRoundData)
        updateGameState(nextRoundData)
        setFoundWords([])
        setShowResults(false)
      } else {
        // Game finished
        const finalData = {
          ...gameData,
          gameStatus: 'finished' as const
        }
        
        setGameData(finalData)
        updateGameState(finalData)
      }
    }, 3000)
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
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl w-full">
          <div className="text-center mb-8">
            <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
              isWinner ? 'bg-gradient-to-br from-yellow-400 to-orange-500' : 'bg-gray-200'
            }`}>
              <Trophy className={`w-8 h-8 ${isWinner ? 'text-white' : 'text-gray-400'}`} />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              {isWinner ? 'Congratulations!' : 'Game Over'}
            </h2>
            <p className="text-gray-600">
              {isWinner ? 'You won the game!' : `${winner.name} won the game!`}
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
                    <div className="text-sm text-gray-500">{player.wordsFound.length} words found</div>
                  </div>
                </div>
                <div className="text-xl font-bold text-gray-900">{player.score}</div>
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

  if (showResults) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl w-full">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Round {gameData.currentRound} Complete!</h2>
            <p className="text-gray-600">Here are the words found this round:</p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            {gameData.players.map((player) => (
              <div key={player.id} className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-2">{player.name}</h3>
                <div className="space-y-1">
                  {player.wordsFound.slice(-5).map((word, index) => (
                    <div key={index} className="text-sm text-gray-600 bg-white rounded px-2 py-1">
                      {word} (+{word.length * 10})
                    </div>
                  ))}
                  {player.wordsFound.length === 0 && (
                    <div className="text-sm text-gray-400">No words found</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto"></div>
            <p className="text-gray-600 mt-2">Preparing next round...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Game Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Word Battle</h1>
              <p className="text-gray-600">Round {gameData.currentRound} of {gameData.totalRounds}</p>
            </div>
            
            <div className="flex items-center space-x-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary-600">{gameData.timeLeft.toFixed(1)}s</div>
                <div className="text-sm text-gray-500">Time Left</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{foundWords.length}</div>
                <div className="text-sm text-gray-500">Words Found</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Game Area */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Find words from:
                </h2>
                <div className="text-6xl font-bold text-primary-600 mb-6 tracking-wider">
                  {gameData.scrambledWord}
                </div>
                <p className="text-gray-600">
                  Find as many words as possible using these letters!
                </p>
              </div>

              <form onSubmit={handleWordSubmit} className="flex space-x-4">
                <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value.toUpperCase())}
                  placeholder="Type a word..."
                  className="flex-1 input-field text-center text-xl font-medium"
                  maxLength={20}
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={!userInput.trim()}
                  className="btn-primary px-8 py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Submit
                </button>
              </form>
            </div>

            {/* Found Words */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Words</h3>
              <div className="flex flex-wrap gap-2">
                {foundWords.map((word, index) => (
                  <span
                    key={index}
                    className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium"
                  >
                    {word} (+{word.length * 10})
                  </span>
                ))}
                {foundWords.length === 0 && (
                  <p className="text-gray-500">No words found yet...</p>
                )}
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
                          <div className="text-sm text-gray-500">{player.wordsFound.length} words</div>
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
