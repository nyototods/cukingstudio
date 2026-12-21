"use client";
import { useCallback, useEffect, useReducer } from "react";
import { initialState, reduce, type ConsoleEvent, type ConsoleState, type Mood } from "./state";

export type Send = (type: ConsoleEvent["type"]) => void;

export function useConsole(projectCount: number, mood: Mood = "grumpy"): { state: ConsoleState; send: Send } {
  const [state, dispatch] = useReducer(
    (s: ConsoleState, e: ConsoleEvent) => reduce(s, e, projectCount),
    undefined,
    () => initialState(0, mood),
  );
  const send = useCallback<Send>((type) => dispatch({ type, now: performance.now() }), []);

  useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden) send("tick");
    }, 250);
    return () => clearInterval(id);
  }, [send]);

  return { state, send };
}
