#!/usr/bin/env bash
# =============================================================================
# HireSphere AI — Backend Setup & Start Script
# Run from: HireSphere AI/hiresphere-backend/
# =============================================================================

set -e

BACKEND_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$BACKEND_DIR"

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

# Activate Python virtual environment if it exists
if [ -d "venv" ]; then
    echo "⚡️ Activating virtual environment..."
    source venv/bin/activate
elif [ -d "../venv" ]; then
    echo "⚡️ Activating virtual environment..."
    source ../venv/bin/activate
fi

echo "📦 Installing Python dependencies..."
python3 -m pip install -r requirements.txt

echo "🔤 Downloading spaCy English model (en_core_web_sm)..."
python3 -m spacy download en_core_web_sm 2>/dev/null || echo "  (already installed)"

echo "🚀 Starting FastAPI backend on http://localhost:8000 ..."
python3 -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
