export type Mood = "grumpy" | "asleep" | "annoyed" | "happy";

export type ConsoleState = {
  mood: Mood;
  view: "face" | "project";
  projectIndex: number;
  lastActivity: number;
  pokes: number[];
  moodUntil: number | null;
  viewUntil: number | null;
};

export type ConsoleEvent = {
  type: "activity" | "poke" | "next" | "prev" | "emailCopied" | "tick";
  now: number;
};

const SLEEP_AFTER = 20_000;
const POKE_WINDOW = 3_000;
const POKES_TO_ANNOY = 5;
const ANNOYED_FOR = 1_500;
const HAPPY_FOR = 2_000;
const SHOW_PROJECT_FOR = 4_000;

export function initialState(now: number, mood: Mood = "grumpy"): ConsoleState {
  return { mood, view: "face", projectIndex: 0, lastActivity: now, pokes: [], moodUntil: null, viewUntil: null };
}

function tick(s: ConsoleState, now: number): ConsoleState {
  let next = s;
  if (s.moodUntil !== null && now >= s.moodUntil) next = { ...next, mood: "grumpy", moodUntil: null };
  if (s.viewUntil !== null && now >= s.viewUntil) next = { ...next, view: "face", viewUntil: null };
  if (next.mood === "grumpy" && now - s.lastActivity >= SLEEP_AFTER) next = { ...next, mood: "asleep" };
  return next;
}

export function reduce(s: ConsoleState, { type, now }: ConsoleEvent, projectCount: number): ConsoleState {
  if (type === "tick") return tick(s, now);

  const awake: ConsoleState = { ...s, lastActivity: now, mood: s.mood === "asleep" ? "grumpy" : s.mood };
  switch (type) {
    case "activity":
      return awake;
    case "poke": {
      const pokes = [...s.pokes.filter((t) => now - t < POKE_WINDOW), now];
      return pokes.length >= POKES_TO_ANNOY
        ? { ...awake, mood: "annoyed", moodUntil: now + ANNOYED_FOR, pokes: [] }
        : { ...awake, pokes };
    }
    case "next":
    case "prev": {
      const step = type === "next" ? 1 : projectCount - 1;
      return {
        ...awake,
        projectIndex: (s.projectIndex + step) % projectCount,
        view: "project",
        viewUntil: now + SHOW_PROJECT_FOR,
      };
    }
    case "emailCopied":
      return { ...awake, mood: "happy", moodUntil: now + HAPPY_FOR };
  }
}
