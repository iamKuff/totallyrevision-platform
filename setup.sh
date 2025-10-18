#!/bin/bash

echo "🚀 TotallyRevision Setup Script"
echo "================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Check if required tools are installed
check_dependencies() {
    print_info "Checking dependencies..."
    
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 18+ first."
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed. Please install npm first."
        exit 1
    fi
    
    if ! command -v supabase &> /dev/null; then
        print_warning "Supabase CLI not found. Installing..."
        npm install -g supabase
    fi
    
    print_status "All dependencies are installed"
}

# Install project dependencies
install_dependencies() {
    print_info "Installing project dependencies..."
    npm install
    print_status "Dependencies installed"
}

# Setup environment variables
setup_environment() {
    print_info "Setting up environment variables..."
    
    if [ ! -f .env.local ]; then
        cp env.example .env.local
        print_warning "Created .env.local file. Please update it with your Supabase credentials."
        print_info "You can get your Supabase credentials from: https://supabase.com/dashboard"
    else
        print_status "Environment file already exists"
    fi
}

# Setup Supabase
setup_supabase() {
    print_info "Setting up Supabase..."
    
    # Check if user is logged in to Supabase
    if ! supabase projects list &> /dev/null; then
        print_warning "Please log in to Supabase first:"
        echo "Run: supabase login"
        echo "Then run this script again."
        exit 1
    fi
    
    print_info "Creating Supabase project..."
    echo "Please create a new Supabase project at: https://supabase.com/dashboard"
    echo "Then update your .env.local file with the project credentials."
    
    read -p "Press Enter when you've created the project and updated .env.local..."
}

# Run database migrations
run_migrations() {
    print_info "Running database migrations..."
    
    # Check if .env.local exists and has required variables
    if [ ! -f .env.local ]; then
        print_error ".env.local file not found. Please run setup first."
        exit 1
    fi
    
    # Source the environment variables
    source .env.local
    
    if [ -z "$NEXT_PUBLIC_SUPABASE_URL" ] || [ -z "$NEXT_PUBLIC_SUPABASE_ANON_KEY" ]; then
        print_error "Supabase credentials not found in .env.local"
        print_info "Please update .env.local with your Supabase project credentials"
        exit 1
    fi
    
    # Link to the remote project
    supabase link --project-ref $(echo $NEXT_PUBLIC_SUPABASE_URL | sed 's/.*\/\/\([^.]*\).*/\1/')
    
    # Push migrations
    supabase db push
    
    print_status "Database migrations completed"
}

# Seed the database
seed_database() {
    print_info "Seeding database..."
    
    # Check if service role key is available
    if [ -z "$SUPABASE_SERVICE_ROLE_KEY" ]; then
        print_warning "SUPABASE_SERVICE_ROLE_KEY not found in .env.local"
        print_info "Please add your service role key to .env.local to seed the database"
        print_info "You can find it in your Supabase project settings > API"
        return
    fi
    
    # Run the seed script
    npx tsx scripts/seed.ts
    
    print_status "Database seeded successfully"
}

# Build the project
build_project() {
    print_info "Building the project..."
    npm run build
    print_status "Project built successfully"
}

# Run tests
run_tests() {
    print_info "Running tests..."
    npm run test -- --watchAll=false
    print_status "Tests completed"
}

# Main setup function
main() {
    echo ""
    print_info "Starting TotallyRevision setup..."
    echo ""
    
    check_dependencies
    install_dependencies
    setup_environment
    setup_supabase
    run_migrations
    seed_database
    build_project
    run_tests
    
    echo ""
    print_status "Setup completed successfully!"
    echo ""
    print_info "Next steps:"
    echo "1. Update your .env.local file with Supabase credentials"
    echo "2. Run 'npm run dev' to start the development server"
    echo "3. Visit http://localhost:3000 to see your application"
    echo ""
    print_info "For production deployment:"
    echo "1. Set up Vercel account and connect your GitHub repository"
    echo "2. Configure environment variables in Vercel dashboard"
    echo "3. Deploy to production"
    echo ""
}

# Run main function
main
