#!/bin/bash

# Update Script for xAI MCP Server

COMMIT_MSG="$1"

echo "🔄 Updating xAI MCP Server..."
echo ""

# Step 1: Test
echo "📌 Step 1: Running tests..."
./test-api.sh
if [ $? -ne 0 ]; then
    echo "❌ Tests failed"
    exit 1
fi
echo ""

# Step 2: Build
echo "📌 Step 2: Building..."
npm run build
if [ $? -ne 0 ]; then
    echo "❌ Build failed"
    exit 1
fi
echo "✅ Build successful"
echo ""

# Step 3: Verify build
echo "📌 Step 3: Verifying build..."
if [ ! -f "dist/index.js" ]; then
    echo "❌ Build output not found"
    exit 1
fi
echo "✅ Build verified"
echo ""

# Step 4: Git commit (if message provided)
if [ -n "$COMMIT_MSG" ]; then
    echo "📌 Step 4: Committing changes..."
    git add .
    git commit -m "$COMMIT_MSG"
    if [ $? -eq 0 ]; then
        echo "✅ Changes committed"
    else
        echo "⚠️  No changes to commit"
    fi
    echo ""
fi

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Update complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Next:"
echo "  • Restart Claude Code/Desktop to load updates"
echo "  • Run: ./test-api.sh (to test again)"
echo ""
