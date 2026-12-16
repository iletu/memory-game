import { createDeck } from "./cards";
import { GAME, GAME_OVER, HOME_BUTTON, QUIT_DIALOG, WINNER, WINNER_TITLE } from "./elements";
import { getGameSettings, type GameSettings } from "./settings";
import { beginTurn, countMove, finishStats, resetStats, soloName, stopClock } from "./round-stats";

const BOARD: HTMLElement = document.querySelector<HTMLElement>(".game__board")!;
const STATUS: HTMLElement = document.querySelector<HTMLElement>(".game__status")!;
const BLUE_SCORE: HTMLElement = document.getElementById("blue-score")!;
const ORANGE_SCORE: HTMLElement = document.getElementById("orange-score")!;

const LAST_PAIR_DELAY_MS: number = 750;
const SCORE_DURATION_MS: number = 1200;
const MISMATCH_DELAY_MS: number = 1000;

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

/** Shows both scores before revealing the winner. */
function updateFinalScore(): void {
  document.getElementById("final-blue")!.textContent = String(points.blue);
  document.getElementById("final-orange")!.textContent = String(points.orange);
  GAME_OVER.dataset.theme = GAME.dataset.theme;
}

/**
 * Sets up the screen for a win or a draw.
 *
 * @param color - The winning color, or null if both players have the same score.
 */
function updateWinnerScreen(color: string | null): void {
  WINNER.dataset.theme = GAME.dataset.theme;
  const DRAW: boolean = color === null;
  WINNER.classList.toggle("winner--draw", DRAW);
  WINNER.querySelector("p")!.textContent = DRAW ? "It’s a" : "The winner is";
  HOME_BUTTON.textContent = GAME.dataset.theme === "code-vibes" ? "Back to start" : "Home";
  if (color === null) {
    delete WINNER.dataset.player;
    WINNER_TITLE.textContent = "DRAW";
  } else {
    WINNER.dataset.player = color;
    WINNER_TITLE.textContent = color + " Player";
  }
}

/** Shows the solo player's name after finding all pairs. */
function showSoloResult(): void {
  WINNER.querySelector("p")!.textContent = "All pairs found!";
  WINNER_TITLE.textContent = soloName();
}

/** Opens solo results directly and shows the scores first for two players. */
function showFinalScore(): void {
  stopGame();
  GAME.hidden = true;
  if (GAME.dataset.mode === "solo") {
    showResult();
    return;
  }
  updateFinalScore();
  GAME_OVER.hidden = false;
  GAME_OVER.querySelector("h2")?.focus();
  window.setTimeout(showResult, SCORE_DURATION_MS);
}

/** Slides the result over the scores unless the player prefers less motion. */
function showResult(): void {
  updateWinnerScreen(getWinner());
  WINNER.dataset.mode = GAME.dataset.mode;
  if (GAME.dataset.mode === "solo") showSoloResult();
  WINNER.hidden = false;
  WINNER_TITLE.focus({ preventScroll: true });
  if (GAME_OVER.hidden) return;
  const SLIDE: Animation | undefined = WINNER.getAnimations()[0];
  if (SLIDE) SLIDE.finished.then(hideScore, hideScore);
  else hideScore();
}

/** Hides the score screen once the result covers it. */
function hideScore(): void {
  GAME_OVER.hidden = true;
}

/** Shows the current scores. */
function updateScores(): void {
  BLUE_SCORE.textContent = String(points.blue);
  ORANGE_SCORE.textContent = String(points.orange);
}

/** Each point counts as one pair. */
function allPairsFound(): boolean {
  const PAIRS: number = BOARD.childElementCount / 2;
  return points.blue + points.orange === PAIRS;
}

/** Keeps the last pair visible before showing the result. */
function finishRound(): void {
  finishStats();
  STATUS.textContent = GAME.dataset.mode === "solo" ? "All pairs found!" : "Game over";
  afterTurn(showFinalScore, LAST_PAIR_DELAY_MS);
}

