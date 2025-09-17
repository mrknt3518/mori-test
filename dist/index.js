#!/usr/bin/env node
import yargs from "yargs";
import { hideBin } from "yargs/helpers";
import { writeFileSync } from "fs";
import { join, dirname } from "path";
import { mkdirSync } from "fs";
import { HTMLExtractor } from "./htmlExtractor.js";
import { AIClient } from "./aiClient.js";
/**
 * メインアプリケーションクラス
 * YouTubeショート動画用の台本を自動生成する
 */
class ScriptGeneratorApp {
    aiClient;
    constructor() {
        this.aiClient = new AIClient();
    }
    /**
     * メインの実行関数
     * @param url 対象のURL
     * @param outputPath JSONファイル出力パス（オプション）
     */
    async run(url, outputPath) {
        try {
            console.log("🎬 台本叩き台くん - YouTubeショート動画台本生成ツール");
            console.log("=".repeat(60));
            console.log("");
            // ステップ1: URLからBodyコンテンツのテキストを抽出する（リトライ機能付き）
            console.log("📄 ステップ1: Webページからテキストを抽出中...");
            const extractedText = await this.extractTextWithRetry(url, 3);
            console.log(`✅ テキスト抽出完了 (${extractedText.length}文字)`);
            console.log("");
            // 抽出されたHTMLテキスト（AIコンテキスト生成用）の表示と保存
            console.log("🤖 AIコンテキスト生成用テキスト（抽出結果）:");
            console.log(`📊 文字数: ${extractedText.length}文字`);
            console.log(`📊 行数: ${extractedText.split("\n").length}行`);
            console.log(`📊 単語数: ${extractedText.split(/\s+/).filter((word) => word.length > 0).length}語`);
            console.log("💡 このテキストをAIプロンプトのコンテキストとして使用します");
            // HTMLファイルとして保存
            if (outputPath) {
                await this.saveHtmlFile(extractedText, url, outputPath);
                // Body要素のHTMLも抽出して保存
                try {
                    console.log("📋 Body HTML要素を抽出中...");
                    const bodyHtml = await HTMLExtractor.extractBodyHtmlFromUrl(url);
                    await this.saveBodyHtmlFile(bodyHtml, url, outputPath);
                }
                catch (error) {
                    console.error(`⚠️ Body HTML抽出をスキップ: ${error}`);
                }
            }
            console.log("=".repeat(60));
            console.log("📝 AI入力コンテキスト:");
            console.log(extractedText);
            console.log("=".repeat(60));
            console.log("");
            // ステップ2-4: LLMへのリクエスト送信と結果の受け取り
            console.log("🤖 ステップ2-4: AI による台本生成中...");
            const scriptData = await this.aiClient.generateScript(extractedText);
            console.log("");
            // ステップ5: 結果をコンソールに出力する
            console.log("📋 ステップ5: 生成された台本を出力中...");
            this.displayResults(scriptData);
            // ステップ6: JSONファイル出力（オプション）
            if (outputPath) {
                console.log("");
                console.log("💾 ステップ6: JSONファイルに保存中...");
                this.saveToJsonFile(scriptData, outputPath);
            }
        }
        catch (error) {
            if (error instanceof Error) {
                console.error("❌ エラー:", error.message);
                // 一般的な問題の解決策を提示
                if (error.message.includes("ブラウザが予期せず終了")) {
                    console.error("💡 解決策: サイトがアクセスをブロックしている可能性があります。別のURLを試してください。");
                }
                else if (error.message.includes("タイムアウト")) {
                    console.error("💡 解決策: ネットワーク接続を確認するか、しばらく時間をおいて再試行してください。");
                }
                else if (error.message.includes("認証")) {
                    console.error("💡 解決策: Google Cloud の認証設定を確認してください。");
                    console.error("   - gcloud auth application-default login");
                    console.error("   - export GOOGLE_CLOUD_PROJECT='your-project-id'");
                }
            }
            else {
                console.error("❌ 予期しないエラーが発生しました:", error);
            }
            process.exit(1);
        }
    }
    /**
     * リトライ機能付きのテキスト抽出
     * @param url 対象のURL
     * @param maxRetries 最大リトライ回数
     * @returns 抽出されたテキスト
     */
    async extractTextWithRetry(url, maxRetries) {
        let lastError = null;
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                if (attempt > 1) {
                    console.log(`🔄 再試行 ${attempt}/${maxRetries}...`);
                    // リトライ間隔を設ける
                    await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
                }
                return await HTMLExtractor.extractTextFromUrl(url);
            }
            catch (error) {
                lastError = error instanceof Error ? error : new Error(String(error));
                if (attempt < maxRetries) {
                    console.warn(`⚠️  試行 ${attempt} 失敗: ${lastError.message}`);
                    // 特定のエラーの場合はリトライを中止
                    if (lastError.message.includes("無効なURL") ||
                        lastError.message.includes("http://またはhttps://")) {
                        break;
                    }
                }
            }
        }
        // すべてのリトライが失敗した場合
        throw lastError || new Error("テキスト抽出に失敗しました");
    }
    /**
     * 結果を読みやすい形式でコンソールに出力する
     * @param scriptData 生成された台本データ
     */
    displayResults(scriptData) {
        console.log("");
        console.log("🎯 生成結果");
        console.log("=".repeat(60));
        console.log("");
        // 美しく整形されたJSONを出力
        console.log(JSON.stringify(scriptData, null, 2));
        console.log("");
        console.log("=".repeat(60));
        console.log("");
        // 人間が読みやすい形式での要約表示
        console.log(`📺 タイトル: ${scriptData.title}`);
        console.log(`📖 概要: ${scriptData.overall_summary}`);
        console.log(`🎬 シーン数: ${scriptData.script.length}個`);
        console.log("");
        console.log("🎭 シーン詳細:");
        scriptData.script.forEach((scene, index) => {
            console.log(`\n--- シーン ${scene.scene_number} ---`);
            console.log(`💬 ナレーション: ${scene.narration}`);
            console.log(`🎨 映像: ${scene.visuals}`);
            console.log(`📝 テロップ: ${scene.telop}`);
        });
        console.log("");
        console.log("✨ 台本生成が完了しました！");
    }
    /**
     * HTMLファイルに抽出されたテキストを保存する
     * @param extractedText 抽出されたテキスト
     * @param sourceUrl 元のURL
     * @param outputPath 出力パス
     */
    async saveHtmlFile(extractedText, sourceUrl, outputPath) {
        try {
            // ファイル名の自動生成
            let finalPath = outputPath;
            if (!outputPath.endsWith(".html")) {
                // 拡張子がない場合は自動生成
                const timestamp = new Date()
                    .toISOString()
                    .replace(/[:.]/g, "-")
                    .slice(0, 19);
                const urlDomain = new URL(sourceUrl).hostname
                    .replace(/[^\w-]/g, "_")
                    .slice(0, 30);
                finalPath = join(outputPath, `extracted_${urlDomain}_${timestamp}.html`);
            }
            // ディレクトリが存在しない場合は作成
            const dir = dirname(finalPath);
            try {
                mkdirSync(dir, { recursive: true });
            }
            catch (error) {
                // ディレクトリが既に存在する場合は無視
            }
            // HTMLファイルの内容を作成
            const htmlContent = `<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AIコンテキスト生成用テキスト - ${new URL(sourceUrl).hostname}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .header {
            background-color: #2c3e50;
            color: white;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 20px;
        }
        .content {
            background-color: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            white-space: pre-wrap;
            word-wrap: break-word;
        }
        .info {
            background-color: #ecf0f1;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
        }
        .url {
            color: #3498db;
            word-break: break-all;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>🤖 AIコンテキスト生成用テキスト</h1>
        <p>台本作成くん - AI入力用コンテキスト（HTML抽出結果）</p>
    </div>
    <div class="info">
        <p><strong>📌 元URL:</strong> <span class="url">${sourceUrl}</span></p>
        <p><strong>📊 文字数:</strong> ${extractedText.length}文字</p>
        <p><strong>📊 行数:</strong> ${extractedText.split("\n").length}行</p>
        <p><strong>📊 単語数:</strong> ${extractedText.split(/\s+/).filter((word) => word.length > 0).length}語</p>
        <p><strong>🕒 抽出日時:</strong> ${new Date().toLocaleString("ja-JP")}</p>
    </div>
    <div class="content">${extractedText}</div>
</body>
</html>`;
            // HTMLファイルに保存
            writeFileSync(finalPath, htmlContent, "utf-8");
            console.log(`🤖 AIコンテキスト用HTMLファイルが保存されました: ${finalPath}`);
            console.log(`📁 ファイルサイズ: ${(htmlContent.length / 1024).toFixed(2)} KB`);
        }
        catch (error) {
            console.error(`❌ HTMLファイル保存エラー: ${error}`);
        }
    }
    /**
     * Body HTML要素をファイルに保存する
     * @param bodyHtml Body要素のHTML
     * @param sourceUrl 元のURL
     * @param outputPath 出力パス
     */
    async saveBodyHtmlFile(bodyHtml, sourceUrl, outputPath) {
        try {
            // ファイル名の自動生成
            let finalPath = outputPath;
            if (!outputPath.endsWith(".html")) {
                const timestamp = new Date()
                    .toISOString()
                    .replace(/[:.]/g, "-")
                    .slice(0, 19);
                const urlDomain = new URL(sourceUrl).hostname
                    .replace(/[^\w-]/g, "_")
                    .slice(0, 30);
                finalPath = join(outputPath, `body_${urlDomain}_${timestamp}.html`);
            }
            // ディレクトリが存在しない場合は作成
            const dir = dirname(finalPath);
            try {
                mkdirSync(dir, { recursive: true });
            }
            catch (error) {
                // ディレクトリが既に存在する場合は無視
            }
            // Body HTMLファイルの内容を作成
            const htmlContent = `<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Body HTML要素 - ${new URL(sourceUrl).hostname}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
        }
        .header {
            background-color: #343a40;
            color: white;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 20px;
        }
        .info {
            background-color: #e9ecef;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
        }
        .content {
            background-color: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            overflow-x: auto;
        }
        .url {
            color: #007bff;
            word-break: break-all;
        }
        pre {
            white-space: pre-wrap;
            word-wrap: break-word;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>📋 Body HTML要素</h1>
        <p>台本作成くん - 抽出されたBody要素のHTML</p>
    </div>
    <div class="info">
        <p><strong>📌 元URL:</strong> <span class="url">${sourceUrl}</span></p>
        <p><strong>📊 HTML文字数:</strong> ${bodyHtml.length}文字</p>
        <p><strong>🕒 抽出日時:</strong> ${new Date().toLocaleString("ja-JP")}</p>
    </div>
    <div class="content">
        <h3>📄 Body要素のHTML:</h3>
        <pre>${bodyHtml.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
    </div>
</body>
</html>`;
            // HTMLファイルに保存
            writeFileSync(finalPath, htmlContent, "utf-8");
            console.log(`📋 Body HTML要素ファイルが保存されました: ${finalPath}`);
            console.log(`📁 ファイルサイズ: ${(htmlContent.length / 1024).toFixed(2)} KB`);
        }
        catch (error) {
            console.error(`❌ Body HTMLファイル保存エラー: ${error}`);
        }
    }
    /**
     * JSONファイルに台本データを保存する
     * @param scriptData 台本データ
     * @param outputPath 出力パス
     */
    saveToJsonFile(scriptData, outputPath) {
        try {
            // ファイル名の自動生成
            let finalPath = outputPath;
            if (!outputPath.endsWith(".json")) {
                // 拡張子がない場合は自動生成
                const timestamp = new Date()
                    .toISOString()
                    .replace(/[:.]/g, "-")
                    .slice(0, 19);
                const sanitizedTitle = scriptData.title
                    .replace(/[【】]/g, "")
                    .replace(/[^\w\s-]/g, "")
                    .replace(/\s+/g, "_")
                    .slice(0, 30);
                finalPath = join(outputPath, `script_${sanitizedTitle}_${timestamp}.json`);
            }
            // ディレクトリが存在しない場合は作成
            const dir = dirname(finalPath);
            try {
                mkdirSync(dir, { recursive: true });
            }
            catch (error) {
                // ディレクトリが既に存在する場合は無視
            }
            // JSONファイルに保存
            const jsonContent = JSON.stringify(scriptData, null, 2);
            writeFileSync(finalPath, jsonContent, "utf-8");
            console.log(`✅ JSONファイルが保存されました: ${finalPath}`);
            console.log(`📁 ファイルサイズ: ${(jsonContent.length / 1024).toFixed(2)} KB`);
        }
        catch (error) {
            console.error(`❌ JSONファイル保存エラー: ${error}`);
        }
    }
}
/**
 * コマンドライン引数を解析する
 */
