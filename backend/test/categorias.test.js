const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');

const { app } = require('../main');

// Guardamos aquí la referencia al servidor HTTP que levantaremos para las pruebas
let servidor;
// Guardamos aquí la URL base contra la que lanzaremos las peticiones de prueba
let baseUrl;

// Antes de ejecutar los tests, levantamos el servidor en un puerto libre para poder hacerle peticiones reales
before(async () => {
  // Esperamos a que el servidor esté escuchando antes de continuar con los tests
  await new Promise((resolve) => {
    // Ponemos la aplicación a escuchar en un puerto libre asignado por el sistema operativo
    servidor = app.listen(0, '127.0.0.1', () => {
      // Componemos la URL base a partir del puerto que se le asignó realmente al servidor
      baseUrl = `http://127.0.0.1:${servidor.address().port}`;
      // Señalamos que el servidor ya está listo para recibir peticiones
      resolve();
    });
  });
});

// Después de ejecutar los tests, cerramos el servidor para liberar el puerto
after(async () => {
  // Esperamos a que el cierre del servidor termine antes de dar por acabados los tests
  await new Promise((resolve, reject) => {
    // Cerramos el servidor y propagamos el error si lo hubiera, o confirmamos el cierre correcto
    servidor.close((error) => (error ? reject(error) : resolve()));
  });
});

// Comprobamos que el endpoint de categorías devuelve cada categoría junto con su tipo, ingreso o gasto
test('GET /api/categorias devuelve categorías tipadas', async () => {
  // Hacemos la petición al endpoint de categorías y esperamos su respuesta
  const respuesta = await fetch(`${baseUrl}/api/categorias`);

  // Verificamos que la petición respondió con éxito
  assert.equal(respuesta.status, 200);
  // Verificamos que el cuerpo de la respuesta coincide exactamente con el listado de categorías esperado, con su tipo correspondiente
  assert.deepEqual(await respuesta.json(), [
    { nombre: 'Nomina', tipo: 'INGRESO' },
    { nombre: 'Otros Ingresos', tipo: 'INGRESO' },
    { nombre: 'Vivienda', tipo: 'GASTO' },
    { nombre: 'Alimentacion', tipo: 'GASTO' },
    { nombre: 'Suministros', tipo: 'GASTO' },
    { nombre: 'Transporte', tipo: 'GASTO' },
    { nombre: 'Salud', tipo: 'GASTO' },
    { nombre: 'Ocio y Cultura', tipo: 'GASTO' },
    { nombre: 'Educacion', tipo: 'GASTO' },
    { nombre: 'Comunicaciones', tipo: 'GASTO' },
    { nombre: 'Seguros', tipo: 'GASTO' },
    { nombre: 'Ahorro/Inversion', tipo: 'GASTO' },
    { nombre: 'Otros', tipo: 'GASTO' }
  ]);
});

// Comprobamos que el endpoint de movimientos responde con una colección, aunque no evaluamos su contenido
test('GET /api/movimientos conserva una respuesta de colección', async () => {
  // Hacemos la petición al endpoint de movimientos y esperamos su respuesta
  const respuesta = await fetch(`${baseUrl}/api/movimientos`);

  // Verificamos que la petición respondió con éxito
  assert.equal(respuesta.status, 200);
  // Verificamos que el cuerpo de la respuesta es un array, sin comprobar su contenido
  assert.ok(Array.isArray(await respuesta.json()));
});
