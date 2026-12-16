import { getBoardSize, type GameSettings } from "./settings";

type BoardSize = GameSettings["boardSize"];

export interface Score {
  name: string;
  moves: number;
  seconds: number;
}

const LIMIT: number = 5;
const SECONDS_PER_MINUTE: number = 60;
const DIALOG: HTMLDialogElement = document.querySelector<HTMLDialogElement>(".highscores")!;
const SIZE: HTMLSelectElement = document.querySelector<HTMLSelectElement>("#score-size")!;
const ROWS: HTMLElement = DIALOG.querySelector("tbody")!;
const SESSION: Map<string, Score[]> = new Map();
const STORAGE_KEY: string = "memory.solo.";
const BEST_TIMES: Map<string, number> = new Map();

/**
 * Reads the fastest solo round, even if it is outside the top five.
 *
 * @param size - The selected board size.
 * @returns The fastest time in seconds, or null if no time is available.
 */
export function bestTime(size: BoardSize): number | null {
  const CACHED: number | undefined = BEST_TIMES.get(size);
  if (CACHED !== undefined) return CACHED;
  try {
    const VALUE: string | null = localStorage.getItem(STORAGE_KEY + size + ".time");
    if (VALUE && /^\d+$/.test(VALUE)) return Number(VALUE);
  } catch {
    return null;
  }
  return null;
}

/**
 * Formats the game clock in minutes and seconds.
 *
 * @param seconds - Full seconds since the first card was opened.
 * @returns The time as text, for example 02:05.
 */
export function formatTime(seconds: number): string {
  const MINUTES: number = Math.floor(seconds / SECONDS_PER_MINUTE);
  const REST: number = seconds % SECONDS_PER_MINUTE;
  return String(MINUTES).padStart(2, "0") + ":" + String(REST).padStart(2, "0");
}

/**
 * Checks a saved score before showing it.
 *
 * @param entry - A value read from the browser.
 * @returns True if the name, moves and time are valid.
 */
function isScore(entry: unknown): entry is Score {
  if (!entry || typeof entry !== "object") return false;
  return "name" in entry && typeof entry.name === "string" &&
    "moves" in entry && typeof entry.moves === "number" && Number.isSafeInteger(entry.moves) &&
    "seconds" in entry && typeof entry.seconds === "number" && Number.isSafeInteger(entry.seconds) &&
    entry.moves > 0 && entry.seconds >= 0;
}

/**
 * Reads the scores for one board size.
 *
 * @param size - The board size, for example 4x4.
 * @returns The valid scores, or an empty list if none are available.
 */
function readScores(size: string): Score[] {
  const TEMPORARY: Score[] | undefined = SESSION.get(size);
  if (TEMPORARY) return TEMPORARY;
  try {
    const DATA: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY + size) ?? "[]");
    if (Array.isArray(DATA)) return DATA.filter(isScore);
  } catch {
    // Storage may be blocked or the saved data may be broken.
  }
  return [];
}

/**
 * Ranks fewer moves first. Time breaks a tie.
 *
 * @param first - The first score to compare.
 * @param second - The second score to compare.
 * @returns A negative number if the first score wins, a positive number if the second wins, or zero for a tie.
 */
function compareScores(first: Score, second: Score): number {
  if (first.moves !== second.moves) return first.moves - second.moves;
  return first.seconds - second.seconds;
}

/**
 * Keeps the five best scores for this board size.
 *
 * @param size - The size used in the finished round.
 * @param entry - The finished solo round.
 */
export function saveScore(size: BoardSize, entry: Score): void {
  const SCORES: Score[] = [...readScores(size), entry];
  const BEST: Score[] = SCORES.sort(compareScores).slice(0, LIMIT);
  const FASTEST: number = Math.min(entry.seconds, bestTime(size) ?? entry.seconds);
  BEST_TIMES.set(size, FASTEST);
  try {
    localStorage.setItem(STORAGE_KEY + size, JSON.stringify(BEST));
    localStorage.setItem(STORAGE_KEY + size + ".time", String(FASTEST));
    SESSION.delete(size);
  } catch {
    SESSION.set(size, BEST);
  }
  document.getElementById("storage-warning")!.hidden = !SESSION.has(size);
}

/**
 * Adds one row to the highscore table.
 *
 * @param score - The player's saved result.
 * @param index - The position in the sorted list, starting at zero.
 */
function addRow(score: Score, index: number): void {
  const ROW: HTMLTableRowElement = document.createElement("tr");
  ROW.insertCell().textContent = String(index + 1);
  ROW.insertCell().textContent = score.name;
  ROW.insertCell().textContent = String(score.moves);
  ROW.insertCell().textContent = formatTime(score.seconds);
  ROWS.append(ROW);
}

/** Shows the top five for the selected board size. */
function showScores(): void {
  const SCORES: Score[] = readScores(SIZE.value).sort(compareScores).slice(0, LIMIT);
  ROWS.replaceChildren();
  SCORES.forEach(addRow);
  DIALOG.querySelector<HTMLElement>(".highscores__empty")!.hidden = SCORES.length > 0;
  DIALOG.querySelector<HTMLElement>(".highscores__note")!.textContent = SESSION.has(SIZE.value)
    ? "Temporary scores · Available until you reload this page"
    : "Single player · Saved in this browser";
}

/** Opens the list for the current board size. */
function openHighscores(): void {
  SIZE.value = getBoardSize();
  showScores();
  DIALOG.showModal();
}

/** Connects both highscore buttons and the board size menu. */
export function initHighscores(): void {
  document.querySelectorAll(".scores-link").forEach(button => {
    button.addEventListener("click", openHighscores);
  });
  SIZE.addEventListener("change", showScores);
}
