import { coldLevel, findCity, suggestOutfit, weatherLabel, type WeatherInput } from "@/lib/outfit";

const mild: WeatherInput = { feelsLike: 17, min: 12, max: 19, rainProb: 0, wind: 5, code: 1 };

describe("ロジックのテスト", () => {
  test("coldLevel: 体感気温で寒さレベルが決まる", () => {
    expect(coldLevel(28)).toBe(0);
    expect(coldLevel(17)).toBe(2);
    expect(coldLevel(-5)).toBe(6);
  });

  test("coldLevel: 風が強いと1段階寒く判定する", () => {
    expect(coldLevel(17, 35)).toBe(3);
    expect(coldLevel(-5, 40)).toBe(6); // 最大は6のまま
  });

  test("weatherLabel: 天気コードを日本語にできる", () => {
    expect(weatherLabel(0).text).toBe("快晴");
    expect(weatherLabel(73).text).toBe("雪");
    expect(weatherLabel(63).text).toBe("雨");
  });

  test("雨の確率が高いと傘が持ち物に入る", () => {
    const o = suggestOutfit({ ...mild, rainProb: 70, code: 61 });
    expect(o.items).toContain("傘");
  });

  test("雪の日は傘ではなくブーツをすすめる", () => {
    const o = suggestOutfit({ ...mild, feelsLike: -8, rainProb: 80, code: 73 });
    expect(o.items).toContain("滑りにくいブーツ");
    expect(o.items).not.toContain("傘");
    expect(o.level).toBe(6);
  });

  test("スタイルでアウターが変わる", () => {
    const cold = { ...mild, feelsLike: 3 };
    expect(suggestOutfit(cold, "casual").outer).toBe("ダウンジャケット");
    expect(suggestOutfit(cold, "kireime").outer).toBe("チェスターコート（厚手）");
  });

  test("気温差が大きいと羽織りをすすめる", () => {
    const o = suggestOutfit({ ...mild, min: 5, max: 18 });
    expect(o.items).toContain("脱ぎ着しやすい羽織り");
  });

  test("findCity: IDで都市を探せる", () => {
    expect(findCity("sapporo")?.name).toBe("札幌");
    expect(findCity("unknown")).toBeUndefined();
  });
});
