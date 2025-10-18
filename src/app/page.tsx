'use client'

import { useAuth } from '@/contexts/AuthContext'
import Link from 'next/link'
import { Gamepad2, Users, Trophy, Zap, Star, ArrowRight, Play } from 'lucide-react'

export default function HomePage() {
  const { user } = useAuth()

  const features = [
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Multiplayer Fun',
      description: 'Play with friends and strangers in real-time multiplayer games'
    },
    {
      icon: <Trophy className="w-8 h-8" />,
      title: 'Competitive Leaderboards',
      description: 'Climb the ranks and compete for the top spots'
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: 'Fast-Paced Games',
      description: 'Quick rounds perfect for study breaks and fun moments'
    },
    {
      icon: <Star className="w-8 h-8" />,
      title: 'Achievements & Rewards',
      description: 'Unlock achievements and earn rewards as you play'
    }
  ]

  const games = [
    {
      name: 'Word Battle',
      description: 'Fast-paced word guessing game where players compete to find words from scrambled letters',
      players: '2-6 players',
      duration: '5 min',
      color: 'from-blue-500 to-purple-500',
      href: '/games/word-battle'
    },
    {
      name: 'Math Rush',
      description: 'Quick math challenges where speed and accuracy determine the winner',
      players: '2-8 players',
      duration: '3 min',
      color: 'from-green-500 to-teal-500',
      href: '/games/math-rush'
    },
    {
      name: 'Memory Master',
      description: 'Test your memory with increasingly complex patterns and sequences',
      players: '2-4 players',
      duration: '4 min',
      color: 'from-orange-500 to-red-500',
      href: '/games/memory-master'
    }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-50 via-white to-secondary-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full mb-8 animate-float">
              <Gamepad2 className="w-10 h-10 text-white" />
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Welcome to{' '}
              <span className="gradient-text">TotallyRevision</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              The playful, student-focused platform that's the opposite of revision: 
              fun, social, and game-forward. Learn while having a blast!
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <Link href="/games" className="btn-primary text-lg px-8 py-4">
                  <Play className="w-5 h-5 mr-2" />
                  Start Playing
                </Link>
              ) : (
                <>
                  <Link href="/auth/signup" className="btn-primary text-lg px-8 py-4">
                    Get Started Free
                  </Link>
                  <Link href="/games" className="btn-secondary text-lg px-8 py-4">
                    Browse Games
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
        
        {/* Floating elements */}
        <div className="absolute top-20 left-10 w-4 h-4 bg-primary-300 rounded-full animate-pulse"></div>
        <div className="absolute top-40 right-20 w-6 h-6 bg-secondary-300 rounded-full animate-bounce"></div>
        <div className="absolute bottom-20 left-20 w-3 h-3 bg-accent-300 rounded-full animate-ping"></div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Choose TotallyRevision?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We make learning fun with engaging multiplayer games designed for students
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center group">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-full mb-6 group-hover:scale-110 transition-transform duration-200">
                  <div className="text-primary-600">
                    {feature.icon}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Games Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Choose Your Game
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Three exciting multiplayer games waiting for you
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {games.map((game, index) => (
              <Link key={index} href={game.href} className="group">
                <div className="game-card group-hover:shadow-lg transition-all duration-300">
                  <div className={`w-full h-32 bg-gradient-to-br ${game.color} rounded-lg mb-6 flex items-center justify-center group-hover:scale-105 transition-transform duration-200`}>
                    <Gamepad2 className="w-12 h-12 text-white" />
                  </div>
                  
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    {game.name}
                  </h3>
                  
                  <p className="text-gray-600 mb-4">
                    {game.description}
                  </p>
                  
                  <div className="flex justify-between items-center text-sm text-gray-500 mb-4">
                    <span className="flex items-center">
                      <Users className="w-4 h-4 mr-1" />
                      {game.players}
                    </span>
                    <span className="flex items-center">
                      <Zap className="w-4 h-4 mr-1" />
                      {game.duration}
                    </span>
                  </div>
                  
                  <div className="flex items-center text-primary-600 font-medium group-hover:text-primary-700">
                    Play Now
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-r from-primary-500 to-secondary-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-white mb-16">
            <h2 className="text-4xl font-bold mb-4">
              Join the Fun
            </h2>
            <p className="text-xl opacity-90">
              Thousands of students are already playing and learning
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center text-white">
            <div>
              <div className="text-4xl font-bold mb-2">1,000+</div>
              <div className="text-lg opacity-90">Active Players</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">50,000+</div>
              <div className="text-lg opacity-90">Games Played</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">3</div>
              <div className="text-lg opacity-90">Amazing Games</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">24/7</div>
              <div className="text-lg opacity-90">Always Online</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">
            Ready to Start Playing?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of students who are already having fun while learning
          </p>
          
          {!user && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/signup" className="btn-primary text-lg px-8 py-4">
                Create Free Account
              </Link>
              <Link href="/games" className="btn-secondary text-lg px-8 py-4">
                Play as Guest
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
