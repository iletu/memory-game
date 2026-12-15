export interface GameSettings {
  theme: "code-vibes" | "gaming" | "da-projects" | "food";
  player: "blue" | "orange";
  boardSize: "4x4" | "4x6" | "6x6";
}

const THEME_NAMES: Record<GameSettings["theme"], string> = {
  "code-vibes": "Code vibes",
  gaming: "Gaming",
  "da-projects": "DA Projects",
  food: "Foods",
};

export const CARD_COUNTS: Record<GameSettings["boardSize"], number> = { "4x4": 16, "4x6": 24, "6x6": 36 };

/** Liest den markierten Wert einer Gruppe von Radiobuttons. */
function selectedValue(name: string): string {
  const INPUT: HTMLInputElement | null = document.querySelector(`input[name="${name}"]:checked`);
  if (!INPUT) throw new Error("Auswahl fehlt: " + name);
  return INPUT.value;
}

/** Prüft die Auswahl und liefert die Einstellungen für die Runde. */
export function getGameSettings(): GameSettings {
  const THEME: string = selectedValue("theme");
  const PLAYER: string = selectedValue("player");
  const BOARD_SIZE: string = selectedValue("board-size");
  if (THEME !== "gaming" && THEME !== "da-projects" && THEME !== "food" && THEME !== "code-vibes") {
    throw new Error("Unbekanntes Spielthema");
  }
  if (PLAYER !== "blue" && PLAYER !== "orange") throw new Error("Unbekannte Spielerfarbe");
  if (BOARD_SIZE !== "4x4" && BOARD_SIZE !== "4x6" && BOARD_SIZE !== "6x6") {
    throw new Error("Unbekannte Spielfeldgröße");
  }
  return { theme: THEME, player: PLAYER, boardSize: BOARD_SIZE };
}

const PREVIEW: HTMLImageElement = document.querySelector<HTMLImageElement>(".settings__preview")!;
const THEME_TEXT: Element = document.querySelector(".settings__theme")!;
const PLAYER_TEXT: Element = document.querySelector(".settings__player")!;
const SIZE_TEXT: Element = document.querySelector(".settings__size")!;

/** Aktualisiert die Vorschau und die Zusammenfassung der Auswahl. */
function updateSettings(): void {
  const SELECTION: GameSettings = getGameSettings();
  const THEME_NAME: string = THEME_NAMES[SELECTION.theme];
  const CARD_COUNT: number = CARD_COUNTS[SELECTION.boardSize];

  PREVIEW.src = `/images/previews/themes/${SELECTION.theme}.png`;
  PREVIEW.alt = `${THEME_NAME} theme preview`;
  THEME_TEXT.textContent = THEME_NAME;
  PLAYER_TEXT.textContent = SELECTION.player === "blue" ? "Blue Player" : "Orange Player";
  SIZE_TEXT.textContent = `Board-${CARD_COUNT} Cards`;
}

/** Zeigt die Vorauswahl an und reagiert auf Änderungen. */
export function initSettings(): void {
  const FORM: Element | null = document.querySelector(".settings__form");
  if (!FORM) return;

  updateSettings();
  FORM.addEventListener("change", updateSettings);
}
