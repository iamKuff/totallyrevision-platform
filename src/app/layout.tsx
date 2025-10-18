import './globals.css'
import { Inter, Poppins } from 'next/font/google'
import { AuthProvider } from '@/contexts/AuthContext'
import Header from '@/components/Header'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
})

const poppins = Poppins({ 
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
})

export const metadata = {
  title: 'TotallyRevision - Fun, Social, Game-Forward Learning',
  description: 'A playful, student-focused platform that\'s the opposite of revision: fun, social, and game-forward. Play multiplayer games, compete with friends, and learn while having fun!',
  keywords: 'games, multiplayer, education, fun, social, learning, students',
  authors: [{ name: 'TotallyRevision Team' }],
  openGraph: {
    title: 'TotallyRevision - Fun, Social, Game-Forward Learning',
    description: 'A playful, student-focused platform that\'s the opposite of revision: fun, social, and game-forward.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TotallyRevision - Fun, Social, Game-Forward Learning',
    description: 'A playful, student-focused platform that\'s the opposite of revision: fun, social, and game-forward.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body className="font-sans bg-gray-50 min-h-screen">
        <AuthProvider>
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">
              {children}
            </main>
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  duration: 3000,
                  iconTheme: {
                    primary: '#4ade80',
                    secondary: '#fff',
                  },
                },
                error: {
                  duration: 5000,
                  iconTheme: {
                    primary: '#ef4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
          </div>
        </AuthProvider>
      </body>
    </html>
  )
}
