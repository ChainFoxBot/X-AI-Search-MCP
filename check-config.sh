#!/bin/bash

# Configuration Validator for xAI MCP Server

echo "🔍 Checking xAI MCP Server configuration..."
echo ""

# Load .env if exists
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs) 2>/dev/null
    echo "✅ Found .env file"
else
    echo "⚠️  No .env file found"
    echo "   Run: cp .env.example .env"
    exit 1
fi

echo ""
echo "📋 Configuration Summary:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Check XAI_API_KEY
if [ -n "$XAI_API_KEY" ] && [ "$XAI_API_KEY" != "your-api-key-here" ]; then
    # Mask the API key
    MASKED_KEY="${XAI_API_KEY:0:8}...${XAI_API_KEY: -4}"
    echo "✅ XAI_API_KEY: $MASKED_KEY"
else
    echo "❌ XAI_API_KEY: Not configured or using placeholder"
    echo "   Please set your API key in .env"
    exit 1
fi

# Check XAI_BASE_URL
if [ -n "$XAI_BASE_URL" ]; then
    echo "✅ XAI_BASE_URL: $XAI_BASE_URL"
else
    echo "ℹ️  XAI_BASE_URL: Using default (https://api.x.ai/v1)"
fi

# Check XAI_MODEL
if [ -n "$XAI_MODEL" ]; then
    echo "✅ XAI_MODEL: $XAI_MODEL"
else
    echo "ℹ️  XAI_MODEL: Using default (grok-4-1-fast-reasoning)"
fi

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Validate configuration
echo "🧪 Validating configuration..."

# Test API connection (simple test)
if command -v curl &> /dev/null; then
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $XAI_API_KEY" "${XAI_BASE_URL:-https://api.x.ai/v1}/models" 2>/dev/null || echo "000")

    if [ "$HTTP_CODE" = "200" ]; then
        echo "✅ API connection successful"
    elif [ "$HTTP_CODE" = "401" ]; then
        echo "❌ API key invalid (401 Unauthorized)"
        exit 1
    elif [ "$HTTP_CODE" = "000" ]; then
        echo "⚠️  Cannot reach API (network issue or wrong URL)"
    else
        echo "⚠️  API returned HTTP $HTTP_CODE"
    fi
else
    echo "⚠️  curl not found, skipping API connection test"
fi

echo ""
echo "✅ Configuration valid!"
echo ""
echo "Next steps:"
echo "  • Test: ./test-manual.sh"
echo "  • Add to Claude Code: claude-code add-mcp xai node /Users/teemola3a/forAi/mcp-service/dist/index.js"
