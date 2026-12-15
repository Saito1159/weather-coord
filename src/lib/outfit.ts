// 天気からコーデを決めるロジック（画面に依存しない純粋関数だけを置く）

export type City = { id: string; name: string; lat: number; lon: number };

export const CITIES: City[] = [
  { id: "sapporo", name: "札幌", lat: 43.0618, lon: 141.3545 },
  { id: "monbetsu", name: "紋別", lat: 44.3564, lon: 143.3544 },
  { id: "asahikawa", name: "旭川", lat: 43.7706, lon: 142.365 },
  { id: "tokyo", name: "東京", lat: 35.6895, lon: 139.6917 },
  { id: "osaka", name: "大阪", lat: 34.6937, lon: 135.5023 },
  { id: "fukuoka", name: "福岡", lat: 33.5904, lon: 130.4017 },
  { id: "naha", name: "那覇", lat: 26.2124, lon: 127.6809 },
];

export function findCity(id: string | null | undefined): City | undefined {
  return CITIES.find((c) => c.id === id);
}

export type Style = "casual" | "kireime";

export type WeatherInput = {
  feelsLike: number; // 体感気温（℃）
  min: number; // 最低気温（℃）
  max: number; // 最高気温（℃）
  rainProb: number; // 降水確率（%）
  wind: number; // 風速（km/h）
  code: number; // 天気コード（WMO）
};

export type Outfit = {
  level: number; // 0（暑い）〜 6（極寒）
  levelName: string;
  tops: string;
  outer: string;
  bottoms: string;
  items: string[]; // 持ち物・小物
  advice: string; // ひとこと
};

/** WMOの天気コードを日本語にする */
export function weatherLabel(code: number): { text: string; emoji: string } {
  if (code === 0) return { text: "快晴", emoji: "☀️" };
  if (code <= 2) return { text: "晴れ", emoji: "🌤️" };
  if (code === 3) return { text: "くもり", emoji: "☁️" };
  if (code === 45 || code === 48) return { text: "霧", emoji: "🌫️" };
  if (code >= 51 && code <= 67) return { text: "雨", emoji: "🌧️" };
  if (code >= 71 && code <= 77) return { text: "雪", emoji: "❄️" };
  if (code >= 80 && code <= 82) return { text: "にわか雨", emoji: "🌦️" };
  if (code === 85 || code === 86) return { text: "にわか雪", emoji: "🌨️" };
  if (code >= 95) return { text: "雷雨", emoji: "⛈️" };
  return { text: "不明", emoji: "❔" };
}

export function isSnow(code: number): boolean {
  return (code >= 71 && code <= 77) || code === 85 || code === 86;
}

/** 体感気温から寒さレベル（0〜6）を決める。風が強いと1段階寒く見る */
export function coldLevel(feelsLike: number, wind = 0): number {
  const thresholds = [25, 20, 15, 10, 5, 0]; // これ以上ならそのレベル
  let level = thresholds.findIndex((t) => feelsLike >= t);
  if (level === -1) level = 6;
  if (wind >= 30) level = Math.min(6, level + 1);
  return level;
}

const LEVEL_NAMES = ["暑い", "あたたかい", "ちょうどいい", "肌寒い", "寒い", "かなり寒い", "極寒"];

const CLOTHES: Record<Style, { tops: string; outer: string; bottoms: string }[]> = {
  casual: [
    { tops: "半袖Tシャツ", outer: "なし", bottoms: "ショーツ or 薄手パンツ" },
    { tops: "半袖Tシャツ＋薄手シャツ", outer: "なし", bottoms: "デニム" },
    { tops: "長袖Tシャツ", outer: "薄手のシャツジャケット", bottoms: "デニム" },
    { tops: "スウェット・パーカー", outer: "ブルゾン", bottoms: "デニム" },
    { tops: "ニット", outer: "中綿ジャケット", bottoms: "厚手のパンツ" },
    { tops: "ニット＋ヒートテック", outer: "ダウンジャケット", bottoms: "厚手のパンツ" },
    { tops: "ニット＋厚手のインナー", outer: "ロング丈ダウン", bottoms: "裏起毛パンツ" },
  ],
  kireime: [
    { tops: "半袖シャツ・ポロシャツ", outer: "なし", bottoms: "スラックス（薄手）" },
    { tops: "長袖シャツ（腕まくり）", outer: "なし", bottoms: "スラックス" },
    { tops: "シャツ", outer: "テーラードジャケット", bottoms: "スラックス" },
    { tops: "シャツ＋薄手ニット", outer: "ジャケット", bottoms: "スラックス" },
    { tops: "タートルネックニット", outer: "ステンカラーコート", bottoms: "ウールスラックス" },
    { tops: "ニット＋ヒートテック", outer: "チェスターコート（厚手）", bottoms: "ウールスラックス" },
    { tops: "ニット＋厚手のインナー", outer: "ウールの厚手コート＋マフラー", bottoms: "ウールスラックス＋タイツ" },
  ],
};

/** 天気とスタイルからコーデを提案する */
export function suggestOutfit(w: WeatherInput, style: Style = "casual"): Outfit {
  const level = coldLevel(w.feelsLike, w.wind);
  const base = CLOTHES[style][level];
  const items: string[] = [];

  const snow = isSnow(w.code);
  if (snow) items.push("滑りにくいブーツ");
  if (w.rainProb >= 50 && !snow) items.push("傘");
  else if (w.rainProb >= 30 && !snow) items.push("折りたたみ傘");
  if (level >= 5) items.push("手袋", "ニット帽");
  if (level >= 4 && level < 5) items.push("マフラー");
  if (w.max - w.min >= 10) items.push("脱ぎ着しやすい羽織り");
  if (level === 0 && w.rainProb < 30) items.push("帽子・日焼け止め");

  let advice = `今日は「${LEVEL_NAMES[level]}」くらい。`;
  if (snow) advice += "雪だから足元優先で！";
  else if (w.rainProb >= 50) advice += "雨の可能性高め、濡れてもいい靴で。";
  else if (w.wind >= 30) advice += "風が強いから体感はもっと寒いよ。";
  else if (w.max - w.min >= 10) advice += "朝晩と昼の気温差が大きいから重ね着がおすすめ。";
  else advice += "いい感じの日！好きな服でいこう。";

  return { level, levelName: LEVEL_NAMES[level], ...base, items, advice };
}
