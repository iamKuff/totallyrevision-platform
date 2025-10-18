# TotallyRevision 🎮

A playful, student-focused platform that's the opposite of revision: fun, social, and game-forward. Built with Next.js, TypeScript, Tailwind CSS, and Supabase.

## 🌟 Features

### 🎯 Core Games
- **Word Battle**: Fast-paced word guessing game with scrambled letters
- **Math Rush**: Quick math challenges testing speed and accuracy  
- **Memory Master**: Pattern recognition and memory training game

### 🚀 Multiplayer Features
- Real-time multiplayer gameplay
- Room-based lobbies with chat
- Player presence and matchmaking
- Live leaderboards and scoring

### 🏆 Gamification
- Achievement system with unlockable rewards
- Player profiles with levels and experience points
- Competitive leaderboards (daily, weekly, monthly, all-time)
- Statistics tracking and progress monitoring

### 🛡️ Admin & Moderation
- Admin panel for user management
- Report system for inappropriate behavior
- Game session monitoring and analytics
- Content moderation tools

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, Framer Motion
- **Backend**: Supabase (Auth, Database, Realtime)
- **State Management**: Zustand
- **Testing**: Jest, Playwright, React Testing Library
- **Deployment**: Vercel, Docker, GitHub Actions
- **Security**: Rate limiting, CSP headers, input validation

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/totallyrevision.git
cd totallyrevision
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
```bash
cp env.example .env.local
```

Fill in your Supabase credentials in `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### 4. Database Setup
```bash
# Install Supabase CLI
npm install -g supabase

# Initialize Supabase
supabase init

# Start local Supabase (optional)
supabase start

# Run migrations
supabase db push

# Seed the database
npm run db:seed
```

### 5. Start Development Server
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see the application.

## 🏗️ Project Structure

```
totallyrevision/
├── src/
│   ├── app/                 # Next.js app router pages
│   ├── components/          # Reusable UI components
│   ├── contexts/           # React contexts (Auth, etc.)
│   ├── games/              # Game components
│   ├── lib/                # Utilities and configurations
│   ├── stores/             # Zustand state management
│   └── types/              # TypeScript type definitions
├── supabase/
│   └── migrations/         # Database migrations
├── tests/
│   ├── e2e/               # End-to-end tests
│   └── unit/              # Unit tests
├── .github/
│   └── workflows/         # CI/CD pipelines
└── docs/                  # Documentation
```

## 🎮 Game Architecture

### Modular Game System
Each game follows a consistent pattern:
- Game state management with Zustand
- Real-time synchronization via Supabase
- Responsive UI with Tailwind CSS
- Accessibility features built-in

### Game States
- `waiting`: Players joining lobby
- `playing`: Active gameplay
- `finished`: Game completed with results

### Adding New Games
1. Create game component in `src/games/`
2. Add game configuration to database
3. Update game routing in `src/app/room/[id]/page.tsx`
4. Add game to games listing page

## 🧪 Testing

### Unit Tests
```bash
npm run test
```

### End-to-End Tests
```bash
npm run test:e2e
```

### Type Checking
```bash
npm run type-check
```

### Linting
```bash
npm run lint
```

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Docker
```bash
# Build image
docker build -t totallyrevision .

# Run container
docker run -p 3000:3000 totallyrevision
```

### Docker Compose
```bash
docker-compose up -d
```

## 🔧 Configuration

### Environment Variables
- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service role key
- `NEXTAUTH_SECRET`: NextAuth secret for sessions
- `RATE_LIMIT_MAX`: Maximum requests per window
- `RATE_LIMIT_WINDOW`: Rate limit window in milliseconds

### Supabase Configuration
1. Enable Row Level Security (RLS)
2. Configure authentication providers
3. Set up realtime subscriptions
4. Configure storage buckets for avatars

## 🛡️ Security Features

- **Rate Limiting**: Prevents abuse and DDoS attacks
- **Input Validation**: Sanitizes all user inputs
- **SQL Injection Protection**: Parameterized queries
- **XSS Prevention**: Content sanitization
- **CSRF Protection**: Token-based validation
- **Security Headers**: CSP, HSTS, and more
- **Authentication**: Supabase Auth with JWT tokens

## 📊 Monitoring & Analytics

### Built-in Analytics
- Game session tracking
- Player statistics
- Performance metrics
- Error logging

### External Monitoring
- Vercel Analytics (optional)
- Sentry error tracking (optional)
- Google Analytics (optional)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Write tests for new features
- Ensure accessibility compliance
- Follow the existing code style
- Update documentation as needed

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [Supabase](https://supabase.com/) - Backend as a Service
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework
- [Framer Motion](https://www.framer.com/motion/) - Animation library
- [Lucide React](https://lucide.dev/) - Icon library

## 📞 Support

- 📧 Email: support@totallyrevision.com
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/totallyrevision/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/yourusername/totallyrevision/discussions)

## 🗺️ Roadmap

### Phase 1 (Current)
- ✅ Core game functionality
- ✅ Multiplayer support
- ✅ User authentication
- ✅ Basic admin panel

### Phase 2 (Next)
- 🔄 Mobile app (React Native)
- 🔄 Voice chat integration
- 🔄 Tournament system
- 🔄 Custom game creation tools

### Phase 3 (Future)
- 📋 AI-powered game recommendations
- 📋 Advanced analytics dashboard
- 📋 Social features (friends, teams)
- 📋 Educational content integration

---

Made with ❤️ for students who want to learn while having fun!
