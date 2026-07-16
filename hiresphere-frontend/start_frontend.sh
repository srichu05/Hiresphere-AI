#!/usr/bin/env bash
# =============================================================================
# HireSphere AI — Frontend Setup & Start Script
# Run from: HireSphere AI/hiresphere-frontend/
# =============================================================================

set -e

FRONTEND_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$FRONTEND_DIR"

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

echo "📦 Installing Node dependencies..."
npm install

echo "🔐 Make sure you have a frontend .env file in hiresphere-frontend/.env"
echo "    Copy hiresphere-frontend/.env.example and set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY"
echo "🚀 Starting Vite dev server on http://localhost:5173 ..."
npm run dev
