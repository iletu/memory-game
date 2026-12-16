# Memory Game

Find matching pairs of cards on your own, play with a friend on the same device, or test your memory in a timed preview challenge.

I built this browser game as part of my Developer Akademie course. The design is based on the Figma template provided for the project. I used HTML, SCSS, TypeScript and Vite.

## How to play

1. Select **Play** and choose a theme from Code vibes, Gaming, DA Projects or Foods.
2. Choose a board size and a game mode, then select **Start**.
3. Turn over two cards. This counts as one move. Matching cards stay face up. If the pictures are different, the cards turn face down again.

### Single player

Enter your name and find all the pairs in as few moves as possible. The timer starts when you turn over your first card. The result screen shows your moves, your time and the minimum number of moves for that board.

**Highscores** shows the five best solo results for each board size. Fewer moves rank higher. If two players use the same number of moves, the faster time wins. Scores are saved in the current browser using local storage.

### Two players

Choose whether Blue or Orange starts. Find a pair to score one point and take another turn. If you miss, the other player takes over. The player with more pairs wins. Equal scores mean a draw.

### Challenge mode

All cards start face up. Use the countdown to memorize their positions. Once the cards turn face down, you have enough moves to find every pair and make two mistakes.

| Cards | Preview time | Move limit |
| ---: | ---: | ---: |
| 16 | 5 seconds | 10 |
| 24 | 8 seconds | 14 |
| 36 | 12 seconds | 20 |

Select **Try again** to play with a newly shuffled board. Challenge results do not count toward solo highscores.

The 36-card board is disabled in all modes when the shorter side of the browser window is 480 pixels or less. This keeps the cards large enough to tap.

## Run locally

Install Node.js 22.12 or later and npm. Then run these commands in a terminal.

```sh
git clone https://github.com/iletu/memory-game.git
cd memory-game
npm ci
npm run dev
```

Open the local URL printed by Vite. Press **Ctrl+C** in the terminal to stop the server.

## Build and preview

```sh
npm run build
npm run preview
```

This creates a production-ready version of the game in the `dist` folder and lets you preview it locally.
