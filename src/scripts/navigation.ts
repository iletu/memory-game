import { startGame, stopGame } from "./game";

const WINNER: HTMLElement = document.getElementById("winner")!;
const HOME: HTMLElement | null = document.getElementById("home");
const GAME: HTMLElement | null = document.getElementById("game");
const GAME_OVER: HTMLElement = document.getElementById("game-over")!;
const QUIT_DIALOG: HTMLDialogElement = document.querySelector<HTMLDialogElement>(".quit")!;
const BACK_BUTTON: HTMLButtonElement = QUIT_DIALOG.querySelector<HTMLButtonElement>(".quit__back")!;
const CONFIRM_BUTTON: HTMLButtonElement = QUIT_DIALOG.querySelector<HTMLButtonElement>(".quit__confirm")!;

const SETTINGS: HTMLElement | null = document.getElementById("settings");

const PLAY_BUTTON: HTMLButtonElement | null =
  document.querySelector<HTMLButtonElement>(".home__button");

/** Öffnet die Einstellungen und fokussiert die Überschrift. */
function showSettings(): void {
  if (!HOME || !SETTINGS) return;

  HOME.hidden = true;
  GAME_OVER.hidden = true;
  SETTINGS.hidden = false;
  SETTINGS.querySelector<HTMLElement>(".settings__title")?.focus();
}

/** Öffnet die zum Thema passende Abfrage zum Spielabbruch. */
function askToQuit(): void {
  const THEME: string | undefined = GAME?.dataset.theme;
  BACK_BUTTON.textContent = THEME === "gaming" || THEME === "food" ? "No, back to game" : "Back to game";
  CONFIRM_BUTTON.textContent = THEME === "gaming" ? "Yes, quit game" : "Exit game";
  QUIT_DIALOG.showModal();
}

/** Wechselt von den Einstellungen oder dem Ergebnis zum Spielfeld. */
function showGame(): void {
  if (!SETTINGS || !GAME) return;
  SETTINGS.hidden = true;
  GAME_OVER.hidden = true;
  GAME.hidden = false;
  startGame();
}

/** Zeigt den Sieger oder das Unentschieden. */
function showWinner(): void {
  GAME_OVER.hidden = true;
  WINNER.hidden = false;
  WINNER.querySelector("h2")?.focus();
}

/** Kehrt zur Punkteübersicht zurück. */
function showScore(): void {
  WINNER.hidden = true;
  GAME_OVER.hidden = false;
  document.getElementById("show-winner")?.focus();
}

/** Beendet die Runde und öffnet die Einstellungen. */
function confirmQuit(): void {
  if (!GAME) return;
  QUIT_DIALOG.close();
  stopGame();
  GAME.hidden = true;
  showSettings();
}

/** Verbindet die Schaltflächen einmalig mit den Ansichten. */
export function initNavigation(): void {
  document.getElementById("show-winner")!.addEventListener("click", showWinner);
  document.getElementById("show-score")!.addEventListener("click", showScore);
  PLAY_BUTTON?.addEventListener("click", showSettings);
  document.querySelector(".settings__start")?.addEventListener("click", showGame);
  document.getElementById("replay")?.addEventListener("click", showGame);
  document.getElementById("change-settings")?.addEventListener("click", showSettings);

  document.querySelector(".game__exit")?.addEventListener("click", askToQuit);
  BACK_BUTTON.addEventListener("click", () => QUIT_DIALOG.close());

  CONFIRM_BUTTON.addEventListener("click", confirmQuit);
}
