const express = require('express');
const servicio = require('./movimientos');

const router = express.Router();

router.get('/', (req, res, next) => {
  try {
    res.json(servicio.listar(req.query.mes));
  } catch (e) {
    next(e);
  }
});

router.post('/', (req, res, next) => {
  try {
    res.status(201).json(servicio.crear(req.body));
  } catch (e) {
    next(e);
  }
});

router.put('/:id', (req, res, next) => {
  try {
    res.json(servicio.actualizar(req.params.id, req.body));
  } catch (e) {
    next(e);
  }
});

router.delete('/:id', (req, res, next) => {
  try {
    servicio.eliminar(req.params.id);
    res.status(204).end();
  } catch (e) {
    next(e);
  }
});

module.exports = router;
