import { GAME, HOME_BUTTON, QUIT_DIALOG, START, WINNER } from "./elements";
import { startGame, stopGame } from "./game";

const HOME: HTMLElement | null = document.getElementById("home");
const BACK_BUTTON: HTMLButtonElement = QUIT_DIALOG.querySelector<HTMLButtonElement>(".quit__back")!;
const CONFIRM_BUTTON: HTMLButtonElement = QUIT_DIALOG.querySelector<HTMLButtonElement>(".quit__confirm")!;

const SETTINGS: HTMLElement | null = document.getElementById("settings");

const PLAY_BUTTON: HTMLButtonElement | null =
  document.querySelector<HTMLButtonElement>(".home__button");

/** Opens the settings and moves focus to the heading. */
function showSettings(): void {
  if (!HOME || !SETTINGS) return;

  HOME.hidden = true;
  SETTINGS.hidden = false;
  SETTINGS.querySelector<HTMLElement>(".settings__title")?.focus();
}

/** Asks the player to confirm before leaving the game. */
function askToQuit(): void {
  const THEME: string | undefined = GAME.dataset.theme;
  BACK_BUTTON.textContent = THEME === "gaming" || THEME === "food" ? "No, back to game" : "Back to game";
  CONFIRM_BUTTON.textContent = THEME === "gaming" ? "Yes, quit game" : "Exit game";
  QUIT_DIALOG.showModal();
}

/** Opens the board and starts a new round. */
function showGame(): void {
  if (!SETTINGS) return;
  WINNER.hidden = true;
  SETTINGS.hidden = true;
  GAME.hidden = false;
  startGame();
}

/** Returns to the start page after a win or a draw. */
function showHome(): void {
  if (!HOME) return;
  WINNER.hidden = true;
  HOME.hidden = false;
  PLAY_BUTTON?.focus();
}

/** Ends the round and opens the settings. */
function confirmQuit(): void {
  QUIT_DIALOG.close();
  stopGame();
  GAME.hidden = true;
  showSettings();
}

/** Sets up the buttons that switch screens or open the exit dialog. */
export function initNavigation(): void {
  HOME_BUTTON.addEventListener("click", showHome);
  PLAY_BUTTON?.addEventListener("click", showSettings);
  document.getElementById("retry")?.addEventListener("click", showGame);
  START.addEventListener("click", showGame);
  document.querySelector(".game__exit")?.addEventListener("click", askToQuit);
  BACK_BUTTON.addEventListener("click", () => QUIT_DIALOG.close());

  CONFIRM_BUTTON.addEventListener("click", confirmQuit);
}
