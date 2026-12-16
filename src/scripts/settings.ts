import { START } from "./elements";

export interface GameSettings {
  mode: "solo" | "duo" | "challenge";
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

/**
 * Finds the selected option, if any.
 *
 * @param name - The name of the radio button group to search.
 * @returns The checked radio button, or null if none is selected.
 */
function selectedOption(name: string): HTMLInputElement | null {
  return document.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`);
}

/**
 * Reads a required choice when the game starts.
 *
 * @param name - The name of the radio button group to read.
 * @returns The value of the checked radio button.
 */
function selectedValue(name: string): string {
  const INPUT: HTMLInputElement | null = selectedOption(name);
  if (!INPUT) throw new Error("Auswahl fehlt: " + name);
  return INPUT.value;
}

/**
 * Reads the starting player.
 *
 * @returns The color that plays first.
 */
function getPlayer(): GameSettings["player"] {
  const PLAYER: string = selectedValue("player");
  if (PLAYER !== "blue" && PLAYER !== "orange") throw new Error("Unbekannte Spielerfarbe");
  return PLAYER;
}

/**
 * Reads the board size.
 *
 * @returns The selected board size, for example 4x4.
 */
export function getBoardSize(): GameSettings["boardSize"] {
  const BOARD_SIZE: string = selectedValue("board-size");
  if (BOARD_SIZE !== "4x4" && BOARD_SIZE !== "4x6" && BOARD_SIZE !== "6x6") {
    throw new Error("Unbekannte Spielfeldgröße");
  }
  return BOARD_SIZE;
}

export const PREVIEW_SECONDS: Record<GameSettings["boardSize"], number> = { "4x4": 5, "4x6": 8, "6x6": 12 };

/**
 * Calculates the move limit for a challenge.
 *
 * @param size - The selected board size.
 * @returns The number of pairs plus two extra moves.
 */
export function moveLimit(size: GameSettings["boardSize"]): number {
  return CARD_COUNTS[size] / 2 + 2;
}

/**
 * Reads the selected game mode.
 *
 * @returns The selected mode, or null if no valid mode is selected.
 */
function getMode(): GameSettings["mode"] | null {
  const MODE = selectedOption("mode")?.value;
  return MODE === "solo" || MODE === "duo" || MODE === "challenge" ? MODE : null;
}

/**
 * Checks the choices before starting a game.
 *
 * @returns The mode, theme, starting color and board size.
 */
export function getGameSettings(): GameSettings {
  const THEME: string = selectedValue("theme");
  if (!isTheme(THEME)) throw new Error("Unbekanntes Spielthema");
  const MODE = getMode();
  if (!MODE) throw new Error("Spielmodus fehlt");
  const PLAYER: GameSettings["player"] = MODE === "duo" ? getPlayer() : "blue";
  return { mode: MODE, theme: THEME, player: PLAYER, boardSize: getBoardSize() };
}

/**
 * Checks if the value is one of the four themes.
 *
 * @param value - The value to check against the available themes.
 * @returns True if the game supports this theme.
 */
function isTheme(value: string): value is GameSettings["theme"] {
  return Object.hasOwn(THEME_NAMES, value);
}

const OPTIONS: NodeListOf<HTMLInputElement> = document.querySelectorAll('.settings__option input');
const PREVIEW: HTMLImageElement = document.querySelector<HTMLImageElement>(".settings__preview img")!;
const HINT: HTMLElement = document.querySelector<HTMLElement>(".settings__hint")!;
const THEME_TEXT: Element = document.querySelector(".settings__theme")!;
const PLAYER_TEXT: Element = document.querySelector(".settings__player")!;
const SIZE_TEXT: Element = document.querySelector(".settings__size")!;
const SOLO_NAME: HTMLInputElement = document.querySelector<HTMLInputElement>("#name-solo")!;

/** Shows the fields for this mode and checks if a name is needed. */
function updatePlayerFields(): void {
  const MODE = getMode();
  const SOLO: boolean = MODE === "solo";
  document.getElementById("starting-player")!.hidden = MODE !== "duo";
  document.getElementById("solo-name")!.hidden = !SOLO;
  const INFO: HTMLElement = document.getElementById("challenge-info")!;
  const SIZE: GameSettings["boardSize"] = getBoardSize();
  INFO.hidden = MODE !== "challenge";
  INFO.textContent = PREVIEW_SECONDS[SIZE] + "s to memorize · " + moveLimit(SIZE) + " moves";
  SOLO_NAME.required = SOLO;
  START.disabled = !MODE || !selectedOption("theme") || (SOLO && !SOLO_NAME.value.trim());
}

/**
 * Shows the theme image or the Memory cover.
 *
 * @param option - The theme to preview, or null to show the Memory cover.
 */
function previewTheme(option: HTMLInputElement | null): void {
  if (!option || !isTheme(option.value)) {
    PREVIEW.src = "./images/previews/memory.png";
    PREVIEW.alt = "Memory";
    HINT.hidden = false;
    return;
  }
  HINT.hidden = true;
  PREVIEW.src = `./images/previews/themes/${option.value}.png`;
  PREVIEW.alt = `${THEME_NAMES[option.value]} theme preview`;
}

/**
 * Only the hovered group changes until the mouse leaves.
 *
 * @param hovered - The option under the mouse. Leave it out to show the saved choices.
 */
function highlightOptions(hovered?: HTMLInputElement): void {
  OPTIONS.forEach(input => {
    const ACTIVE: boolean = input.name === hovered?.name ? input === hovered : input.checked;
    input.classList.toggle("is-highlighted", ACTIVE);
  });
}

/**
 * Builds the starting player label for the settings summary.
 *
 * @param option - The selected player option, or null if no player is selected.
 * @returns The player label, or Player if no color is selected.
 */
function getPlayerLabel(option: HTMLInputElement | null): string {
  if (option?.value === "blue") return "Blue Player";
  if (option?.value === "orange") return "Orange Player";
  return "Player";
}

/** Shows the saved choices and updates the start button. */
function updateSettings(): void {
  const CHOICE: HTMLInputElement | null = selectedOption("theme");
  const PLAYER: HTMLInputElement | null = selectedOption("player");
  const SIZE: HTMLInputElement | null = selectedOption("board-size");
  highlightOptions();
  previewTheme(CHOICE);
  updatePlayerFields();
  THEME_TEXT.textContent = CHOICE && isTheme(CHOICE.value) ? THEME_NAMES[CHOICE.value] : "Game theme";
  PLAYER_TEXT.textContent = getMode() === "duo" ? getPlayerLabel(PLAYER) : "Game mode";
  if (getMode() === "solo") PLAYER_TEXT.textContent = "Solo";
  if (getMode() === "challenge") PLAYER_TEXT.textContent = "Challenge";
  SIZE_TEXT.textContent = SIZE ? `Board-${CARD_COUNTS[getBoardSize()]} Cards` : "Board size";
}

/**
 * Shows a preview when the mouse enters the label or the radio button.
 *
 * @param input - The radio button whose label should respond to the mouse.
 */
function enableHover(input: HTMLInputElement): void {
  const LABEL: HTMLLabelElement = input.closest("label")!;
  LABEL.addEventListener("pointerenter", event => {
    if (input.disabled || event.pointerType !== "mouse") return;
    highlightOptions(input);
    if (input.name === "theme") previewTheme(input);
  });
}

/** Disables 36 cards when the shorter side of the window is 480 pixels or less. */
function initBoardSizes(): void {
  const PHONE: MediaQueryList = window.matchMedia("(max-width: 480px), (max-height: 480px)");
  const LARGE: HTMLInputElement = document.querySelector<HTMLInputElement>('input[value="6x6"]')!;
  const MEDIUM: HTMLInputElement = document.querySelector<HTMLInputElement>('input[value="4x6"]')!;
  /** Keeps a valid board selected when the window changes size. */
  function updateBoardSize(): void {
    LARGE.disabled = PHONE.matches;
    if (LARGE.disabled && LARGE.checked) MEDIUM.checked = true;
    updateSettings();
  }
  PHONE.addEventListener("change", updateBoardSize);
  updateBoardSize();
}

/** Shows the current choices and listens for changes. */
export function initSettings(): void {
  const FORM: Element | null = document.querySelector(".settings__form");
  if (!FORM) return;

  OPTIONS.forEach(enableHover);
  SOLO_NAME.addEventListener("input", updatePlayerFields);
  FORM.addEventListener("submit", event => event.preventDefault());
  FORM.querySelectorAll(".settings__group").forEach(group => {
    group.addEventListener("pointerleave", updateSettings);
  });
  initBoardSizes();
  FORM.addEventListener("change", updateSettings);
}
