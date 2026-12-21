"use client";
import { useEffect } from "react";
import { startSmoothScroll, useFrameLoop, useReducedMotion } from "./scroll";

export function SmoothScroll() {
  const reduced = useReducedMotion();
  useFrameLoop(() => {});
  useEffect(() => (reduced ? undefined : startSmoothScroll()), [reduced]);
  return null;
}
