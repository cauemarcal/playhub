import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: './index.html',
        primary: './2por99.html',
        secondary: './3por99.html',
        promocoesSemana: './promocoes-semana.html',
      },
    },
  },
});
