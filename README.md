# 台本叩き台くん

YouTubeショート動画用の台本を自動生成するコマンドラインツールです。

## 概要

指定されたWebページのコンテンツを解析し、Google Vertex AI（Gemini 1.5 Pro）を使用して、魅力的なYouTubeショート動画の台本を自動生成します。

## 主な機能

- **スマートなコンテンツ抽出**: Puppeteer + Cheerioを使用してWebページから純粋なテキストコンテンツを抽出
- **AI台本生成**: Vertex AIのGemini 1.5 Proを使用して、バイラル性を意識した台本を生成
- **構造化された出力**: JSON形式で台本を出力し、シーンごとの詳細な指示を提供
- **型安全**: TypeScriptによる堅牢な型定義

## 技術スタック

- **言語**: TypeScript
- **実行環境**: Node.js 18+
- **主要ライブラリ**:
  - `@google-cloud/vertexai`: Google Vertex AI SDK
  - `puppeteer`: ヘッドレスブラウザ操作
  - `cheerio`: HTMLパース・操作
  - `yargs`: コマンドライン引数解析

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. Google Cloud 認証の設定

このツールはGoogle Cloud Vertex AIを使用するため、認証情報の設定が必要です。

#### Application Default Credentials (ADC) の設定

```bash
# Google Cloud CLIでログイン
gcloud auth application-default login

# プロジェクトIDを設定（環境変数）
export GOOGLE_CLOUD_PROJECT="your-project-id"
```

#### または、サービスアカウントキーを使用

```bash
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/your/service-account-key.json"
export GOOGLE_CLOUD_PROJECT="your-project-id"
```

### 3. TypeScriptのコンパイル

```bash
npm run build
```

## 使用方法

### 基本的な使用方法

```bash
# コンパイル後のJavaScriptを実行
npm start -- --url "https://example.com/article"

# または、ts-nodeを使用して直接実行
npm run dev -- --url "https://example.com/article"

# または、npx経由で実行
npx ts-node --esm src/index.ts --url "https://example.com/article"
```

### コマンドライン引数

- `--url, -u`: 台本生成の対象となるWebページのURL（必須）
- `--help, -h`: ヘルプを表示
- `--version`: バージョン情報を表示

### 使用例

```bash
# ブログ記事から台本を生成
npm run dev -- --url "https://blog.example.com/interesting-topic"

# ニュース記事から台本を生成
npm run dev -- --url "https://news.example.com/breaking-news"
```

## 出力形式

生成される台本は以下のJSON形式で出力されます：

```json
{
  "title": "動画のタイトル",
  "overall_summary": "動画の全体的な要約",
  "script": [
    {
      "scene_number": 1,
      "narration": "ナレーション（セリフ）",
      "visuals": "映像イメージ（テロップや使用素材の指示）",
      "sound": "音響（BGMや効果音）"
    }
  ]
}
```

## 処理フロー

1. **HTML抽出**: PuppeteerでWebページを読み込み、完全なコンテンツを取得
2. **テキストクリーニング**: Cheerioを使用して不要な要素を除去し、純粋なテキストを抽出
3. **プロンプト生成**: YouTubeショート動画に最適化された指示プロンプトを生成
4. **AI台本生成**: Vertex AI Gemini 1.5 Proに台本生成を依頼
5. **結果出力**: 構造化されたJSON形式で台本を出力

## 注意事項

- **Google Cloud プロジェクト**: Vertex AIが有効になっているGoogle Cloudプロジェクトが必要です
- **APIクォータ**: Vertex AIのAPIクォータと料金にご注意ください
- **ネットワーク**: 安定したインターネット接続が必要です
- **コンテンツ制限**: 一部のWebサイトではコンテンツの取得が制限される場合があります

## トラブルシューティング

### 認証エラーが発生する場合

```bash
# 認証状態を確認
gcloud auth list

# 必要に応じて再認証
gcloud auth application-default login
```

### Puppeteerでエラーが発生する場合

```bash
# Chromiumの依存関係をインストール（Linux）
sudo apt-get install -y ca-certificates fonts-liberation libappindicator3-1 libasound2 libatk-bridge2.0-0 libdrm2 libgtk-3-0 libnspr4 libnss3 libxcomposite1 libxdamage1 libxrandr2 libxss1 libxtst6 xdg-utils
```

## ライセンス

MIT License

## 貢献

プルリクエストやイシューの報告を歓迎します。

## 更新履歴

- v1.0.0: 初回リリース
