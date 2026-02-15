# xAI MCP サーバー

xAI Grok API を統合した MCP サーバー。拡張されたウェブ検索とフェッチ機能を提供。

[English](README.md) | [中文](README.zh.md) | [日本語](README.ja.md)

## ✨ 機能

- **🔍 web_search**: インテリジェントなクエリ最適化によるリアルタイムウェブ検索
  - 意図検出 (factual/analytical/news/social)
  - 多言語ソース優先順位 (en/ja/zh)
  - 自動パラメータ調整 (temperature, max tokens)
  - インライン引用サポート
  - X/Twitter 統合によるリアルタイムソーシャルデータ

- **📄 web_fetch**: インテリジェントなウェブコンテンツ抽出
  - 純粋なプロンプトエンジニアリングアプローチ（外部HTML解析不要）
  - Grok 内蔵の `browse_page` ツールを活用
  - 自動JSレンダリング
  - ポップアップ、Cookieバナー、広告を無視
  - 構造化Markdown出力

- **⚙️ config_manager**: xAIツールとビルトインツールの切り替え
  - xAIツールの有効化/無効化 (mcp__xai__web_search, mcp__xai__web_fetch)
  - Claude ビルトインの WebSearch/WebFetch の有効化/無効化
  - 現在の設定状態を表示

- **🎨 カスタマイズ可能なプロンプト**: すべてのプロンプトを環境変数でカスタマイズ可能
  - コード変更不要
  - A/Bテストと反復が容易
  - デフォルト値は [PROMPTS.md](PROMPTS.md) を参照

---

## 🏗️ アーキテクチャ

### システム概要

```
┌─────────────────────────────────────────────────────────────┐
│                  Claude Code / Desktop                      │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              MCP プロトコル層                        │   │
│  └─────────────────────┬───────────────────────────────┘   │
│                        │                                   │
│         ┌──────────────▼────────────┐                     │
│         │     xAI MCP Server        │                     │
│         │       (TypeScript)        │                     │
│         └────────────┬──────────────┘                     │
│                      │                                     │
│    ┌─────────────────┼─────────────────┐                  │
│    │                 │                 │                  │
│┌───▼─────┐    ┌─────▼─────┐    ┌──────▼────┐            │
││ クエリ   │    │  プロンプト │    │   設定    │            │
││ 最適化   │    │   設定     │    │  管理者   │            │
│└────┬────┘    └─────┬─────┘    └──────┬────┘            │
│     │               │                 │                  │
│     │        ┌──────▼──────┐         │                  │
│     │        │   意図      │         │                  │
│     │        │   検出      │         │                  │
│     │        │ (factual/   │         │                  │
│     │        │ analytical/ │         │                  │
│     │        │   news/     │         │                  │
│     │        │   social)   │         │                  │
│     │        └──────┬──────┘         │                  │
│     │               │                ┌────▼──────────────┤
│     │        ┌──────▼────────────────┤ Claude Code      │
│     │        │  システムプロンプト    │ 設定ファイル     │
│     │        │  ジェネレーター       │ (~/.claude/      │
│     │        │                       │  settings.json)  │
│     │        └──────┬────────────────┴────┬─────────────┘
│     │               │                      │
│     │        ┌──────▼──────────────┐       │
│     │        │   xAI API クライアント│     │
│     │        │   (grok-4-1-fast)   │       │
│     │        └──────┬──────────────┘       │
│     └───────────────┼──────────────────────┘
│                     │
│         ┌───────────▼───────────┐
│         │   xAI API (api.x.ai)  │
│         │   • web_search        │
│         │   • x_search          │
│         │   • browse_page       │
│         └───────────────────────┘
```

### コンポーネント詳細

#### 1. クエリオプティマイザー (`src/utils/query-optimizer.ts`)

ユーザークエリを分析し、パラメータを自動最適化：

- **意図検出**: クエリを以下に分類：
  - `factual` - 直接的な事実ベースの質問（デフォルト）
  - `analytical` - 研究、比較、分析
  - `news` - 最新/速報ニュース
  - `social` - Twitter/X、トレンドトピック

