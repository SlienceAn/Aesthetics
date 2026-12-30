"use client";

import { useSyncExternalStore } from "react";

// 已到訪的文明只存在這個瀏覽器，換裝置不會同步
const KEY = "visited-civilizations";
const EMPTY: string[] = [];
const listeners = new Set<() => void>();

let cachedRaw: string | null = null;
let cached: string[] = EMPTY;

function read(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cached; // 瀏覽器封鎖儲存空間時，只保留到離開頁面
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      const value: unknown = JSON.parse(raw ?? "[]");
      cached = Array.isArray(value) ? value.filter((v) => typeof v === "string") : EMPTY;
    } catch {
      cached = EMPTY;
    }
  }
  return cached;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function toggleVisited(slug: string) {
  const current = read();
  const next = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug];
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    cached = next;
  }
  listeners.forEach((listener) => listener());
}

export const useVisited = () => useSyncExternalStore(subscribe, read, () => EMPTY);
