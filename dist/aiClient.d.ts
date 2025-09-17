import { ScriptSchema } from "./types.js";
/**
 * AIClient クラス
 * Vertex AI SDKを使用してLLMにリクエストを送信し、台本を生成する
 */
export declare class AIClient {
    private vertexAI;
    private model;
    constructor();
    /**
     * プロンプトを生成する
     * @param extractedText 抽出されたテキストコンテンツ
     * @returns LLMへの入力プロンプト
     */
    private generatePrompt;
    /**
     * LLMにリクエストを送信して台本を生成する
     * @param extractedText 抽出されたテキストコンテンツ
     * @returns 生成された台本データ
     */
    generateScript(extractedText: string): Promise<ScriptSchema>;
    /**
     * 生成された台本データの妥当性を検証する
     * @param data 検証対象のデータ
     */
    private validateScriptData;
}
//# sourceMappingURL=aiClient.d.ts.map