import puppeteer from "puppeteer";
import * as cheerio from "cheerio";
import fetch from "node-fetch";
/**
 * HTMLExtractor クラス
 * 指定されたURLからコンテンツを取得し、クリーンなテキストを抽出する
 */
export class HTMLExtractor {
    /**
     * 指定されたURLからBodyのHTML要素を抽出する
     * @param url 対象のURL
     * @returns Body要素のHTML
     */
    static async extractBodyHtmlFromUrl(url) {
        let browser = null;
        let page = null;
        try {
            console.log(`ブラウザを起動中（Body HTML抽出）...`);
            // 複数の設定を試行（優先順位順）
            let launchConfigs = [
                {
                    name: "Chromium絶対パス指定",
                    config: {
                        headless: true,
                        executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
                        timeout: 30000,
                    },
                },
                {
                    name: "基本設定",
                    config: {
                        headless: true,
                        timeout: 30000,
                    },
                },
            ];
            let launchError = null;
            for (const launchConfig of launchConfigs) {
                try {
                    console.log(`${launchConfig.name}でブラウザ起動を試行中...`);
                    browser = await puppeteer.launch(launchConfig.config);
                    console.log(`✅ ${launchConfig.name}でブラウザ起動成功！`);
                    break;
                }
                catch (error) {
                    launchError = error;
                    console.log(`❌ ${launchConfig.name}での起動失敗: ${error}`);
                    continue;
                }
            }
            if (!browser) {
                throw new Error(`全ての設定でブラウザ起動に失敗: ${launchError?.message}`);
            }
            page = await browser.newPage();
            console.log(`URLにアクセス中: ${url}`);
            await page.goto(url, { waitUntil: "networkidle2", timeout: 30000 });
            console.log(`HTMLコンテンツの取得が完了しました`);
            const htmlContent = await page.content();
            const $ = cheerio.load(htmlContent);
            const bodyElement = $("body");
            if (bodyElement.length > 0) {
                const bodyHtml = bodyElement.html() || "";
                console.log(`抽出されたBody HTMLの長さ: ${bodyHtml.length}文字`);
                return bodyHtml;
            }
            else {
                throw new Error("Body要素が見つかりませんでした");
            }
        }
        catch (error) {
            console.error(`❌ Body HTML抽出エラー: ${error}`);
            throw error;
        }
        finally {
            if (page) {
                try {
                    await page.close();
                }
                catch (error) {
                    console.error(`ページクローズエラー: ${error}`);
                }
            }
            if (browser) {
                try {
                    await browser.close();
                }
                catch (error) {
                    console.error(`ブラウザクローズエラー: ${error}`);
                }
            }
        }
    }
    /**
     * 指定されたURLからBodyコンテンツのテキストを抽出する
     * @param url 対象のURL
     * @returns クリーンなテキストコンテンツ
     */
    static async extractTextFromUrl(url) {
        let browser = null;
        let page = null;
        try {
            console.log(`ブラウザを起動中...`);
            // 複数の設定を試行（優先順位順）
            let launchConfigs = [
                {
                    name: "Chromium絶対パス指定",
                    config: {
                        headless: true,
                        executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
                        timeout: 30000,
                    },
                },
                {
                    name: "Chromium相対パス指定",
                    config: {
                        headless: true,
                        executablePath: "/usr/bin/chromium-browser",
                        timeout: 30000,
                    },
                },
                {
                    name: "基本設定",
                    config: {
                        headless: true,
                        timeout: 30000,
                    },
                },
                {
                    name: "最小引数",
                    config: {
                        headless: true,
                        args: ["--no-sandbox"],
                        timeout: 30000,
                    },
                },
                {
                    name: "新Headlessモード（基本）",
                    config: {
                        headless: "new",
                        timeout: 30000,
                    },
                },
                {
                    name: "新Headlessモード（最小引数）",
                    config: {
                        headless: "new",
                        args: ["--no-sandbox"],
                        timeout: 30000,
                    },
                },
                {
                    name: "macOS対応設定",
                    config: {
                        headless: true,
                        args: [
                            "--no-sandbox",
                            "--disable-setuid-sandbox",
                            "--disable-dev-shm-usage",
                        ],
                        timeout: 30000,
                    },
                },
                {
                    name: "新Headless + macOS対応",
                    config: {
                        headless: "new",
                        args: [
                            "--no-sandbox",
                            "--disable-setuid-sandbox",
                            "--disable-dev-shm-usage",
                        ],
                        timeout: 30000,
                    },
                },
                {
                    name: "軽量設定",
                    config: {
                        headless: true,
                        args: [
                            "--no-sandbox",
                            "--disable-setuid-sandbox",
                            "--disable-dev-shm-usage",
                            "--disable-gpu",
                            "--disable-extensions",
                            "--disable-plugins",
                        ],
                        timeout: 30000,
                    },
                },
                {
                    name: "セキュリティ無効化",
                    config: {
                        headless: true,
                        args: [
                            "--no-sandbox",
                            "--disable-setuid-sandbox",
                            "--disable-web-security",
                            "--disable-features=site-per-process",
                            "--allow-running-insecure-content",
                        ],
                        timeout: 30000,
                    },
                },
                {
                    name: "CI/CD環境対応",
                    config: {
                        headless: true,
                        args: [
                            "--no-sandbox",
                            "--disable-setuid-sandbox",
                            "--disable-dev-shm-usage",
                            "--disable-gpu",
                            "--disable-web-security",
                            "--disable-extensions",
                            "--disable-background-timer-throttling",
                            "--disable-backgrounding-occluded-windows",
                            "--disable-renderer-backgrounding",
                            "--no-first-run",
                            "--no-zygote",
                        ],
                        timeout: 45000,
                    },
                },
                {
                    name: "最大互換性設定",
                    config: {
                        headless: true,
                        args: [
                            "--no-sandbox",
                            "--disable-setuid-sandbox",
                            "--disable-dev-shm-usage",
                            "--disable-gpu",
                            "--disable-web-security",
                            "--disable-extensions",
                            "--disable-background-timer-throttling",
                            "--disable-backgrounding-occluded-windows",
                            "--disable-renderer-backgrounding",
                            "--ignore-certificate-errors",
                            "--ignore-ssl-errors",
                            "--ignore-certificate-errors-spki-list",
                            "--disable-features=VizDisplayCompositor",
                            "--disable-ipc-flooding-protection",
                            "--no-first-run",
                            "--no-zygote",
                            "--disable-accelerated-2d-canvas",
                            "--disable-background-networking",
                            "--disable-client-side-phishing-detection",
                            "--disable-default-apps",
                            "--disable-hang-monitor",
                            "--disable-popup-blocking",
                            "--disable-prompt-on-repost",
                            "--disable-sync",
                            "--disable-translate",
                            "--metrics-recording-only",
                            "--safebrowsing-disable-auto-update",
                        ],
                        timeout: 60000,
                    },
                },
            ];
            let lastError = null;
            for (const { name, config } of launchConfigs) {
                try {
                    console.log(`${name}でブラウザ起動を試行中...`);
                    browser = await puppeteer.launch(config);
                    console.log(`✅ ${name}でブラウザ起動成功！`);
                    break;
                }
                catch (error) {
                    lastError = error instanceof Error ? error : new Error(String(error));
                    console.log(`❌ ${name}での起動失敗: ${lastError.message.split("\n")[0]}`);
                    // デバッグ情報をより詳細に表示
                    if (process.env.DEBUG_PUPPETEER) {
                        console.log("詳細エラー:", lastError.message);
                    }
                    // 短時間の待機を入れて次の設定を試行
                    await new Promise((resolve) => setTimeout(resolve, 500));
                }
            }
            if (!browser) {
                console.log("");
                console.log("🚨 すべてのPuppeteer設定でブラウザ起動に失敗しました");
                console.log("📋 試行した設定数:", launchConfigs.length);
                console.log("🔍 最後のエラー:", lastError?.message || "不明");
                console.log("");
                console.log("💡 解決策を試してください:");
                console.log("  1. Google Chromeがインストールされているか確認:");
                console.log("     open /Applications/Google\\ Chrome.app");
                console.log("  2. Puppeteerの依存関係を再インストール:");
                console.log("     npm uninstall puppeteer && npm install puppeteer");
                console.log("  3. Chromiumを手動でインストール:");
                console.log("     brew install --cask chromium");
                console.log("  4. Xcode Command Line Toolsをインストール:");
                console.log("     sudo xcode-select --install");
                console.log("  5. 権限の問題の場合:");
                console.log("     sudo chown -R $(whoami) ~/.npm");
                console.log("  6. システムを再起動");
                console.log("");
                console.log("⚠️  最終手段としてフォールバック機能（node-fetch）を使用します...");
                console.log("    注意: 動的コンテンツは取得できません");
                console.log("");
                return await this.extractTextWithFetch(url);
            }
            page = await browser.newPage();
            // ページの設定
            await page.setViewport({ width: 1920, height: 1080 });
            // ユーザーエージェントを設定してブロックを回避
            await page.setUserAgent("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
            // 不要なリソースをブロックして高速化
            await page.setRequestInterception(true);
            page.on("request", (req) => {
                const resourceType = req.resourceType();
                if (["image", "stylesheet", "font", "media"].includes(resourceType)) {
                    req.abort();
                }
                else {
                    req.continue();
                }
            });
            console.log(`URLにアクセス中: ${url}`);
            // ページを読み込み（複数の戦略を試行）
            let htmlContent;
            try {
                // 最初に networkidle2 で試行
                await page.goto(url, {
                    waitUntil: "networkidle2",
                    timeout: 45000,
                });
                htmlContent = await page.content();
            }
            catch (timeoutError) {
                console.log("networkidle2でタイムアウト、domcontentloadedで再試行中...");
                // networkidle2でタイムアウトした場合、domcontentloadedで再試行
                await page.goto(url, {
                    waitUntil: "domcontentloaded",
                    timeout: 30000,
                });
                // 少し待ってからコンテンツを取得
                await page.waitForTimeout(3000);
                htmlContent = await page.content();
            }
            console.log("HTMLコンテンツの取得が完了しました");
            // CheerioでHTMLを解析してクリーンなテキストを抽出
            const cleanText = this.extractCleanText(htmlContent);
            return cleanText;
        }
        catch (error) {
            console.error("HTMLの抽出中にエラーが発生しました:", error);
            // より詳細なエラー情報を提供
            if (error instanceof Error) {
                if (error.message.includes("Target closed")) {
                    throw new Error(`ブラウザが予期せず終了しました。サイトがアクセスをブロックしている可能性があります: ${url}`);
                }
                else if (error.message.includes("timeout")) {
                    throw new Error(`ページの読み込みがタイムアウトしました: ${url}`);
                }
                else if (error.message.includes("net::ERR_")) {
                    throw new Error(`ネットワークエラーが発生しました: ${url} - ${error.message}`);
                }
            }
            throw new Error(`HTMLの抽出中にエラーが発生しました: ${error}`);
        }
        finally {
            // 確実にリソースをクリーンアップ
            try {
                if (page) {
                    await page.close();
                }
            }
            catch (e) {
                console.warn("ページのクローズ中にエラー:", e);
            }
            try {
                if (browser) {
                    await browser.close();
                }
            }
            catch (e) {
                console.warn("ブラウザのクローズ中にエラー:", e);
            }
        }
    }
    /**
     * node-fetchを使用したフォールバック機能
     * @param url 対象のURL
     * @returns クリーンなテキストコンテンツ
     */
    static async extractTextWithFetch(url) {
        try {
            console.log(`node-fetchでHTMLを取得中: ${url}`);
            // タイムアウト機能をAbortControllerで実装
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 30000);
            try {
                const response = await fetch(url, {
                    signal: controller.signal,
                    headers: {
                        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
                        "Accept-Language": "ja,en-US;q=0.9,en;q=0.8",
                        "Accept-Encoding": "gzip, deflate",
                        Connection: "keep-alive",
                        "Upgrade-Insecure-Requests": "1",
                    },
                });
                clearTimeout(timeoutId);
                if (!response.ok) {
                    throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
                }
                const htmlContent = await response.text();
                console.log("✅ node-fetchでHTMLコンテンツの取得が完了しました");
                console.log("⚠️  注意: 動的コンテンツは取得できない可能性があります");
                // CheerioでHTMLを解析してクリーンなテキストを抽出
                const cleanText = this.extractCleanText(htmlContent);
                return cleanText;
            }
            catch (fetchError) {
                clearTimeout(timeoutId);
                throw fetchError;
            }
        }
        catch (error) {
            throw new Error(`フォールバック機能でのHTML取得中にエラーが発生しました: ${error}`);
        }
    }
    /**
     * HTMLからクリーンなテキストを抽出する
     * @param htmlContent HTML文字列
     * @returns クリーンなテキスト
     */
    static extractCleanText(htmlContent) {
        const $ = cheerio.load(htmlContent);
        // 不要な要素を除去
        const unnecessarySelectors = [
            "script",
            "style",
            "img",
            "svg",
            "nav",
            "footer",
            "aside",
            "iframe",
            "noscript",
            "canvas",
            "video",
            "audio",
            "embed",
            "object",
            "button",
            "form",
            "input",
            "select",
            "textarea",
            '[role="navigation"]',
            '[role="banner"]',
            '[role="complementary"]',
            '[role="contentinfo"]',
            ".advertisement",
            ".ads",
            ".social-share",
            ".sidebar",
            ".header",
            ".footer",
            ".navigation",
            ".menu",
        ];
        unnecessarySelectors.forEach((selector) => {
            $(selector).remove();
        });
        // bodyタグの内容のみを取得（bodyがない場合は全体）
        let text;
        if ($("body").length > 0) {
            text = $("body").text();
        }
        else {
            text = $.text();
        }
        // テキストのクリーニング
        text = this.cleanText(text);
        console.log(`抽出されたテキストの長さ: ${text.length}文字`);
        if (text.length === 0) {
            throw new Error("有効なテキストコンテンツが見つかりませんでした");
        }
        return text;
    }
    /**
     * テキストをクリーニングする
     * @param text 生のテキスト
     * @returns クリーニング後のテキスト
     */
    static cleanText(text) {
        return (text
            // 連続する空白文字を単一のスペースに置換
            .replace(/\s+/g, " ")
            // 行頭行末の空白を除去
            .trim()
            // 連続する改行を2つまでに制限
            .replace(/\n{3,}/g, "\n\n")
            // 特殊文字の正規化
            .replace(/[　\u00A0]/g, " ") // 全角スペースと非改行スペースを半角スペースに
            .replace(/[""]/g, '"') // 全角クォートを半角に
            .replace(/['']/g, "'") // 全角アポストロフィを半角に
            .replace(/[—–]/g, "-") // 長いダッシュを短いダッシュに
            .replace(/…/g, "...")); // 三点リーダーを3つのピリオドに
    }
}
//# sourceMappingURL=htmlExtractor.js.map