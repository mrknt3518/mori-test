import { VertexAI } from "@google-cloud/vertexai";
/**
 * AIClient クラス
 * Vertex AI SDKを使用してLLMにリクエストを送信し、台本を生成する
 */
export class AIClient {
    vertexAI;
    model;
    constructor() {
        // Application Default Credentials (ADC) を使用して認証
        this.vertexAI = new VertexAI({
            project: process.env.GOOGLE_CLOUD_PROJECT || "ca-cto-part-time",
            location: "us-central1",
        });
        // Gemini 2.5 Pro を試行
        this.model = this.vertexAI.getGenerativeModel({
            model: "gemini-2.5-pro",
            generationConfig: {
                responseMimeType: "application/json",
                maxOutputTokens: 8192,
                temperature: 0.7,
            },
        });
    }
    /**
     * プロンプトを生成する
     * @param extractedText 抽出されたテキストコンテンツ
     * @returns LLMへの入力プロンプト
     */
    generatePrompt(extractedText) {
        return `# 指示
あなたはプロの動画クリエイターであり、特にバイラルするYouTubeショートの構成に詳しい専門家です。
以下のブログ記事のテキストを元に、視聴者の興味を引きつけ、最後まで見てもらえるような、約60秒のYouTubeショート動画の台本をJSON形式で作成してください。

# 出力要件
- **フックの重視:** 最初の3秒で視聴者の心を掴む、強力で簡潔な「フック」を必ず考案してください。
- **テンポ感:** 全体を通して、視聴者が飽きないようにテンポの良い展開を意識してください。
              - **具体的な描写:** 台本は複数のシーンに分け、各シーンごとに「ナレーション（セリフ）」、「映像イメージ（動きのある映像、カメラワーク、動画演出）」、「テロップ文字列」の3つの要素を具体的に記述してください。映像では「〜という文字が表示される」「〜なテロップが流れる」などの文字表示は一切含めず、純粋な動画のみで構成してください。
- **CTA（行動喚起）:** 動画の最後には、「チャンネル登録」や「コメント」などを促すコール・トゥ・アクションを入れることを検討してください。
- **厳密なJSON形式:** 全ての出力は、必ず指定されたJSONスキーマに厳密に従ってください。

# JSONスキーマ
\`\`\`json
{
  "title": "string",
  "overall_summary": "string",
  "script": [
    {
      "scene_number": "number",
      "narration": "string",
      "visuals": "string",
      "telop": "string"
    }
  ]
}
\`\`\`

              # 各要素の説明
              - **narration**: ナレーター（または出演者）が話すセリフ
              - **visuals**: 画面に映る映像内容、カメラワーク、動きのある映像演出（テロップや文字表示は一切含めない、静止画ではなく動画を重視）
              - **telop**: 画面に表示するテロップの文字列内容

# 入力テキスト
${extractedText}`;
    }
    /**
     * LLMにリクエストを送信して台本を生成する
     * @param extractedText 抽出されたテキストコンテンツ
     * @returns 生成された台本データ
     */
    async generateScript(extractedText) {
        try {
            console.log("AI に台本生成をリクエスト中...");
            const prompt = this.generatePrompt(extractedText);
            // プロンプトの長さをチェック（トークン制限を考慮）
            if (extractedText.length > 100000) {
                console.warn("⚠️  入力テキストが長すぎます。最初の100,000文字のみを使用します。");
                extractedText = extractedText.substring(0, 100000);
            }
            const request = {
                contents: [
                    {
                        role: "user",
                        parts: [{ text: prompt }],
                    },
                ],
            };
            const response = await this.model.generateContent(request);
            if (!response.response?.candidates?.[0]?.content?.parts?.[0]?.text) {
                throw new Error("AIからの応答が期待した形式ではありません");
            }
            const responseText = response.response.candidates[0].content.parts[0].text;
            console.log("AI からの応答を受信しました");
            // JSONをパース
            let scriptData;
            try {
                scriptData = JSON.parse(responseText);
            }
            catch (parseError) {
                console.error("JSONパースエラー:", parseError);
                console.error("応答テキスト:", responseText);
                throw new Error("AIの応答をJSONとして解析できませんでした");
            }
            // データの妥当性を検証
            this.validateScriptData(scriptData);
            console.log("✅ 台本の生成が完了しました");
            return scriptData;
        }
        catch (error) {
            throw new Error(`AI台本生成中にエラーが発生しました: ${error}`);
        }
    }
    /**
     * 生成された台本データの妥当性を検証する
     * @param data 検証対象のデータ
     */
    validateScriptData(data) {
        if (!data || typeof data !== "object") {
            throw new Error("台本データが無効です: データがオブジェクトではありません");
        }
        if (typeof data.title !== "string" || data.title.length === 0) {
            throw new Error("台本データが無効です: titleが文字列ではないか、空です");
        }
        if (typeof data.overall_summary !== "string" ||
            data.overall_summary.length === 0) {
            throw new Error("台本データが無効です: overall_summaryが文字列ではないか、空です");
        }
        if (!Array.isArray(data.script) || data.script.length === 0) {
            throw new Error("台本データが無効です: scriptが配列ではないか、空です");
        }
        data.script.forEach((scene, index) => {
            if (typeof scene.scene_number !== "number") {
                throw new Error(`台本データが無効です: シーン${index + 1}のscene_numberが数値ではありません`);
            }
            if (typeof scene.narration !== "string" || scene.narration.length === 0) {
                throw new Error(`台本データが無効です: シーン${index + 1}のnarrationが文字列ではないか、空です`);
            }
            if (typeof scene.visuals !== "string" || scene.visuals.length === 0) {
                throw new Error(`台本データが無効です: シーン${index + 1}のvisualsが文字列ではないか、空です`);
            }
            if (typeof scene.telop !== "string" || scene.telop.length === 0) {
                throw new Error(`台本データが無効です: シーン${index + 1}のtelopが文字列ではないか、空です`);
            }
        });
    }
}
//# sourceMappingURL=aiClient.js.map