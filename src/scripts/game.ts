import { createDeck } from "./cards";
import { getGameSettings, type GameSettings } from "./settings";

const game = document.querySelector<HTMLElement>("#game")!;
const board = document.querySelector<HTMLElement>(".game__board")!;
const status = document.querySelector<HTMLElement>(".game__status")!;
const blueScore = document.getElementById("blue-score")!;
const orangeScore = document.getElementById("orange-score")!;
const gameOver = document.getElementById("game-over")!;
const winner = document.getElementById("winner")!;

let player: GameSettings["player"] = "blue";
let points = { blue: 0, orange: 0 };
let firstCard: HTMLButtonElement | null = null;
let flipTimer: number | undefined;

function getWinner(): "Blue" | "Orange" | null {
  if (points.blue > points.orange) return "Blue";
  if (points.orange > points.blue) return "Orange";
  return null;
}

function updateFinalScore(color: string | null): void {
  document.getElementById("result")!.textContent = color ? color + " wins!" : "Draw!";
  document.getElementById("final-blue")!.textContent = String(points.blue);
  document.getElementById("final-orange")!.textContent = String(points.orange);
  gameOver.dataset.theme = game.dataset.theme;
}

function updateWinnerScreen(color: string | null): void {
  winner.dataset.theme = game.dataset.theme;
  const draw = color === null;
  winner.classList.toggle("winner--draw", draw);
  winner.querySelector("p")!.textContent = draw ? "It’s a" : "The winner is";
  document.getElementById("show-winner")!.textContent = draw ? "Show draw" : "Show winner";
  if (draw) {
    delete winner.dataset.player;
    winner.querySelector("h2")!.textContent = "DRAW";
  } else {
    winner.dataset.player = color;
    winner.querySelector("h2")!.textContent = color + " Player";
  }
}

function showResult(): void {
  const color = getWinner();
  const draw = color === null;
  updateFinalScore(color);
  updateWinnerScreen(color);
  stopGame();
  game.hidden = true;
  gameOver.hidden = draw;
  winner.hidden = !draw;
  const screen = draw ? winner : gameOver;
  screen.querySelector("h2")?.focus();
}

function updateHeader(): void {
  blueScore.textContent = String(points.blue);
  orangeScore.textContent = String(points.orange);
  if (points.blue + points.orange === board.childElementCount / 2) {
    // Das letzte Paar kurz sichtbar lassen.
    status.textContent = "Game over";
    afterTurn(showResult, 750);
    return;
  }

  const playerName = document.createElement("span");
  playerName.className = "game__player";
  playerName.dataset.player = player;
  playerName.textContent = player === "blue" ? "Blue" : "Orange";
  status.replaceChildren("Current player: ", playerName);
}

function turnCard(card: HTMLButtonElement, open: boolean): void {
  card.classList.toggle("card--open", open);
  const label = open ? card.dataset.motif : "Face down";
  card.setAttribute("aria-label", `Card ${card.dataset.number}: ${label}`);
}

function afterTurn(action: () => void, delay: number): void {
  function finish(): void {
    // Nach einem Spielabbruch darf der alte Zug nicht mehr ausgeführt werden.
    if (flipTimer !== timer) return;
    const dialog = game.querySelector<HTMLDialogElement>(".quit")!;
    if (dialog.open) {
      dialog.addEventListener("close", finish, { once: true });
      return;
    }
    flipTimer = undefined;
    action();
  }
  const timer = window.setTimeout(finish, delay);
  flipTimer = timer;
}

function selectCard(card: HTMLButtonElement): void {
  if (flipTimer !== undefined || card.classList.contains("card--open")) return;
  turnCard(card, true);

  if (firstCard === null) {
    firstCard = card;
    return;
  }

  const previous = firstCard;
  firstCard = null;
  if (previous.dataset.motif === card.dataset.motif) {
    points[player]++;
    previous.disabled = true;
    card.disabled = true;
    updateHeader();
    return;
  }

  // Während beide Motive sichtbar sind, darf keine dritte Karte aufgehen.
  afterTurn(() => {
    turnCard(previous, false);
    turnCard(card, false);
    player = player === "blue" ? "orange" : "blue";
    updateHeader();
  }, 1000);
}

function addCard(folder: string, motif: string, number: number): void {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "card";
  card.dataset.motif = motif;
  card.dataset.number = String(number);
  turnCard(card, false);

  const back = new Image();
  back.src = folder + "back.png";
  back.alt = "";
  const front = new Image();
  front.src = folder + motif + ".png";
  front.alt = "";
  front.className = "card__front";
  card.append(back, front);
  card.addEventListener("click", () => selectCard(card));
  board.append(card);
}

export function startGame(): void {
  const settings = getGameSettings();
  const deck = createDeck(settings);
  const folder = `/images/cards/${settings.theme}/`;
  player = settings.player;
  points = { blue: 0, orange: 0 };
  game.dataset.theme = settings.theme;
  board.dataset.size = settings.boardSize;
  board.replaceChildren();
  deck.forEach((motif, index) => addCard(folder, motif, index + 1));
  updateHeader();
  board.querySelector("button")?.focus();
}

export function stopGame(): void {
  window.clearTimeout(flipTimer);
  flipTimer = undefined;
  firstCard = null;
  board.replaceChildren();
}