- **言語検出**: クエリ言語を検出 (zh/ja/en)
- **パラメータ最適化**:
  - Temperature: 0 (factual/news) → 0.1-0.2 (analytical/social)
  - Max Tokens: 意図に応じて 1000-4000

#### 2. プロンプト設定 (`src/utils/prompt-config.ts`)

カスタマイズが容易な外部化プロンプトシステム：

- **ベースシステムプロンプト**: コア検索アシスタントペルソナ
- **意図別指示**: クエリタイプごとの異なるガイダンス
- **ロケール優先テンプレート**: 多言語ソース順序
- **サブクエリ提案**: フォローアップクエリ形式（analyticalのみ）
- **フェッチ指示**: ウェブスクレイピング指令

すべてのプロンプトは環境変数で設定可能（[PROMPTS.md](PROMPTS.md) 参照）。

#### 3. xAI API クライアント (`src/utils/xai-client.ts`)

xAI SDK のラッパー：

- **webSearch()**: ウェブ検索を実行：
  - インライン引用
  - ドメインフィルタリング（許可/除外）
  - X/Twitter 統合（x_search ツール）
  - 画像/動画理解

- **webFetch()**: ウェブコンテンツを抽出：
  - Grok の `browse_page` ツールを使用
  - 純粋なプロンプトエンジニアリング（HTML解析なし）
  - 構造化Markdownを返す

#### 4. 設定マネージャー (`src/tools/config-manager.ts`)

Claude Code 設定を管理：

- **xAIツールの切り替え**: 許可リストに `mcp__xai__web_search` と `mcp__xai__web_fetch` を追加/削除
- **ビルトインツールの切り替え**: `WebSearch` と `WebFetch` を有効化/無効化
- **スコープ**: ユーザー (`~/.claude/settings.json`) またはプロジェクト (`.claude/settings.json`)

---

## 🔧 ツール切り替えガイド

### ツールの理解

| ツール | プロバイダー | ツール名 | 権限タイプ |
|--------|--------------|----------|------------|
| xAI ウェブ検索 | xAI MCP | `mcp__xai__web_search` | allow list |
| xAI ウェブフェッチ | xAI MCP | `mcp__xai__web_fetch` | allow list |
| ビルトイン WebSearch | Claude Code | `WebSearch` | allow/deny list |
| ビルトイン WebFetch | Claude Code | `WebFetch` | allow/deny list |

### 設定状態

#### 状態 1: デフォルト（設定なし）
```
すべてのツールが利用可能
├── ビルトイン WebSearch: ✅ 利用可能
├── ビルトイン WebFetch: ✅ 利用可能
├── xAI ウェブ検索: ⚠️ 明示的に許可されていない（動作する可能性あり）
└── xAI ウェブフェッチ: ⚠️ 明示的に許可されていない（動作する可能性あり）
```
**結果**: ビルトインツールが優先

#### 状態 2: 最適な設定 ✅
```
すべてのツールが利用可能
├── ビルトイン WebSearch: ❌ 無効化（deny list）
├── ビルトイン WebFetch: ❌ 無効化（deny list）
├── xAI ウェブ検索: ✅ 許可（allow list）
└── xAI ウェブフェッチ: ✅ 許可（allow list）
```
**結果**: xAIツールのみ、最高の体験

#### 状態 3: ビルトインツールを使用
```
すべてのツールが利用可能
├── ビルトイン WebSearch: ✅ 利用可能
├── ビルトイン WebFetch: ✅ 利用可能
├── xAI ウェブ検索: ❌ allow list から削除
└── xAI ウェブフェッチ: ❌ allow list から削除
```
**結果**: ビルトインツールのみ

### 設定方法

#### オプション 1: config_manager ツールを使用

```typescript
// 現在の状態を確認
{ "action": "status", "scope": "user" }

// xAI に切り替え（推奨）
{ "action": "disable_builtin", "scope": "user" }
{ "action": "enable_xai", "scope": "user" }

// ビルトインに戻す
{ "action": "disable_xai", "scope": "user" }
{ "action": "enable_builtin", "scope": "user" }
```

#### オプション 2: 手動設定

`~/.claude/settings.json` を編集：

**xAIツールを使用する場合（推奨）:**
```json
{
  "permissions": {
    "allow": [
      "mcp__xai__web_search",
      "mcp__xai__web_fetch"
    ],
    "deny": [
      "WebSearch",
      "WebFetch"
    ]
  }
}
```

