// Se carga antes de cada archivo de pruebas E2E.
// Aquí se podrían agregar comandos personalizados de Cypress.

// Antes de cada prueba se limpia lo guardado por el navegador,
// para que cada prueba parta desde cero.
beforeEach(() => {
  cy.clearLocalStorage();
});
