import { startGame, stopGame } from "./game";

const home: HTMLElement | null = document.getElementById("home");
const game = document.getElementById("game");
const gameOver = document.getElementById("game-over")!;
const quitDialog = document.querySelector<HTMLDialogElement>(".quit")!;
const backButton = quitDialog.querySelector<HTMLButtonElement>(".quit__back")!;
const confirmButton = quitDialog.querySelector<HTMLButtonElement>(".quit__confirm")!;

const settings: HTMLElement | null = document.getElementById("settings");

const playButton: HTMLButtonElement | null =
  document.querySelector<HTMLButtonElement>(".home__button");

function showSettings(): void {
  if (!home || !settings) return;

  home.hidden = true;
  gameOver.hidden = true;
  settings.hidden = false;
  settings.querySelector<HTMLElement>(".settings__title")?.focus();
}

function askToQuit(): void {
  const theme = game?.dataset.theme;
  backButton.textContent = theme === "gaming" || theme === "food" ? "No, back to game" : "Back to game";
  confirmButton.textContent = theme === "gaming" ? "Yes, quit game" : "Exit game";
  quitDialog.showModal();
}

function showGame(): void {
  if (!settings || !game) return;
  settings.hidden = true;
  gameOver.hidden = true;
  game.hidden = false;
  startGame();
}

export function initNavigation(): void {
  const winner = document.getElementById("winner")!;
  document.getElementById("show-winner")!.addEventListener("click", () => {
    gameOver.hidden = true;
    winner.hidden = false;
    winner.querySelector("h2")?.focus();
  });
  document.getElementById("show-score")!.addEventListener("click", () => {
    winner.hidden = true;
    gameOver.hidden = false;
    document.getElementById("show-winner")?.focus();
  });

  playButton?.addEventListener("click", showSettings);
  document.querySelector(".settings__start")?.addEventListener("click", showGame);
  document.getElementById("replay")?.addEventListener("click", showGame);
  document.getElementById("change-settings")?.addEventListener("click", showSettings);

  document.querySelector(".game__exit")?.addEventListener("click", askToQuit);
  backButton.addEventListener("click", () => quitDialog.close());

  confirmButton.addEventListener("click", () => {
    if (!game) return;
    quitDialog.close();
    stopGame();
    game.hidden = true;
    showSettings();
  });
}
