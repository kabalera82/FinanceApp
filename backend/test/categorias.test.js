const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');

const { app } = require('../main');

let servidor;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    servidor = app.listen(0, '127.0.0.1', () => {
      baseUrl = `http://127.0.0.1:${servidor.address().port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve, reject) => {
    servidor.close((error) => (error ? reject(error) : resolve()));
  });
});

test('GET /api/categorias devuelve categorías tipadas', async () => {
  const respuesta = await fetch(`${baseUrl}/api/categorias`);

  assert.equal(respuesta.status, 200);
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

test('GET /api/movimientos conserva una respuesta de colección', async () => {
  const respuesta = await fetch(`${baseUrl}/api/movimientos`);

  assert.equal(respuesta.status, 200);
  assert.ok(Array.isArray(await respuesta.json()));
});
