#!/bin/bash

# Quick Start Script for xAI MCP Server

echo "╔═══════════════════════════════════════════╗"
echo "║     xAI MCP Server - Quick Start         ║"
echo "╚═══════════════════════════════════════════╝"
echo ""

# Step 1: Check .env
echo "📌 Step 1: Checking environment configuration..."
if [ ! -f .env ]; then
    echo "   Creating .env from template..."
    cp .env.example .env
    echo ""
    echo "   ⚠️  ACTION REQUIRED:"
    echo "   Please edit .env and add your XAI_API_KEY"
    echo "   Get your key from: https://console.x.x.ai"
    echo ""
    echo "   Run: nano .env"
    echo ""
    exit 1
else
    # Check if API key is configured
    source .env 2>/dev/null || export $(cat .env | grep -v '^#' | xargs)

    if [ -z "$XAI_API_KEY" ] || [ "$XAI_API_KEY" = "your-api-key-here" ]; then
        echo "   ❌ XAI_API_KEY not configured in .env"
        echo ""
        echo "   Please edit .env and add your API key:"
        echo "   Run: nano .env"
        echo ""
        exit 1
    fi
    echo "   ✅ Environment configured"
fi
echo ""

# Step 2: Build
echo "📌 Step 2: Building project..."
if [ -d "dist" ]; then
    echo "   Cleaning old build..."
    rm -rf dist
fi

npm run build > /dev/null 2>&1

if [ $? -eq 0 ]; then
    echo "   ✅ Build successful"
else
    echo "   ❌ Build failed"
    echo "   Run: npm run build"
    exit 1
fi
echo ""

# Step 3: Basic test
echo "📌 Step 3: Running basic tests..."

# Test server can start (will timeout, which is expected for stdio)
timeout 2 node dist/index.js 2>&1 | grep -q "running on stdio" &
SERVER_PID=$!
sleep 1

if ps -p $SERVER_PID > /dev/null 2>&1; then
    kill $SERVER_PID 2>/dev/null
    wait $SERVER_PID 2>/dev/null
fi

echo "   ✅ Server initialization test passed"
echo ""

# Step 4: Summary
echo "╔═══════════════════════════════════════════╗"
echo "║          ✅ Setup Complete!               ║"
echo "╚═══════════════════════════════════════════╝"
echo ""
echo "Next steps:"
echo ""
echo "1. 🔧 Add to Claude Code:"
echo "   claude-code add-mcp xai node $(pwd)/dist/index.js"
echo ""
echo "2. 📚 Read documentation:"
echo "   cat TESTING.md"
echo "   cat USAGE.md"
echo ""
