export interface GameSettings {
  theme: "code-vibes" | "gaming" | "da-projects" | "food";
  player: "blue" | "orange";
  boardSize: "4x4" | "4x6" | "6x6";
}

const themeNames = {
  "code-vibes": "Code vibes",
  gaming: "Gaming",
  "da-projects": "DA Projects",
  food: "Foods",
};

export const cardCounts = { "4x4": 16, "4x6": 24, "6x6": 36 };

// Die markierten Radio-Buttons enthalten die aktuelle Spielauswahl.
export function getGameSettings(): GameSettings {
  const theme = document.querySelector<HTMLInputElement>('input[name="theme"]:checked')?.value;
  const player = document.querySelector<HTMLInputElement>('input[name="player"]:checked')?.value;
  const boardSize = document.querySelector<HTMLInputElement>('input[name="board-size"]:checked')?.value;

  if (theme !== "gaming" && theme !== "da-projects" && theme !== "food" && theme !== "code-vibes") {
    throw new Error("Unbekanntes Spielthema");
  }
  if (player !== "blue" && player !== "orange") {
    throw new Error("Unbekannte Spielerfarbe");
  }
  if (boardSize !== "4x4" && boardSize !== "4x6" && boardSize !== "6x6") {
    throw new Error("Unbekannte Spielfeldgröße");
  }

  return { theme, player, boardSize };
}

function updateSettings(): void {
  const preview = document.querySelector<HTMLImageElement>(".settings__preview");
  const themeText = document.querySelector(".settings__theme");
  const playerText = document.querySelector(".settings__player");
  const sizeText = document.querySelector(".settings__size");
  if (!preview || !themeText || !playerText || !sizeText) return;

  const settings = getGameSettings();
  const themeName = themeNames[settings.theme];
  const cardCount = cardCounts[settings.boardSize];

  preview.src = `/images/previews/themes/${settings.theme}.png`;
  preview.alt = `${themeName} theme preview`;
  themeText.textContent = themeName;
  playerText.textContent = settings.player === "blue" ? "Blue Player" : "Orange Player";
  sizeText.textContent = `Board-${cardCount} Cards`;
}

export function initSettings(): void {
  const form = document.querySelector(".settings__form");
  if (!form) return;

  updateSettings();
  form.addEventListener("change", updateSettings);
}
