const express = require('express');
const servicio = require('./movimientos');

// Creamos el router donde definiremos los endpoints de movimientos
const router = express.Router();

// Definimos el endpoint que lista movimientos, opcionalmente filtrados por el mes recibido en la query
router.get('/', (req, res, next) => {
  try {
    // Pedimos al servicio el listado de movimientos para ese mes y lo devolvemos como respuesta
    res.json(servicio.listar(req.query.mes));
  } catch (e) {
    // Pasamos cualquier error al middleware de manejo de errores
    next(e);
  }
});

// Definimos el endpoint que crea un movimiento nuevo a partir del cuerpo de la petición
router.post('/', (req, res, next) => {
  try {
    // Pedimos al servicio que cree el movimiento y respondemos con estado 201 y el movimiento creado
    res.status(201).json(servicio.crear(req.body));
  } catch (e) {
    // Pasamos cualquier error al middleware de manejo de errores
    next(e);
  }
});

// Definimos el endpoint que actualiza el movimiento indicado por su identificador en la ruta
router.put('/:id', (req, res, next) => {
  try {
    // Pedimos al servicio que actualice el movimiento con los nuevos datos y devolvemos el resultado
    res.json(servicio.actualizar(req.params.id, req.body));
  } catch (e) {
    // Pasamos cualquier error al middleware de manejo de errores
    next(e);
  }
});

// Definimos el endpoint que elimina el movimiento indicado por su identificador en la ruta
router.delete('/:id', (req, res, next) => {
  try {
    // Pedimos al servicio que elimine el movimiento
    servicio.eliminar(req.params.id);
    // Respondemos sin contenido para confirmar que la eliminación se completó
    res.status(204).end();
  } catch (e) {
    // Pasamos cualquier error al middleware de manejo de errores
    next(e);
  }
});

// Exportamos el router para montarlo en la aplicación principal
module.exports = router;
