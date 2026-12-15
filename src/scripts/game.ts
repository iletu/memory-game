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

/** Gibt bei Gleichstand null zurück, sonst die siegreiche Farbe. */
function getWinner(): "Blue" | "Orange" | null {
  if (points.blue > points.orange) return "Blue";
  if (points.orange > points.blue) return "Orange";
  return null;
}

/** Überträgt beide Punktestände und das Ergebnis in die Übersicht. */
function updateFinalScore(color: string | null): void {
  document.getElementById("result")!.textContent = color ? color + " wins!" : "Draw!";
  document.getElementById("final-blue")!.textContent = String(points.blue);
  document.getElementById("final-orange")!.textContent = String(points.orange);
  GAME_OVER.dataset.theme = GAME.dataset.theme;
}

/** Bereitet die Siegeransicht oder die Waage bei Gleichstand vor. */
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

/** Öffnet bei Gleichstand direkt die Waage, sonst die Punkteübersicht. */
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

/** Aktualisiert die Punkte und erkennt das letzte Paar. */
function updateHeader(): void {
  BLUE_SCORE.textContent = String(points.blue);
  ORANGE_SCORE.textContent = String(points.orange);
  if (points.blue + points.orange === BOARD.childElementCount / 2) {
    // Das letzte Paar kurz sichtbar lassen.
    STATUS.textContent = "Game over";
    afterTurn(showResult, RESULT_DELAY_MS);
    return;
  }

  showCurrentPlayer();
}

/** Zeigt die Farbe des Spielers an, der am Zug ist. */
function showCurrentPlayer(): void {
  const PLAYER_NAME: HTMLSpanElement = document.createElement("span");
  PLAYER_NAME.className = "game__player";
  PLAYER_NAME.dataset.player = player;
  PLAYER_NAME.textContent = player === "blue" ? "Blue" : "Orange";
  STATUS.replaceChildren("Current player: ", PLAYER_NAME);
}

/** Ändert die sichtbare Kartenseite und die Beschriftung für Screenreader. */
function turnCard(card: HTMLButtonElement, open: boolean): void {
  card.classList.toggle("card--open", open);
  const LABEL: string | undefined = open ? card.dataset.motif : "Face down";
  card.setAttribute("aria-label", `Card ${card.dataset.number}: ${LABEL}`);
}

/** Verzögert die Aktion und wartet bei offenem Dialog auf die Rückkehr. */
function afterTurn(action: () => void, delay: number): void {
  const TIMER: number = window.setTimeout(finish, delay);
  flipTimer = TIMER;
  /** Führt den noch gültigen Zug nach dem Schließen des Dialogs fort. */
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

/** Merkt sich die erste Karte und startet bei der zweiten den Vergleich. */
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

/** Wertet ein Paar oder plant das Zurückdrehen beider Karten. */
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

/** Verdeckt einen Fehlversuch und wechselt den Spieler. */
function hidePair(previous: HTMLButtonElement, card: HTMLButtonElement): void {
  turnCard(previous, false);
  turnCard(card, false);
  player = player === "blue" ? "orange" : "blue";
  updateHeader();
}

/** Erstellt ein dekoratives Bild. Die Karte selbst trägt die Beschriftung. */
function createImage(path: string): HTMLImageElement {
  const IMAGE: HTMLImageElement = new Image();
  IMAGE.src = path;
  IMAGE.alt = "";
  return IMAGE;
}

/** Fügt eine verdeckte Karte mit Vorderseite und Rückseite zum Spielfeld hinzu. */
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

/** Beginnt eine neue Runde mit den gewählten Einstellungen. */
export function startGame(): void {
  const SETTINGS: GameSettings = getGameSettings();
  const DECK: string[] = createDeck(SETTINGS);
  const FOLDER: string = `/images/cards/${SETTINGS.theme}/`;
  player = SETTINGS.player;
  points = { blue: 0, orange: 0 };
  GAME.dataset.theme = SETTINGS.theme;
  BOARD.dataset.size = SETTINGS.boardSize;
  BOARD.replaceChildren();
  DECK.forEach((motif, index) => addCard(FOLDER, motif, index + 1));
  updateHeader();
  BOARD.querySelector("button")?.focus();
}

/** Verwirft ausstehende Aktionen und leert das Spielfeld. */
export function stopGame(): void {
  window.clearTimeout(flipTimer);
  flipTimer = undefined;
  firstCard = null;
  BOARD.replaceChildren();
}
