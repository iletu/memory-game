import { createDeck } from "./cards";
import { getGameSettings, type GameSettings } from "./settings";

const GAME: HTMLElement = document.querySelector<HTMLElement>("#game")!;
const BOARD: HTMLElement = document.querySelector<HTMLElement>(".game__board")!;
const STATUS: HTMLElement = document.querySelector<HTMLElement>(".game__status")!;
const BLUE_SCORE: HTMLElement = document.getElementById("blue-score")!;
const ORANGE_SCORE: HTMLElement = document.getElementById("orange-score")!;
const GAME_OVER: HTMLElement = document.getElementById("game-over")!;
const WINNER: HTMLElement = document.getElementById("winner")!;

const RESULT_DELAY_MS: number = 750;
const MISMATCH_DELAY_MS: number = 1000;
const QUIT_DIALOG: HTMLDialogElement = document.querySelector<HTMLDialogElement>(".quit")!;

let player: GameSettings["player"] = "blue";
let points: Record<GameSettings["player"], number> = { blue: 0, orange: 0 };
let firstCard: HTMLButtonElement | null = null;
let flipTimer: number | undefined;

/** Returns the winner's color or null if the game ends in a draw. */
function getWinner(): "Blue" | "Orange" | null {
  if (points.blue > points.orange) return "Blue";
  if (points.orange > points.blue) return "Orange";
  return null;
}

/** Shows both scores and the result. */
function updateFinalScore(color: string | null): void {
  document.getElementById("result")!.textContent = color ? color + " wins!" : "Draw!";
  document.getElementById("final-blue")!.textContent = String(points.blue);
  document.getElementById("final-orange")!.textContent = String(points.orange);
  GAME_OVER.dataset.theme = GAME.dataset.theme;
}

/** Sets up the screen for a win or a draw. */
function updateWinnerScreen(color: string | null): void {
  WINNER.dataset.theme = GAME.dataset.theme;
  const DRAW: boolean = color === null;
  WINNER.classList.toggle("winner--draw", DRAW);
  WINNER.querySelector("p")!.textContent = DRAW ? "It’s a" : "The winner is";
  document.getElementById("show-winner")!.textContent = DRAW ? "Show draw" : "Show winner";
  if (color === null) {
    delete WINNER.dataset.player;
    WINNER.querySelector("h2")!.textContent = "DRAW";
  } else {
    WINNER.dataset.player = color;
    WINNER.querySelector("h2")!.textContent = color + " Player";
  }
}

/** Shows the draw screen for a tie or the final scores for a win. */
function showResult(): void {
  const WINNING_COLOR: string | null = getWinner();
  const DRAW: boolean = WINNING_COLOR === null;
  updateFinalScore(WINNING_COLOR);
  updateWinnerScreen(WINNING_COLOR);
  stopGame();
  GAME.hidden = true;
  GAME_OVER.hidden = DRAW;
  WINNER.hidden = !DRAW;
  const SCREEN: HTMLElement = DRAW ? WINNER : GAME_OVER;
  SCREEN.querySelector("h2")?.focus();
}

/** Updates the scores and checks if all pairs are found. */
function updateHeader(): void {
  BLUE_SCORE.textContent = String(points.blue);
  ORANGE_SCORE.textContent = String(points.orange);
  if (points.blue + points.orange === BOARD.childElementCount / 2) {
    // Keep the last pair visible for a moment.
    STATUS.textContent = "Game over";
    afterTurn(showResult, RESULT_DELAY_MS);
    return;
  }

  showCurrentPlayer();
}

/** Shows whose turn it is. */
function showCurrentPlayer(): void {
  const PLAYER_NAME: HTMLSpanElement = document.createElement("span");
  PLAYER_NAME.className = "game__player";
  PLAYER_NAME.dataset.player = player;
  PLAYER_NAME.textContent = player === "blue" ? "Blue" : "Orange";
  STATUS.replaceChildren("Current player: ", PLAYER_NAME);
}

