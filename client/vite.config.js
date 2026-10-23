import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // While developing, send any /api request to the Express server
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
  // Settings for running client tests with Vitest
  test: {
    environment: 'jsdom', // pretend browser, so pages can be shown in tests
    globals: true, // lets Testing Library clean up after each test
    setupFiles: './src/setupTests.js', // runs before every test file
  },
});
