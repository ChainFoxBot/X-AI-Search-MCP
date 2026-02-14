#!/bin/bash

# Test Search Modes

echo "🧪 Testing Search Modes (fast vs expert)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Load environment
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
else
    echo "❌ No .env file found"
    exit 1
fi

BASE_URL="${XAI_BASE_URL:-https://api.x.ai/v1}"
MODEL_FAST="${XAI_MODEL_FAST:-grok-4-1-fast-reasoning}"
MODEL_EXPERT="${XAI_MODEL_EXPERT:-grok-4}"

echo "📋 Configuration:"
echo "   Fast Model: $MODEL_FAST"
echo "   Expert Model: $MODEL_EXPERT"
echo ""

# Test 1: Fast Mode
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Test 1: Fast Mode Search"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

FAST_RESPONSE=$(curl -s -X POST "$BASE_URL/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -d '{
    "model": "'"$MODEL_FAST"'",
    "messages": [{"role": "user", "content": "latest TypeScript news"}],
    "tools": [{
      "type": "function",
      "function": {
        "name": "web_search",
        "description": "Search the web",
        "parameters": {
          "type": "object",
          "properties": {
            "query": {"type": "string"},
            "max_results": {"type": "number", "default": 3}
          },
          "required": ["query"]
        }
      }
    }],
    "tool_choice": {"type": "function", "function": {"name": "web_search"}}
  }')

if echo "$FAST_RESPONSE" | jq -e '.choices[0].message.tool_calls[0].function.arguments' > /dev/null 2>&1; then
    echo "✅ Fast mode successful"
    echo "Model used: $MODEL_FAST"
    echo ""
    echo "Search arguments:"
    echo "$FAST_RESPONSE" | jq -r '.choices[0].message.tool_calls[0].function.arguments' | jq '.query, .max_results'
else
    echo "❌ Fast mode failed"
    echo "$FAST_RESPONSE" | jq '.'
fi

echo ""

# Test 2: Expert Mode
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Test 2: Expert Mode Search"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

EXPERT_RESPONSE=$(curl -s -X POST "$BASE_URL/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $XAI_API_KEY" \
  -d '{
    "model": "'"$MODEL_EXPERT"'",
    "messages": [{"role": "user", "content": "comprehensive analysis of React 19 new features"}],
    "tools": [{
      "type": "function",
      "function": {
        "name": "web_search",
        "description": "Search the web",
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

if echo "$EXPERT_RESPONSE" | jq -e '.choices[0].message.tool_calls[0].function.arguments' > /dev/null 2>&1; then
    echo "✅ Expert mode successful"
    echo "Model used: $MODEL_EXPERT"
    echo ""
    echo "Search arguments:"
    echo "$EXPERT_RESPONSE" | jq -r '.choices[0].message.tool_calls[0].function.arguments' | jq '.query, .max_results'
else
    echo "❌ Expert mode failed"
    echo "$EXPERT_RESPONSE" | jq '.'
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ All mode tests completed"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
