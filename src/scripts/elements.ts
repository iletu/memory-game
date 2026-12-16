// Elements used by more than one module.
export const GAME: HTMLElement = document.getElementById("game")!;
export const GAME_OVER: HTMLElement = document.getElementById("game-over")!;
export const WINNER: HTMLElement = document.getElementById("winner")!;
export const WINNER_TITLE: HTMLElement = WINNER.querySelector("h2")!;
export const QUIT_DIALOG: HTMLDialogElement = document.querySelector<HTMLDialogElement>(".quit")!;
export const START: HTMLButtonElement = document.querySelector<HTMLButtonElement>(".settings__start")!;
export const SHOW_WINNER: HTMLElement = document.getElementById("show-winner")!;
