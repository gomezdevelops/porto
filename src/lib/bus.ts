"use client";

export type BusEvent =
  | "open-cmdk"
  | "close-cmdk"
  | "toggle-cmdk"
  | "open-snake"
  | "toggle-matrix"
  | "matrix-on"
  | "matrix-off"
  | "dev-mode-on"
  | "toggle-dev-comments"
  | "scroll-to"
  | "launch-confetti"
  | "web-launch"
  | "sense-flash"
  | "toggle-wanted-poster";

export function emit<T = undefined>(name: BusEvent, detail?: T): void {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

export function on<T = undefined>(name: BusEvent, handler: (detail: T) => void): () => void {
  const listener = (e: Event) => handler((e as CustomEvent<T>).detail);
  window.addEventListener(name, listener as EventListener);
  return () => window.removeEventListener(name, listener as EventListener);
}
