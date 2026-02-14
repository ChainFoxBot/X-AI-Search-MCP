#!/bin/bash

# Direct API Test for xAI MCP Server

echo "🧪 Testing xAI MCP Server Tools"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Load environment
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
else
    echo "❌ No .env file found"
    exit 1
fi

# Check API key
if [ -z "$XAI_API_KEY" ] || [ "$XAI_API_KEY" = "your-api-key-here" ]; then
    echo "❌ XAI_API_KEY not configured"
    exit 1
fi

BASE_URL="${XAI_BASE_URL:-https://api.x.ai/v1}"
MODEL="${XAI_MODEL:-grok-4-1-fast-reasoning}"

echo "📋 Configuration:"
echo "   API URL: $BASE_URL"
echo "   Model: $MODEL"
echo ""

# Test 1: web_search
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Test 1: web_search tool"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

SEARCH_RESPONSE=$(curl -s -X POST "$BASE_URL/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -d '{
    "model": "'"$MODEL"'",
    "messages": [{"role": "user", "content": "xAI Grok latest news 2024"}],
    "tools": [{
      "type": "function",
      "function": {
        "name": "web_search",
        "description": "Search the web for information",
        "parameters": {
          "type": "object",
          "properties": {
            "query": {"type": "string"},
            "max_results": {"type": "number", "default": 5}
          },
          "required": ["query"]
        }
      }
    }],
    "tool_choice": {"type": "function", "function": {"name": "web_search"}}
  }')

if echo "$SEARCH_RESPONSE" | jq -e '.choices[0].message.tool_calls[0].function.arguments' > /dev/null 2>&1; then
    echo "✅ web_search tool call successful"
    echo ""
    echo "Search arguments:"
    echo "$SEARCH_RESPONSE" | jq -r '.choices[0].message.tool_calls[0].function.arguments' | jq '.'
else
    echo "❌ web_search tool call failed"
    echo "$SEARCH_RESPONSE" | jq '.'
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Test 2: API Connection"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

MODELS_RESPONSE=$(curl -s -X GET "$BASE_URL/models" \
  -H "Authorization: Bearer $XAI_API_KEY")

if echo "$MODELS_RESPONSE" | jq -e '.data' > /dev/null 2>&1; then
    echo "✅ API connection successful"
    echo ""
    echo "Available models:"
    echo "$MODELS_RESPONSE" | jq -r '.data[].id' | head -5
else
    echo "❌ API connection failed"
    echo "$MODELS_RESPONSE" | jq '.'
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ All tests completed"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