/** Turns the card and updates its label for screen readers. */
function turnCard(card: HTMLButtonElement, open: boolean): void {
  card.classList.toggle("card--open", open);
  const LABEL: string | undefined = open ? card.dataset.motif : "Face down";
  card.setAttribute("aria-label", `Card ${card.dataset.number}: ${LABEL}`);
}

/** Waits before running an action. If the dialog is open, waits for it to close. */
function afterTurn(action: () => void, delay: number): void {
  const TIMER: number = window.setTimeout(finish, delay);
  flipTimer = TIMER;
  /** Runs the action only if the turn is still active. */
  function finish(): void {
    if (flipTimer !== TIMER) return;
    if (QUIT_DIALOG.open) {
      QUIT_DIALOG.addEventListener("close", finish, { once: true });
      return;
    }
    flipTimer = undefined;
    action();
  }
}

/** Saves the first card and compares it with the second card. */
function selectCard(card: HTMLButtonElement): void {
  if (flipTimer !== undefined || card.classList.contains("card--open")) return;
  turnCard(card, true);

  if (firstCard === null) {
    firstCard = card;
    return;
  }

  const FIRST_CHOICE: HTMLButtonElement = firstCard;
  firstCard = null;
  compareCards(FIRST_CHOICE, card);
}

/** Gives a point for a match or sets a timer to hide both cards. */
function compareCards(previous: HTMLButtonElement, card: HTMLButtonElement): void {
  if (previous.dataset.motif === card.dataset.motif) {
    points[player]++;
    previous.disabled = true;
    card.disabled = true;
    updateHeader();
    return;
  }

  afterTurn(() => hidePair(previous, card), MISMATCH_DELAY_MS);
}

/** Turns both cards face down and switches players. */
function hidePair(previous: HTMLButtonElement, card: HTMLButtonElement): void {
  turnCard(previous, false);
  turnCard(card, false);
  player = player === "blue" ? "orange" : "blue";
  updateHeader();
}

/** Creates a card image. The card button has the label. */
function createImage(path: string): HTMLImageElement {
  const IMAGE: HTMLImageElement = new Image();
  IMAGE.src = path;
  IMAGE.alt = "";
  return IMAGE;
}

/** Adds a face-down card to the board. */
function addCard(folder: string, motif: string, number: number): void {
  const NEW_CARD: HTMLButtonElement = document.createElement("button");
  NEW_CARD.type = "button";
  NEW_CARD.className = "card";
  NEW_CARD.dataset.motif = motif;
  NEW_CARD.dataset.number = String(number);
  turnCard(NEW_CARD, false);
  const BACK: HTMLImageElement = createImage(folder + "back.png");
  const FRONT: HTMLImageElement = createImage(folder + motif + ".png");
  FRONT.className = "card__front";
  NEW_CARD.append(BACK, FRONT);
  NEW_CARD.addEventListener("click", () => selectCard(NEW_CARD));
  BOARD.append(NEW_CARD);
}

/** Starts a new round with the chosen settings. */
export function startGame(): void {
  const SETTINGS: GameSettings = getGameSettings();
  const DECK: string[] = createDeck(SETTINGS);
  const FOLDER: string = `./images/cards/${SETTINGS.theme}/`;
  player = SETTINGS.player;
  points = { blue: 0, orange: 0 };
  GAME.dataset.theme = SETTINGS.theme;
  BOARD.dataset.size = SETTINGS.boardSize;
  BOARD.replaceChildren();
  DECK.forEach((motif, index) => addCard(FOLDER, motif, index + 1));
  updateHeader();
  BOARD.querySelector("button")?.focus();
}

/** Cancels the timer and clears the board. */
export function stopGame(): void {
  window.clearTimeout(flipTimer);
  flipTimer = undefined;
  firstCard = null;
  BOARD.replaceChildren();
}