**ビルトインツールを使用する場合:**
```json
{
  "permissions": {
    "deny": [
      "mcp__xai__web_search",
      "mcp__xai__web_fetch"
    ]
  }
}
```

### どのツールを使うべきか？

| 使用ケース | 推奨ツール | 理由 |
|------------|------------|------|
| 一般的なウェブ検索 | xAI ウェブ検索 | より良いリアルタイム結果、多言語 |
| ニュース/時事 | xAI ウェブ検索 (news モード) | 最新情報、引用サポート |
| ソーシャルメディアトレンド | xAI ウェブ検索 + X 検索 | 直接 X/Twitter 統合 |
| 単純な事実クエリ | どちらでも | 両方とも良好に動作 |
| 複雑な研究 | xAI ウェブ検索 (analytical モード) | 構造化分析、サブクエリ提案 |
| ウェブコンテンツ抽出 | xAI ウェブフェッチ | より良いJSレンダリング、よりクリーンな出力 |
| ドキュメント検索 | xAI ウェブフェッチ | 構造を保持、広告を無視 |

---

## 🚀 クイックスタート

### 1. 設定とテスト

```bash
# クイックスタートスクリプトを実行
./quickstart.sh
```

これにより：
- ✅ `.env` 設定を作成
- ✅ プロジェクトをビルド
- ✅ 基本テストを実行

### 2. 設定を検証

```bash
# 設定を確認し、API接続をテスト
./check-config.sh
```

これにより検証：
- ✅ 環境変数が正しく設定されている
- ✅ APIキーが有効
- ✅ xAI API に接続できる

### 3. Claude Code に追加

```bash
# テスト成功後
claude-code add-mcp xai node $(pwd)/dist/index.js
```

### 4. ツール切り替えを設定（推奨）

```bash
# config_manager ツールを使用して xAI に切り替え
# これによりビルトインツールが無効化され、xAIツールが有効化されます
```

---

## 📖 ドキュメント

- **[PROMPTS.md](PROMPTS.md)** - デフォルトプロンプトテンプレート（クイックリファレンス）
- **[PROMPT_CONFIG.md](PROMPT_CONFIG.md)** - プロンプトカスタマイズガイド
- **[TESTING.md](TESTING.md)** - 完全なテストガイド
- **[USAGE.md](USAGE.md)** - 詳細な使用ドキュメント
- **[UPDATE.md](UPDATE.md)** - コード更新とメンテナンスガイド
- **[CONFIG.md](CONFIG.md)** - 設定オプション
- **[.env.example](.env.example)** - 環境設定テンプレート

---

## 🛠️ 手動インストール

<details>
<summary>クリックして展開</summary>

```bash
# 依存関係をインストール
npm install

# プロジェクトをビルド
npm run build

# 環境を設定
cp .env.example .env
# .env を編集して XAI_API_KEY を追加
```

</details>

---

## 📋 要件

