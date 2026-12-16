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

/**
 * Shuffles the cards in the same array.
 *
 * @param cards - The list of cards to mix in place.
 */
function shuffle(cards: string[]): void {
  for (let i = cards.length - 1; i > 0; i--) {
    const RANDOM_INDEX: number = Math.floor(Math.random() * (i + 1));
    const SAVED_CARD: string | undefined = cards[i];
    const RANDOM_CARD: string | undefined = cards[RANDOM_INDEX];
    if (SAVED_CARD === undefined || RANDOM_CARD === undefined) {
      throw new Error("Missing card while shuffling.");
    }
    cards[i] = RANDOM_CARD;
    cards[RANDOM_INDEX] = SAVED_CARD;
  }
}

/**
 * Picks random images, adds two of each, and shuffles the cards.
 *
 * @param settings - The theme and board size used to build the deck.
 * @returns A shuffled list with two cards for each picture.
 */
export function createDeck(settings: GameSettings): string[] {
  const PAIR_COUNT: number = CARD_COUNTS[settings.boardSize] / 2;
  const AVAILABLE: string[] = [...MOTIFS[settings.theme]];
  shuffle(AVAILABLE);

  const SELECTED: string[] = AVAILABLE.slice(0, PAIR_COUNT);
  const DECK: string[] = [...SELECTED, ...SELECTED];
  shuffle(DECK);
  return DECK;
}
