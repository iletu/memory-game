import { cardCounts, type GameSettings } from "./settings";

const motifs = {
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

// Von hinten nach vorne für jeden Platz eine zufällige Karte ziehen.
function shuffle(cards: string[]): void {
  for (let i = cards.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));
    const savedCard = cards[i];
    cards[i] = cards[randomIndex];
    cards[randomIndex] = savedCard;
  }
}

export function createDeck(settings: GameSettings): string[] {
  const pairCount = cardCounts[settings.boardSize] / 2;
  const available = [...motifs[settings.theme]];
  shuffle(available);

  const selected = available.slice(0, pairCount);
  const deck = [...selected, ...selected];
  shuffle(deck);
  return deck;
}
