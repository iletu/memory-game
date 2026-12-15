const home: HTMLElement | null = document.getElementById("home");

const settings: HTMLElement | null = document.getElementById("settings");

const playButton: HTMLButtonElement | null =
  document.querySelector<HTMLButtonElement>(".home__button");

const backButton: HTMLButtonElement | null =
  document.querySelector<HTMLButtonElement>(".settings__back");

function showSettings(): void {
  if (!home || !settings) return;

  home.hidden = true;
  settings.hidden = false;
  backButton?.focus();
}

function showHome(): void {
  if (!home || !settings) return;

  settings.hidden = true;
  home.hidden = false;
  playButton?.focus();
}

export function initNavigation(): void {
  playButton?.addEventListener("click", showSettings);
  backButton?.addEventListener("click", showHome);
}
