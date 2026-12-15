// 天気API（Open-Meteo）をサーバー側で呼んで、必要なデータだけ返す Route Handler
// https://open-meteo.com/
import { findCity } from "@/lib/outfit";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = findCity(searchParams.get("city"));
  if (!city) {
    return Response.json({ error: "都市が見つかりません" }, { status: 400 });
  }

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(city.lat));
  url.searchParams.set("longitude", String(city.lon));
  url.searchParams.set("current", "temperature_2m,apparent_temperature,weather_code,wind_speed_10m");
  url.searchParams.set("daily", "temperature_2m_max,temperature_2m_min,precipitation_probability_max");
  url.searchParams.set("timezone", "Asia/Tokyo");
  url.searchParams.set("forecast_days", "1");

  try {
    // 同じ都市は10分間キャッシュして、APIを呼びすぎないようにする
    const res = await fetch(url, { next: { revalidate: 600 } });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const d = await res.json();
    return Response.json({
      city: city.name,
      temp: d.current.temperature_2m,
      feelsLike: d.current.apparent_temperature,
      code: d.current.weather_code,
      wind: d.current.wind_speed_10m,
      max: d.daily.temperature_2m_max[0],
      min: d.daily.temperature_2m_min[0],
      rainProb: d.daily.precipitation_probability_max[0] ?? 0,
    });
  } catch {
    return Response.json({ error: "天気を取得できませんでした" }, { status: 502 });
  }
}