function parseCommandLineArguments() {
    const argv = yargs(hideBin(process.argv))
        .usage("使用方法: $0 --url <URL> [--output <PATH>]")
        .option("url", {
        alias: "u",
        type: "string",
        description: "台本生成の対象となるWebページのURL",
        demandOption: true,
    })
        .option("output", {
        alias: "o",
        type: "string",
        description: "JSONファイルの出力パス（ディレクトリまたはファイル名）",
        demandOption: false,
    })
        .help("h")
        .alias("h", "help")
        .example('$0 --url "https://example.com/article"', "指定されたURLの記事から台本を生成（コンソール出力のみ）")
        .example('$0 --url "https://example.com/article" --output "./scripts/"', "台本を生成してscriptsディレクトリに自動命名で保存")
        .example('$0 --url "https://example.com/article" --output "my_script.json"', "台本を生成して指定ファイル名で保存")
        .version("1.0.0").argv;
    return {
        url: argv.url,
        output: argv.output,
    };
}
/**
 * URLの妥当性をチェックする
 * @param url チェック対象のURL
 */
function validateUrl(url) {
    try {
        new URL(url);
    }
    catch (error) {
        throw new Error(`無効なURLです: ${url}`);
    }
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
        throw new Error(`URLはhttp://またはhttps://で始まる必要があります: ${url}`);
    }
}
/**
 * メイン実行関数
 */
async function main() {
    try {
        // コマンドライン引数の解析
        const args = parseCommandLineArguments();
        // URLの妥当性チェック
        validateUrl(args.url);
        // アプリケーションの実行
        const app = new ScriptGeneratorApp();
        await app.run(args.url, args.output);
    }
    catch (error) {
        if (error instanceof Error) {
            console.error("❌ エラー:", error.message);
        }
        else {
            console.error("❌ 予期しないエラーが発生しました:", error);
        }
        process.exit(1);
    }
}
// プロセスの異常終了を処理
process.on("uncaughtException", (error) => {
    console.error("❌ 予期しない例外:", error);
    process.exit(1);
});
process.on("unhandledRejection", (reason, promise) => {
    console.error("❌ 未処理のPromise拒否:", reason);
    process.exit(1);
});
// メイン関数を実行
main();
//# sourceMappingURL=index.js.map