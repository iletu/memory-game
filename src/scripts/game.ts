import { createDeck } from "./cards";
import { GAME, GAME_OVER, HOME_BUTTON, QUIT_DIALOG, WINNER, WINNER_TITLE } from "./elements";
import { PREVIEW_SECONDS, getGameSettings, type GameSettings } from "./settings";
import { beginTurn, countMove, finishStats, remainingMoves, resetStats, soloName, stopClock } from "./round-stats";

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
let previewTimer: number | undefined;
let flipTimer: number | undefined;

/**
 * Compares the scores of both players.
 *
 * @returns The winning color, or null for a draw.
 */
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

/** Shows the challenge result and offers another round. */
function showChallengeResult(): void {
  const WON: boolean = allPairsFound();
  WINNER.querySelector("p")!.textContent = WON ? "All pairs found!" : "No moves left";
  WINNER_TITLE.textContent = WON ? "Challenge completed!" : "Challenge failed!";
  WINNER.classList.remove("winner--draw");
  WINNER.dataset.player = WON ? "Blue" : "Orange";
}

/** Shows the score screen only in two-player mode. Other modes go straight to the result. */
function showFinalScore(): void {
  GAME.hidden = true;
  if (GAME.dataset.mode !== "duo") {
    showResult();
    stopGame();
    return;
  }
  stopGame();
  updateFinalScore();
  GAME_OVER.hidden = false;
  GAME_OVER.querySelector("h2")?.focus();
  window.setTimeout(showResult, SCORE_DURATION_MS);
}

/** Shows the result and buttons for the current mode. */
function showResult(): void {
  updateWinnerScreen(getWinner());
  WINNER.dataset.mode = GAME.dataset.mode;
  const CHALLENGE: boolean = GAME.dataset.mode === "challenge";
  document.getElementById("retry")!.hidden = !CHALLENGE;
  WINNER.querySelector<HTMLElement>(".scores-link")!.hidden = CHALLENGE;
  WINNER_TITLE.setAttribute("aria-describedby", CHALLENGE ? "result-stats" : "final-scores");
  if (CHALLENGE) showChallengeResult();
  if (GAME.dataset.mode === "solo") showSoloResult();
  WINNER.hidden = false;
  WINNER_TITLE.focus({ preventScroll: true });
  if (GAME_OVER.hidden) return;
  waitForSlide();
}

/** Keeps the scores under the winner until the slide ends. */
function waitForSlide(): void {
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

/**
 * Compares the total score with the number of pairs on the board.
 *
 * @returns True if every pair has been found.
 */
function allPairsFound(): boolean {
  const PAIRS: number = BOARD.childElementCount / 2;
  return points.blue + points.orange === PAIRS;
}

/** Keeps the last two cards visible briefly before showing the result. */
function finishRound(): void {
  finishStats();
  STATUS.textContent = allPairsFound() ? "All pairs found!" : "No moves left";
  if (GAME.dataset.mode === "duo") STATUS.textContent = "Game over";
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
 * Counts the move, checks for a match and ends the round if needed.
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
    if (allPairsFound() || outOfMoves()) finishRound();
    return;
  }

  if (outOfMoves()) return finishRound();
  afterTurn(() => hidePair(previous, card), MISMATCH_DELAY_MS);
}

/**
 * Hides both cards and switches turns only in two-player mode.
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
 * @returns The image for one side of the card.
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

/**
 * Checks the move limit only in challenge mode.
 *
 * @returns True if the challenge has no moves left.
 */
function outOfMoves(): boolean {
  return GAME.dataset.mode === "challenge" && remainingMoves() === 0;
}

/**
 * Shows all cards and locks them until the countdown ends.
 *
 * @param seconds - Seconds left to memorize the cards. Zero hides them.
 */
function previewCards(seconds: number): void {
  const OPEN: boolean = seconds > 0;
  BOARD.querySelectorAll("button").forEach(card => {
    turnCard(card, OPEN);
    card.disabled = OPEN;
  });
  STATUS.textContent = OPEN ? "Memorize: " + seconds + "s" : "Challenge";
  if (OPEN) previewTimer = window.setTimeout(() => previewCards(seconds - 1), 1000);
  else if (!QUIT_DIALOG.open) BOARD.querySelector("button")?.focus();
}

/** Starts a new round with the chosen settings. */
export function startGame(): void {
  const SETTINGS: GameSettings = getGameSettings();
  resetStats(SETTINGS);
  GAME.dataset.mode = SETTINGS.mode;
  player = SETTINGS.player;
  points = { blue: 0, orange: 0 };
  GAME.dataset.theme = SETTINGS.theme;
  BOARD.dataset.size = SETTINGS.boardSize;
  createDeck(SETTINGS).forEach((motif, index) => addCard(`./images/cards/${SETTINGS.theme}/`, motif, index + 1));
  updateScores();
  if (SETTINGS.mode === "challenge") return previewCards(PREVIEW_SECONDS[SETTINGS.boardSize]);
  showCurrentPlayer();
  BOARD.querySelector("button")?.focus();
}

/** Stops the clock, cancels pending card flips and clears the board. */
export function stopGame(): void {
  stopClock();
  window.clearTimeout(previewTimer);
  window.clearTimeout(flipTimer);
  flipTimer = undefined;
  firstCard = null;
  BOARD.replaceChildren();
}
