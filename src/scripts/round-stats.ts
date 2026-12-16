import { bestTime, formatTime, saveScore } from "./highscores";
import { CARD_COUNTS, moveLimit, type GameSettings } from "./settings";

type Player = GameSettings["player"];
const SECOND_MS: number = 1000;
const LIVE: HTMLElement = document.getElementById("live-stats")!;
const RESULT: HTMLElement = document.getElementById("result-stats")!;
const CLOCK: HTMLTimeElement = LIVE.querySelector("time")!;
let boardSize: GameSettings["boardSize"];
let mode: GameSettings["mode"];
let target: number | null = null;
let startedAt: number | null = null;
let timer: number | undefined;
let moves: Record<Player, number> = { blue: 0, orange: 0 };
const SOLO_INPUT: HTMLInputElement = document.querySelector<HTMLInputElement>("#name-solo")!;
let blueName: string = "Blue";

/**
 * Counts full seconds without relying on the number of timer updates.
 *
 * @returns Full seconds since the first move began, or zero before it starts.
 */
function elapsedSeconds(): number {
  if (startedAt === null) return 0;
  return Math.floor((performance.now() - startedAt) / SECOND_MS);
}

/**
 * Shows the time and returns the same value for the highscore list.
 *
 * @returns The time shown on the clock, in seconds.
 */
function updateClock(): number {
  const SECONDS: number = elapsedSeconds();
  CLOCK.textContent = formatTime(SECONDS);
  CLOCK.dateTime = "PT" + SECONDS + "S";
  return SECONDS;
}

/** Starts the clock only on the first valid card click. */
export function beginTurn(): void {
  if (startedAt !== null) return;
  startedAt = performance.now();
  timer = window.setInterval(updateClock, SECOND_MS);
}

/** Stops the clock when the round ends or the players quit. */
export function stopClock(): void {
  window.clearInterval(timer);
  timer = undefined;
}

/**
 * Builds the move label for one player.
 *
 * @param color - The player whose moves are shown.
 * @returns The name or color followed by the move count.
 */
function moveLabel(color: Player): string {
  const COUNT: number = moves[color];
  const UNIT: string = COUNT === 1 ? "move" : "moves";
  const NAME: string = color === "blue" ? blueName : "Orange";
  return NAME + " · " + COUNT + " " + UNIT;
}

/**
 * Shows the time to beat for this board size.
 *
 * @returns The best time for this board or a first-round message.
 */
function targetLabel(): string {
  if (target === null) return "First run";
  return "Best · " + formatTime(target);
}

/**
 * Checks how many challenge moves are still available.
 *
 * @returns The move limit minus the moves used.
 */
export function remainingMoves(): number {
  return moveLimit(boardSize) - moves.blue;
}

/** Updates the move counts, best time or moves left for the current mode. */
function updateMoves(): void {
  if (mode === "challenge") {
    LIVE.querySelector("span:first-child")!.textContent = "Moves: " + moves.blue + " / " + moveLimit(boardSize);
    LIVE.querySelector("span:last-child")!.textContent = remainingMoves() + " left";
    return;
  }
  LIVE.querySelector("span:first-child")!.textContent = moveLabel("blue");
  LIVE.querySelector("span:last-child")!.textContent = mode === "solo" ? targetLabel() : moveLabel("orange");
}

/**
 * Resets all counters before showing the cards.
 *
 * @param settings - The mode and board size for this round.
 */
export function resetStats(settings: GameSettings): void {
  stopClock();
  boardSize = settings.boardSize;
  mode = settings.mode;
  target = mode === "solo" ? bestTime(boardSize) : null;
  startedAt = null;
  moves = { blue: 0, orange: 0 };
  blueName = mode === "solo" ? SOLO_INPUT.value.trim() : "Blue";
  document.getElementById("storage-warning")!.hidden = true;
  updateClock();
  updateMoves();
}

/**
 * Reads the solo name saved at the start of the round.
 *
 * @returns The name entered in the settings.
 */
export function soloName(): string {
  return blueName;
}

/**
 * Counts one move after two different cards have been opened.
 *
 * @param player - The player who opened the cards.
 */
export function countMove(player: Player): void {
  moves[player]++;
  updateMoves();
}

/** Stops the timer and saves only completed solo games. */
export function finishStats(): void {
  stopClock();
  const SECONDS: number = updateClock();
  RESULT.replaceChildren(...Array.from(LIVE.children, child => child.cloneNode(true)));
  if (mode !== "solo") return;
  const MIN_MOVES: number = CARD_COUNTS[boardSize] / 2;
  RESULT.querySelector("span:first-child")!.append("\nMinimum: " + MIN_MOVES + " moves");
  if (target === null || SECONDS < target) {
    RESULT.querySelector("span:last-child")!.textContent = "New best time!";
  }
  saveScore(boardSize, { name: blueName, moves: moves.blue, seconds: SECONDS });
}