/** Shows whose turn it is. */
function showCurrentPlayer(): void {
  if (GAME.dataset.mode === "solo") {
    STATUS.textContent = "Single player";
    return;
  }
  const PLAYER_NAME: HTMLSpanElement = document.createElement("span");
  PLAYER_NAME.className = "game__player";
  PLAYER_NAME.dataset.player = player;
  PLAYER_NAME.textContent = player === "blue" ? "Blue" : "Orange";
  STATUS.replaceChildren("Current player: ", PLAYER_NAME);
}

/**
 * Turns the card and updates its label for screen readers.
 *
 * @param card - The card button to turn.
 * @param open - Use true to show the picture or false to hide it.
 */
function turnCard(card: HTMLButtonElement, open: boolean): void {
  card.classList.toggle("card--open", open);
  const LABEL: string | undefined = open ? card.dataset.motif : "Face down";
  card.setAttribute("aria-label", `Card ${card.dataset.number}: ${LABEL}`);
}

/**
 * Waits before running an action. If the dialog is open, waits for it to close.
 *
 * @param action - The function to run after the wait.
 * @param delay - The time to wait in milliseconds.
 */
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

/**
 * Saves the first card and compares it with the second card.
 *
 * @param card - The card the player selected.
 */
function selectCard(card: HTMLButtonElement): void {
  if (flipTimer !== undefined || card.classList.contains("card--open")) return;
  beginTurn();
  turnCard(card, true);

  if (firstCard === null) {
    firstCard = card;
    return;
  }

  const FIRST_CHOICE: HTMLButtonElement = firstCard;
  firstCard = null;
  compareCards(FIRST_CHOICE, card);
}

/**
 * Gives a point for a match or sets a timer to hide both cards.
 *
 * @param previous - The first card the player opened.
 * @param card - The second card to check for a match.
 */
function compareCards(previous: HTMLButtonElement, card: HTMLButtonElement): void {
  countMove(player);
  if (previous.dataset.motif === card.dataset.motif) {
    points[player]++;
    previous.disabled = true;
    card.disabled = true;
    updateScores();
    if (allPairsFound()) finishRound();
    return;
  }

  afterTurn(() => hidePair(previous, card), MISMATCH_DELAY_MS);
}

/**
 * Turns both cards face down and switches players.
 *
 * @param previous - The first card in the mismatched pair.
 * @param card - The second card in the mismatched pair.
 */
function hidePair(previous: HTMLButtonElement, card: HTMLButtonElement): void {
  turnCard(previous, false);
  turnCard(card, false);
  if (GAME.dataset.mode === "duo") {
    player = player === "blue" ? "orange" : "blue";
    showCurrentPlayer();
  }
}

/**
 * Creates a card image. The card button has the label.
 *
 * @param path - The path to the image file.
 */
function createImage(path: string): HTMLImageElement {
  const IMAGE: HTMLImageElement = new Image();
  IMAGE.src = path;
  IMAGE.alt = "";
  return IMAGE;
}

/**
 * Adds a face-down card to the board.
 *
 * @param folder - The path to the theme folder, ending with a slash.
 * @param motif - The picture name without the file extension.
 * @param number - The card position on the board, starting at 1.
 */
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
  resetStats(SETTINGS);
  GAME.dataset.mode = SETTINGS.mode;
  const FOLDER: string = `./images/cards/${SETTINGS.theme}/`;
  player = SETTINGS.player;
  points = { blue: 0, orange: 0 };
  GAME.dataset.theme = SETTINGS.theme;
  BOARD.dataset.size = SETTINGS.boardSize;
  createDeck(SETTINGS).forEach((motif, index) => addCard(FOLDER, motif, index + 1));
  updateScores();
  showCurrentPlayer();
  BOARD.querySelector("button")?.focus();
}

/** Cancels the timer and clears the board. */
export function stopGame(): void {
  stopClock();
  window.clearTimeout(flipTimer);
  flipTimer = undefined;
  firstCard = null;
  BOARD.replaceChildren();
}
