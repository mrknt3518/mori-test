/**
 * YouTubeショート動画の台本データを表現するための型定義
 */
export interface ScriptScene {
    /** シーン番号 */
    scene_number: number;
    /** ナレーション（セリフ） */
    narration: string;
    /** 映像イメージ（使用素材や演出の指示） */
    visuals: string;
    /** テロップ文字列 */
    telop: string;
}
export interface ScriptSchema {
    /** 動画のタイトル */
    title: string;
    /** 全体の要約 */
    overall_summary: string;
    /** シーンごとの台本 */
    script: ScriptScene[];
}
/**
 * コマンドライン引数の型定義
 */
export interface CommandLineArgs {
    /** 解析対象のURL */
    url: string;
    /** JSONファイル出力パス（オプション） */
    output?: string;
}
//# sourceMappingURL=types.d.ts.map