// Configuración de Cypress (pruebas E2E)
const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    // La app debe estar corriendo con "npm run dev" (Vite en el puerto 3000)
    baseUrl: 'http://localhost:3000',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    // Los mocks de MSW responden con un pequeño retraso, como un servidor real
    defaultCommandTimeout: 8000,
    viewportWidth: 1280,
    viewportHeight: 800,
  },
  video: false,
});
