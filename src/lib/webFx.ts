"use client";

type ShootFn = (targetX: number, targetY: number) => void;

let shootFn: ShootFn | null = null;

export function registerShootWeb(fn: ShootFn | null): void {
  shootFn = fn;
}

export function shootWebAt(x: number, y: number): void {
  shootFn?.(x, y);
}
