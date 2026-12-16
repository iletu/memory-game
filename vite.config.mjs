import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: {
    cssCodeSplit: false,
    modulePreload: false,
    rolldownOptions: {
      output: { format: "iife" },
    },
  },
  plugins: [
    {
      name: "local-file-preview",
      apply: "build",
      // Beim Doppelklick blockiert der Browser externe ES-Module.
      transformIndexHtml: {
        order: "post",
        handler(html) {
          return html
            .replace('<script type="module" crossorigin src=', '<script defer src=')
            .replace('<link rel="stylesheet" crossorigin href=', '<link rel="stylesheet" href=');
        },
      },
    },
  ],
});
