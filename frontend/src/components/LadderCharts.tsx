import type { ReactNode } from "react";
import { MIN_GAMES, centeredScale, count, percent } from "@/lib/ladder";
import styles from "./LadderCharts.module.css";

/** 滑過或聚焦上層的 .hasTip 時顯示。align 是提示框對齊的一側，避免超出畫面。 */
export function Tip({ children, align }: { children: ReactNode; align: "start" | "end" }) {
  return (
    <span className={styles.tip} data-align={align}>
      {children}
    </span>
  );
}

/** 從 50% 往右是贏多，往左是輸多。 */
export function WinRateBar({ rate, extent }: { rate: number; extent: number }) {
  const width = `${(Math.abs(rate - 0.5) / extent) * 50}%`;
  return (
    <span className={styles.bar} aria-hidden="true">
      <span data-side={rate < 0.5 ? "loss" : "win"} style={{ width }} />
    </span>
  );
}

export function GridLines({ scale }: { scale: ReturnType<typeof centeredScale> }) {
  return scale.ticks.map((tick) => (
    <span
      key={tick.toFixed(2)}
      className={styles.gridLine}
      data-middle={Math.abs(tick - 0.5) < 0.001}
      style={{ top: `${scale.position(tick)}%` }}
      aria-hidden="true"
    >
      <span>{Math.round(tick * 100)}%</span>
    </span>
  ));
}

export type RatePoint = {
  /** 軸上的文字 */
  label: string;
  /** 提示框的標題 */
  title: string;
  rate: number;
  margin: number;
  games: number;
};

/** 勝率與誤差範圍；line 為 true 時連成走勢線。 */
export function RateChart({ points, line = false }: { points: RatePoint[]; line?: boolean }) {
  const extent = Math.max(0.03, ...points.map((p) => Math.abs(p.rate - 0.5) + p.margin)) * 1.08;
  const scale = centeredScale(extent);
  const x = (index: number) => ((index + 0.5) / points.length) * 100;
  const path = (value: (p: RatePoint) => number) =>
    points.map((p, i) => `${x(i)} ${scale.position(value(p))}`);

  return (
    <div className={styles.chart}>
      <div className={styles.plot}>
        <GridLines scale={scale} />
        {line && (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path
              className={styles.band}
              d={`M${[...path((p) => p.rate + p.margin), ...path((p) => p.rate - p.margin).reverse()].join("L")}Z`}
            />
            <path className={styles.line} d={`M${path((p) => p.rate).join("L")}`} />
          </svg>
        )}
        <ul className={styles.points}>
          {points.map((p, index) => {
            const top = scale.position(p.rate);
            return (
              <li key={p.title} className={styles.hasTip} tabIndex={0}>
                {!line && (
                  <span
                    className={styles.error}
                    style={{
                      top: `${scale.position(p.rate + p.margin)}%`,
                      bottom: `${100 - scale.position(p.rate - p.margin)}%`,
                    }}
                  />
                )}
                <span className={styles.dot} data-small={line} style={{ top: `${top}%` }} />
                <Tip align={index < points.length / 2 ? "start" : "end"}>
                  <strong>{p.title}</strong>
                  勝率 {percent(p.rate)}（±{percent(p.margin)}）
                  <br />
                  {count(p.games)} 場
                </Tip>
              </li>
            );
          })}
        </ul>
      </div>
      <div className={styles.axis} data-sparse={line} aria-hidden="true">
        {points.map((p) => (
          <span key={p.title}>{p.label}</span>
        ))}
      </div>
    </div>
  );
}

/** 文明速覽用的小長條圖，中線是 50%。 */
export function MiniRates({ points }: { points: Pick<RatePoint, "label" | "rate" | "games">[] }) {
  const extent = Math.max(0.01, ...points.map((p) => Math.abs(p.rate - 0.5)));
  return (
    <ul className={styles.mini}>
      {points.map(({ label, rate, games }) => (
        <li key={label} data-few={games < MIN_GAMES}>
          <span className={styles.miniPlot} data-side={rate < 0.5 ? "loss" : "win"}>
            <span
              className={styles.miniBar}
              style={{ height: `${(Math.abs(rate - 0.5) / extent) * 2.125}rem` }}
            />
            <strong>{percent(rate)}</strong>
          </span>
          <span className={styles.miniLabel}>{label}</span>
        </li>
      ))}
    </ul>
  );
}

export function LadderSource({ from, to }: { from: string; to: string }) {
  return (
    <p className={styles.source}>
      資料來源：<a href="https://aoestats.io/">aoestats.io</a>
      ，隨機地圖排名賽，{from}～{to}，不含同文明對戰。
    </p>
  );
}
