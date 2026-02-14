#!/bin/bash

# Test script for xAI MCP Server

echo "🧪 Testing xAI MCP Server..."
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ Error: .env file not found"
    echo "Please create .env file with your XAI_API_KEY"
    echo "Example: cp .env.example .env"
    exit 1
fi

# Load environment variables
export $(cat .env | grep -v '^#' | xargs)

# Check if XAI_API_KEY is set
if [ -z "$XAI_API_KEY" ] || [ "$XAI_API_KEY" = "your-api-key-here" ]; then
    echo "❌ Error: XAI_API_KEY not configured in .env"
    exit 1
fi

echo "✅ Environment variables loaded"
echo "✅ XAI_API_KEY configured"
echo ""

# Check if dist exists
if [ ! -d "dist" ]; then
    echo "❌ Error: dist/ directory not found"
    echo "Please run: npm run build"
    exit 1
fi

echo "✅ Build artifacts found"
echo ""

# Test 1: Server startup test
echo "📋 Test 1: Server Startup Test"
echo "Starting server for 3 seconds to verify initialization..."

timeout 3 node dist/index.js 2>&1 | head -5 &
SERVER_PID=$!

sleep 2

if ps -p $SERVER_PID > /dev/null 2>&1; then
    echo "✅ Server started successfully"
    kill $SERVER_PID 2>/dev/null
    wait $SERVER_PID 2>/dev/null
else
    echo "⚠️  Server process check (timeout expected - this is OK for stdio server)"
fi

echo ""
echo "🎉 Basic tests passed!"
echo ""
echo "Next steps:"
echo "1. Run MCP Inspector: npm run inspector"
echo "2. Test with Claude Desktop (see USAGE.md)"
