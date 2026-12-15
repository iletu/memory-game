import { CARD_COUNTS, type GameSettings } from "./settings";

const MOTIFS: Record<GameSettings["theme"], string[]> = {
  "code-vibes": [
    "angular", "bootstrap", "css", "database", "django", "firebase",
    "git", "github", "html", "javascript", "nodejs", "python",
    "react", "sass", "terminal", "typescript", "vscode", "vue",
  ],
  gaming: [
    "ace", "banana", "circle-mask", "coin", "controller", "dice",
    "handheld", "level-up", "maze", "mushroom", "pixel-face", "play",
    "puzzle", "snake", "spiral", "square-mask", "triangle-mask", "yellow-character",
  ],
  "da-projects": [
    "basket", "bowl", "chat", "chef-hat", "contacts", "currency",
    "eggs", "flower", "green-logo", "join", "noodles", "purple-arrow",
    "red-white-ball", "smiley", "sombrero", "tic-tac-toe", "trees", "wave",
  ],
  food: [
    "burger", "chocolate", "corn-dog", "cupcake", "donut", "flan",
    "fried-chicken", "fries", "ice-cream", "macarons", "pizza", "pretzel",
    "pudding", "salad", "sandwich", "sushi", "taco", "wrap",
  ],
};

/** Mischt die Karten direkt im übergebenen Array. */
function shuffle(cards: string[]): void {
  for (let i = cards.length - 1; i > 0; i--) {
    const RANDOM_INDEX: number = Math.floor(Math.random() * (i + 1));
    const SAVED_CARD: string = cards[i];
    cards[i] = cards[RANDOM_INDEX];
    cards[RANDOM_INDEX] = SAVED_CARD;
  }
}

/** Wählt zufällige Motive und legt jedes zweimal ins gemischte Deck. */
export function createDeck(settings: GameSettings): string[] {
  const PAIR_COUNT: number = CARD_COUNTS[settings.boardSize] / 2;
  const AVAILABLE: string[] = [...MOTIFS[settings.theme]];
  shuffle(AVAILABLE);

  const SELECTED: string[] = AVAILABLE.slice(0, PAIR_COUNT);
  const DECK: string[] = [...SELECTED, ...SELECTED];
  shuffle(DECK);
  return DECK;
}
