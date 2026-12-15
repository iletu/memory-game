const home: HTMLElement | null = document.getElementById("home");

const settings: HTMLElement | null = document.getElementById("settings");

const playButton: HTMLButtonElement | null =
  document.querySelector<HTMLButtonElement>(".home__button");

function showSettings(): void {
  if (!home || !settings) return;

  home.hidden = true;
  settings.hidden = false;
  settings.querySelector<HTMLElement>(".settings__title")?.focus();
}

export function initNavigation(): void {
  playButton?.addEventListener("click", showSettings);
}
