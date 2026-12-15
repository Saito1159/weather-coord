# 今日なに着る？ 天気×コーデ提案

都市を選ぶと、今の天気・体感気温・降水確率・風の強さから **今日のコーデ（アウター・トップス・ボトムス・持ち物）** を提案するアプリです。

- 公開URL：https://weather-coord-bay.vercel.app/
- 対応する評価：B評価

## できること（自分で考えた機能）

- 体感気温から寒さを7段階で判定して、服装を提案
- **風が強い日（30km/h以上）は1段階寒く判定**する
- **雪の日は傘ではなく滑りにくいブーツ**、雨の日は傘をすすめる
- 最高・最低気温の差が10℃以上なら「脱ぎ着しやすい羽織り」をすすめる
- 「カジュアル」「きれいめ」でコーデを切り替え
- 札幌・紋別・旭川など北海道の都市も選べる。前回選んだ都市とスタイルを覚えておく

## 使った技術・サービス

| 種類 | 使ったもの |
| --- | --- |
| フレームワーク | Next.js（App Router）/ React / TypeScript |
| テスト | Jest / React Testing Library |
| 自動化 | GitHub Actions（lint・test・build） |
| WebAPI | [Open-Meteo](https://open-meteo.com/)（天気予報、APIキー不要） |
| 公開 | Vercel |

## 設計の工夫

- **コーデを決めるロジックを `src/lib/outfit.ts` に分けた**：画面と切り離した純粋関数にしたので、テストしやすい
- **天気APIはサーバー側（Route Handler `src/app/api/weather/route.ts`）から呼ぶ**：必要なデータだけに絞って返す。同じ都市は10分キャッシュして、APIを呼びすぎないようにした
- 都市はIDで指定して、サーバー側で緯度・経度に変換する（決まった都市以外は受け付けない）
- APIが失敗したときはエラーメッセージを出す
- 保存は端末の localStorage（都市とスタイルだけ。個人情報は扱わない）

## ファイルの場所（評価の根拠）

| 条件 | 場所 |
| --- | --- |
| ロジックのテスト（8件） | `__tests__/outfit.test.ts` |
| 画面のテスト（4件） | `__tests__/WeatherCoord.test.tsx` |
| GitHub Actions | `.github/workflows/ci.yml` |
| WebAPIを使っている所 | `src/app/api/weather/route.ts`、`src/components/WeatherCoord.tsx` |

## 動かし方

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # テスト
npm run lint    # lint
npm run build   # ビルド
```

## 生成AIの利用について

このアプリのコードとREADMEの作成には生成AI（Claude）を使用しました。画像・外部フォントは使っていません（天気アイコンは端末の絵文字を表示しています）。

## 出典

- 天気データ：[Open-Meteo](https://open-meteo.com/)（CC BY 4.0）
