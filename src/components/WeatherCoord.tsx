"use client";

import { useEffect, useState } from "react";
import { CITIES, suggestOutfit, weatherLabel, type Style } from "@/lib/outfit";

type Weather = {
  city: string;
  temp: number;
  feelsLike: number;
  code: number;
  wind: number;
  max: number;
  min: number;
  rainProb: number;
};

const STORAGE_KEY = "weather-coord:settings";

export default function WeatherCoord() {
  const [cityId, setCityId] = useState("sapporo");
  const [style, setStyle] = useState<Style>("casual");
  const [weather, setWeather] = useState<Weather | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [loaded, setLoaded] = useState(false);

  // 前回選んだ都市とスタイルを読み込む
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
      if (saved.cityId) setCityId(saved.cityId);
      if (saved.style) setStyle(saved.style);
    } catch {
      /* 読めなければ初期値のまま */
    }
    setLoaded(true);
  }, []);

  // 設定を保存する
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ cityId, style }));
    } catch {
      /* 保存できなくても動かす */
    }
  }, [cityId, style, loaded]);

  // 天気APIを呼ぶ
  useEffect(() => {
    if (!loaded) return;
    let cancelled = false;
    setStatus("loading");
    fetch(`/api/weather?city=${cityId}`)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        if (d.error) {
          setStatus("error");
        } else {
          setWeather(d);
          setStatus("ok");
        }
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, [cityId, loaded]);

  const outfit = weather ? suggestOutfit(weather, style) : null;
  const label = weather ? weatherLabel(weather.code) : null;

  return (
    <main className="wrap">
      <h1>今日なに着る？</h1>
      <p className="lead">天気と体感気温から、今日のコーデを提案するよ。</p>

      <section className="card controls">
        <label>
          都市
          <select value={cityId} onChange={(e) => setCityId(e.target.value)} aria-label="都市">
            {CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <div className="toggle" role="group" aria-label="スタイル">
          <button className={style === "casual" ? "on" : ""} onClick={() => setStyle("casual")} aria-pressed={style === "casual"}>
            カジュアル
          </button>
          <button className={style === "kireime" ? "on" : ""} onClick={() => setStyle("kireime")} aria-pressed={style === "kireime"}>
            きれいめ
          </button>
        </div>
      </section>

      {status === "loading" && <p className="note">天気を読み込み中…</p>}
      {status === "error" && (
        <p role="alert" className="error">
          天気を取得できませんでした。少し待ってからもう一度開いてね。
        </p>
      )}

      {status === "ok" && weather && outfit && label && (
        <>
          <section className="card weather">
            <div className="big">
              <span className="emoji">{label.emoji}</span>
              <div>
                <p className="city">{weather.city}</p>
                <p className="temp" data-testid="temp">
                  {Math.round(weather.temp)}℃
                </p>
                <p className="sub">
                  {label.text}／体感 {Math.round(weather.feelsLike)}℃
                </p>
              </div>
            </div>
            <ul className="stats">
              <li>最高 {Math.round(weather.max)}℃</li>
              <li>最低 {Math.round(weather.min)}℃</li>
              <li>降水確率 {weather.rainProb}%</li>
              <li>風 {Math.round(weather.wind)}km/h</li>
            </ul>
          </section>

          <section className="card">
            <h2>
              今日のコーデ <span className="badge">{outfit.levelName}</span>
            </h2>
            <table>
              <tbody>
                <tr>
                  <th>アウター</th>
                  <td data-testid="outer">{outfit.outer}</td>
                </tr>
                <tr>
                  <th>トップス</th>
                  <td>{outfit.tops}</td>
                </tr>
                <tr>
                  <th>ボトムス</th>
                  <td>{outfit.bottoms}</td>
                </tr>
              </tbody>
            </table>
            {outfit.items.length > 0 && (
              <p className="items">
                持ち物：
                {outfit.items.map((i) => (
                  <span key={i} className="chip">
                    {i}
                  </span>
                ))}
              </p>
            )}
            <p className="advice">{outfit.advice}</p>
          </section>
        </>
      )}

      <p className="note">天気データ：Open-Meteo（open-meteo.com）。提案は目安だよ。</p>
    </main>
  );
}
