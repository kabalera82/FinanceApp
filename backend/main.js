require('dotenv').config();

const express = require('express');
const cors = require('cors');
const movimientos = require('./src/movimientos.routes');
const { inicializar } = require('./src/movimientos');
const { CATEGORIAS, CATEGORIAS_INGRESO } = require('./src/categorias');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/movimientos', movimientos);

app.get('/api/categorias', (req, res) =>
  res.json(
    CATEGORIAS.map((nombre) => ({
      nombre,
      tipo: CATEGORIAS_INGRESO.includes(nombre) ? 'INGRESO' : 'GASTO'
    }))
  )
);

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

app.use((err, req, res, next) => {
  if (err.status) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

function iniciar() {
  console.log(`[csv] ${inicializar()}`);
  return app.listen(PORT, () => console.log(`Servidor escuchando en el puerto ${PORT}`));
}

if (require.main === module) iniciar();

module.exports = { app, iniciar };
