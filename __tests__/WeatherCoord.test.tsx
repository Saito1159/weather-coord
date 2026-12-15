import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import WeatherCoord from "@/components/WeatherCoord";

const sapporoSnow = {
  city: "札幌",
  temp: -3,
  feelsLike: -8,
  code: 73,
  wind: 10,
  max: -1,
  min: -6,
  rainProb: 80,
};

beforeEach(() => {
  localStorage.clear();
});

// 天気APIはテストでは偽物を返す
function mockFetch(body: object) {
  const fn = jest.fn().mockResolvedValue({ json: () => Promise.resolve(body) });
  global.fetch = fn as jest.Mock;
  return fn;
}

describe("画面のテスト", () => {
  test("天気とコーデが表示される", async () => {
    mockFetch(sapporoSnow);
    render(<WeatherCoord />);
    expect(await screen.findByTestId("temp")).toHaveTextContent("-3℃");
    expect(screen.getByText(/雪／体感 -8℃/)).toBeInTheDocument();
    expect(screen.getByTestId("outer")).toHaveTextContent("ロング丈ダウン");
    expect(screen.getByText("滑りにくいブーツ")).toBeInTheDocument();
  });

  test("きれいめを押すとアウターが変わる", async () => {
    mockFetch(sapporoSnow);
    const user = userEvent.setup();
    render(<WeatherCoord />);
    await screen.findByTestId("temp");
    await user.click(screen.getByRole("button", { name: "きれいめ" }));
    expect(screen.getByTestId("outer")).toHaveTextContent("ウールの厚手コート");
  });

  test("都市を変えるとそのIDでAPIを呼ぶ", async () => {
    const fn = mockFetch(sapporoSnow);
    const user = userEvent.setup();
    render(<WeatherCoord />);
    await screen.findByTestId("temp");
    await user.selectOptions(screen.getByLabelText("都市"), "tokyo");
    expect(fn).toHaveBeenLastCalledWith("/api/weather?city=tokyo");
  });

  test("APIがエラーならエラーメッセージが出る", async () => {
    mockFetch({ error: "天気を取得できませんでした" });
    render(<WeatherCoord />);
    expect(await screen.findByRole("alert")).toHaveTextContent("天気を取得できませんでした");
  });
});
