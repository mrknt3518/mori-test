/**
 * HTMLExtractor クラス
 * 指定されたURLからコンテンツを取得し、クリーンなテキストを抽出する
 */
export declare class HTMLExtractor {
    /**
     * 指定されたURLからBodyのHTML要素を抽出する
     * @param url 対象のURL
     * @returns Body要素のHTML
     */
    static extractBodyHtmlFromUrl(url: string): Promise<string>;
    /**
     * 指定されたURLからBodyコンテンツのテキストを抽出する
     * @param url 対象のURL
     * @returns クリーンなテキストコンテンツ
     */
    static extractTextFromUrl(url: string): Promise<string>;
    /**
     * node-fetchを使用したフォールバック機能
     * @param url 対象のURL
     * @returns クリーンなテキストコンテンツ
     */
    private static extractTextWithFetch;
    /**
     * HTMLからクリーンなテキストを抽出する
     * @param htmlContent HTML文字列
     * @returns クリーンなテキスト
     */
    private static extractCleanText;
    /**
     * テキストをクリーニングする
     * @param text 生のテキスト
     * @returns クリーニング後のテキスト
     */
    private static cleanText;
}
//# sourceMappingURL=htmlExtractor.d.ts.map