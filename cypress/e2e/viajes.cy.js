// Pruebas E2E de Rumbo Sur (agencia de viajes).
// Cypress abre la app real en el navegador y hace lo mismo que haría un usuario.
// Los datos vienen de MSW: REST para los destinos y GraphQL para vuelos y hoteles.

describe('Rumbo Sur · Pruebas E2E', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('1. Muestra la página de inicio con los 6 destinos de la API REST', () => {
    cy.contains('h1', '¿A dónde quieres viajar?').should('be.visible');
    cy.get('nav').contains('Destinos').should('be.visible');
    cy.get('nav').contains('Cómo funciona').should('be.visible');

    // Cada destino tiene su enlace "Ver vuelos y hoteles"
    cy.contains('a', 'Ver vuelos y hoteles').should('exist');
    cy.get('a').filter(':contains("Ver vuelos y hoteles")').should('have.length', 6);
    cy.contains('h3', 'Cusco').should('be.visible');
    cy.contains('h3', 'San Pedro de Atacama').should('be.visible');
  });

  it('2. Busca destinos por país o actividad y avisa si no hay resultados', () => {
    cy.contains('h3', 'Cusco').should('be.visible');

    // Búsqueda sin tilde: "peru" encuentra Cusco
    cy.get('input[type="search"]').type('peru');
    cy.contains('h3', 'Cusco').should('be.visible');
    cy.contains('h3', 'Madrid').should('not.exist');

    // Búsqueda por actividad
    cy.get('input[type="search"]').clear().type('tango');
    cy.contains('h3', 'Buenos Aires').should('be.visible');
    cy.contains('h3', 'Cusco').should('not.exist');

    // Sin coincidencias
    cy.get('input[type="search"]').clear().type('tokio');
    cy.contains('No encontramos destinos').should('be.visible');
  });

  it('3. Arma un viaje completo: elige destino, vuelo y hotel y calcula el total', () => {
    cy.contains('a', 'Cusco').click();

    // Datos del destino (REST) y vuelos y hoteles (GraphQL)
    cy.url().should('include', '/destinos/cusco');
    cy.contains('h1', 'Cusco').should('be.visible');
    cy.contains('Excursión a Machu Picchu').should('be.visible');
    cy.contains('button', 'LA 2410').should('be.visible');

    // Las opciones sin cupo no se pueden elegir
    cy.contains('button', 'H2 4100').should('be.disabled');
    cy.contains('Vuelo agotado').should('be.visible');

    // Elige vuelo y hotel
    cy.contains('button', 'LA 2410').click().should('have.attr', 'aria-pressed', 'true');
    cy.contains('button', 'Casona Inti').click();

    // 1 pasajero × $449.990 + 6 noches × $69.990 = $869.930
    cy.get('aside[aria-label="Resumen del viaje"]').within(() => {
      cy.contains('$869.930').should('be.visible');
      cy.contains('¡Tu viaje está listo para reservar!').should('be.visible');

      cy.contains('button', 'Limpiar selección').click();
      cy.contains('Elige un vuelo').should('be.visible');
      cy.contains('$0').should('be.visible');
    });
  });

  it('4. Al aumentar los pasajeros deshabilita el vuelo sin asientos suficientes', () => {
    cy.visit('/destinos/cancun');
    cy.contains('h1', 'Cancún').should('be.visible');

    // LA 8120 tiene solo 3 asientos
    cy.contains('button', 'LA 8120').click();
    cy.get('select').select('4');

    cy.contains('button', 'LA 8120').should('be.disabled');
    cy.contains('No alcanza para 4 pasajeros').should('be.visible');
    cy.get('aside[aria-label="Resumen del viaje"]').contains('Elige un vuelo').should('be.visible');

    // Con el filtro activo, el vuelo que no alcanza desaparece
    cy.get('input[type="checkbox"]').check();
    cy.contains('button', 'LA 8120').should('not.exist');
    cy.contains('button', 'AM 15').should('be.visible');
  });

  it('5. Navega con el menú y muestra los errores simulados de REST y GraphQL', () => {
    cy.get('nav').contains('Cómo funciona').click();
    cy.url().should('include', '/como-funciona');
    cy.contains('h1', 'Cómo funciona').should('be.visible');

    cy.contains('button', 'Simular error 500 en REST').click();
    cy.get('[role="alert"]').should('contain', 'Error interno del servidor (500)');

    cy.contains('button', 'Simular error en GraphQL').click();
    cy.get('[role="alert"]').should('contain', 'El servicio de vuelos no está disponible');

    // Volver al inicio desde el menú
    cy.get('nav').contains('Destinos').click();
    cy.contains('h1', '¿A dónde quieres viajar?').should('be.visible');
  });

  it('6. Muestra mensajes claros para un destino o una página que no existen', () => {
    cy.visit('/destinos/lima');
    cy.contains('Destino no encontrado').should('be.visible');
    cy.contains('El destino "lima" no existe.').should('be.visible');

    cy.visit('/esta-pagina-no-existe');
    cy.contains('Página no encontrada').should('be.visible');
    cy.contains('a', 'Ver destinos').click();
    cy.contains('h1', '¿A dónde quieres viajar?').should('be.visible');
  });
});
