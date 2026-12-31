"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { Place } from "@/types";
import styles from "./WonderMap.module.css";

type Props = {
  title: string;
  location: string;
  /** 地圖上的地名與座標 */
  wonder: Place;
  note?: string;
  places: Place[];
};

const INITIAL_ZOOM = 4.28; // 每 1 度經緯度的像素
const ZOOM_STEP = 1.6;
const MIN_ZOOM = INITIAL_ZOOM / ZOOM_STEP ** 2;
const MAX_ZOOM = INITIAL_ZOOM * ZOOM_STEP ** 4;
const MIN_DISTANCE = 24; // 太靠近奇觀的地點會重疊，放大後才顯示

/** 等距長方投影的世界地圖（public/images/world.svg），經緯度可直接換算成位置。 */
export function WonderMap({ title, location, wonder, note, places }: Props) {
  const [zoom, setZoom] = useState(INITIAL_ZOOM);
  const [center, setCenter] = useState({ lat: wonder.lat, lon: wonder.lon });
  const drag = useRef<{ x: number; y: number } | null>(null);

  const position = ({ lat, lon }: { lat: number; lon: number }) => ({
    left: (lon + 180) * zoom,
    top: (90 - lat) * zoom,
  });
  const origin = position(center);
  const visiblePlaces = places.filter(
    (p) => Math.hypot(p.lat - wonder.lat, p.lon - wonder.lon) * zoom >= MIN_DISTANCE,
  );

  function onPointerMove(e: React.PointerEvent) {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    drag.current = { x: e.clientX, y: e.clientY };
    setCenter(({ lat, lon }) => ({
      lat: Math.min(85, Math.max(-85, lat + dy / zoom)),
      lon: Math.min(180, Math.max(-180, lon - dx / zoom)),
    }));
  }

  return (
    <section className={styles.card} aria-labelledby="map-title">
      <div className={styles.head}>
        <h2 id="map-title">奇觀位置</h2>
        {places.some((p) => p.href) && <span>鄰近奇觀可點</span>}
      </div>
      <div
        className={styles.map}
        onPointerDown={(e) => {
          if ((e.target as Element).closest("a, button")) return;
          drag.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={onPointerMove}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <div
          className={styles.world}
          style={{
            width: 360 * zoom,
            height: 180 * zoom,
            transform: `translate(${-origin.left}px, ${-origin.top}px)`,
          }}
        >
          {visiblePlaces.map((p) => (
            <span key={p.name} className={styles.place} style={position(p)}>
              {p.href ? <Link href={p.href}>{p.name}</Link> : p.name}
            </span>
          ))}
          <strong className={styles.wonder} style={position(wonder)}>
            {wonder.name}
          </strong>
        </div>
        <p className={styles.label}>
          <strong>{title}</strong>
          {location}
        </p>
        <button
          type="button"
          className={styles.reset}
          onClick={() => {
            setZoom(INITIAL_ZOOM);
            setCenter({ lat: wonder.lat, lon: wonder.lon });
          }}
        >
          ⌂ 回到奇觀
        </button>
        <div className={styles.zoom}>
          <button
            type="button"
            aria-label="放大"
            disabled={zoom * ZOOM_STEP > MAX_ZOOM * 1.01}
            onClick={() => setZoom(zoom * ZOOM_STEP)}
          >
            ＋
          </button>
          <button
            type="button"
            aria-label="縮小"
            disabled={zoom / ZOOM_STEP < MIN_ZOOM * 0.99}
            onClick={() => setZoom(zoom / ZOOM_STEP)}
          >
            −
          </button>
        </div>
      </div>
      <p className={styles.note}>
        座標 {formatDegrees(wonder.lon, "E", "W")}, {formatDegrees(wonder.lat, "N", "S")}
        {note && ` · ${note}`}
      </p>
    </section>
  );
}

/** 還沒有座標時的內容 */
export function WonderMapPlaceholder() {
  return (
    <section className={styles.card} aria-labelledby="map-title">
      <div className={styles.head}>
        <h2 id="map-title">奇觀位置</h2>
      </div>
      <p className={styles.empty}>整理中</p>
    </section>
  );
}

const formatDegrees = (value: number, positive: string, negative: string) =>
  `${Math.abs(value).toFixed(2)}°${value < 0 ? negative : positive}`;