- Node.js 20+
- xAI API キー ([ここで取得](https://console.x.x.ai))

---

## 🎯 ツールパラメータ

### web_search

**目的**: インテリジェントな最適化によるリアルタイムウェブ検索

**パラメータ**:
- `query` (必須): 検索クエリ
- `locale` (オプション): 言語優先順位（例: `"ja,en,zh"`）
- `temperature` (オプション): 0-2、デフォルトは意図によって変化
- `max_output_tokens` (オプション): 最大応答トークン数、デフォルトは意図によって変化
- `allowed_domains` (オプション): これらのドメインのみ検索（最大5個）
- `excluded_domains` (オプション): これらのドメインを除外（最大5個）
- `include_x_search` (オプション): X/Twitter 検索を含める（デフォルト: false）
- `x_from_date` (オプション): X 検索開始日 (YYYY-MM-DD)
- `x_to_date` (オプション): X 検索終了日 (YYYY-MM-DD)
- `x_allowed_handles` (オプション): これらの X ハンドルのみ（最大10個）
- `x_excluded_handles` (オプション): これらの X ハンドルを除外（最大10個）
- `web_image_understanding` (オプション): 画像分析を有効化（デフォルト: false）
- `x_image_understanding` (オプション): X 投稿の画像分析を有効化（デフォルト: false）
- `x_video_understanding` (オプション): X 投稿の動画分析を有効化（デフォルト: false）
- `return_format` (オプション): "markdown" または "json"（デフォルト: markdown）

**環境変数**:
- `XAI_DEFAULT_LOCALE`: デフォルトの言語優先順位（デフォルト: "en,ja,zh"）
- `XAI_EXCLUDED_DOMAINS`: デフォルトの除外ドメイン（カンマ区切り）
- `XAI_DEBUG`: デバッグログを有効化（true/false）

### web_fetch

**目的**: 自動JSレンダリングでウェブコンテンツを抽出

**パラメータ**:
- `url` (必須): フェッチするURL

**機能**:
- 自動 JavaScript レンダリング（Grok の browse_page 経由）
- ポップアップ、Cookieバナー、広告を無視
- ドキュメント構造を保持
- Markdown 形式を返す

### config_manager

**目的**: xAI とビルトインツールの切り替え

**パラメータ**:
- `action` (必須): 実行するアクション
  - `status`: 現在の設定を表示
  - `enable_xai`: xAIツールを allow list に追加
  - `disable_xai`: xAIツールを allow list から削除
  - `enable_builtin`: ビルトイン WebSearch/WebFetch を有効化
  - `disable_builtin`: ビルトイン WebSearch/WebFetch を無効化
  - `view_prompts`: プロンプト設定を表示
- `scope` (オプション, デフォルト="user"): 設定スコープ
  - `user`: `~/.claude/settings.json` を変更
  - `project`: 現在のプロジェクトの `.claude/settings.json` を変更

---

## 🎨 プロンプトのカスタマイズ

すべてのプロンプトは環境変数でカスタマイズ可能で、コード変更不要。

### クイック例

**例 1: factual レスポンスを極めて簡潔に**
```json
{
  "env": {
    "XAI_PROMPT_INTENT_FACTUAL": "正確に1文で回答。前置きなし。"
  }
}
```

**例 2: 分析構造を強化**
```json
{
  "env": {
    "XAI_PROMPT_INTENT_ANALYTICAL": "包括的な分析を提供：\n\n## エグゼクティブサマリー\n2-3文の概要\n\n## 主要な発見\n- 発見 1\n- 発見 2\n\n## 詳細分析\n詳細な内訳\n\n## 推奨事項\n実行可能な次のステップ"
  }
}
```

すべての利用可能なプロンプトとデフォルト値は [PROMPTS.md](PROMPTS.md) を参照。

---

## 🔧 Claude Desktop 設定

<details>
<summary>クリックして展開</summary>

`claude_desktop_config.json` に追加：

**基本設定:**
```json
{
  "mcpServers": {
    "xai": {
      "command": "node",
      "args": ["/path/to/xai-mcp-server/dist/index.js"],
      "env": {
        "XAI_API_KEY": "your-api-key"
      }
    }
  }
}
```

**カスタムモデルとプロンプトを含む完全設定:**
```json
{
  "mcpServers": {
    "xai": {
      "command": "node",
      "args": ["/path/to/xai-mcp-server/dist/index.js"],
      "env": {
        "XAI_API_KEY": "your-api-key",
        "XAI_BASE_URL": "https://api.x.ai/v1",
        "XAI_MODEL": "grok-4-1-fast-non-reasoning",
        "XAI_DEFAULT_LOCALE": "ja,en,zh",
        "XAI_PROMPT_INTENT_ANALYTICAL": "あなたのカスタム指示..."
      }
    }
  }
}
```

</details>

---

## 🐛 トラブルシューティング

一般的な問題と解決策は [TESTING.md](TESTING.md) を参照。

### よくある問題

**問題**: ツールが Claude Code で利用できない
- **解決策**: `config_manager action: status` を実行し、ツールが正しく有効化されていることを確認

**問題**: xAIツールが有効なのに動作しない
- **解決策**: 設定変更後に Claude Code を再起動

**問題**: まだビルトインツールが使用されている
- **解決策**: ビルトインツールが `deny` リストにあることを確認

---

## 📄 ライセンス

MIT
