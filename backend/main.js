require('dotenv').config();

const express = require('express');
const cors = require('cors');
const movimientos = require('./src/movimientos.routes');
const { inicializar } = require('./src/movimientos');
const { CATEGORIAS, CATEGORIAS_INGRESO } = require('./src/categorias');

// Creamos la aplicación Express que gestionará las peticiones HTTP
const app = express();
// Determinamos el puerto de escucha desde la variable de entorno, o usamos 3000 por defecto
const PORT = process.env.PORT || 3000;

// Habilitamos CORS para permitir peticiones desde otros orígenes
app.use(cors());
// Habilitamos el parseo automático de cuerpos de petición en formato JSON
app.use(express.json());

// Montamos el router de movimientos bajo la ruta /api/movimientos
app.use('/api/movimientos', movimientos);

// Definimos el endpoint que devuelve el listado de categorías, indicando si cada una es de ingreso o de gasto
app.get('/api/categorias', (req, res) =>
  res.json(
    // Transformamos cada nombre de categoría en un objeto con su nombre y su tipo, ingreso o gasto
    CATEGORIAS.map((nombre) => ({
      nombre,
      tipo: CATEGORIAS_INGRESO.includes(nombre) ? 'INGRESO' : 'GASTO'
    }))
  )
);

// Registramos un manejador para cualquier ruta no definida, devolviendo un error 404
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

// Registramos el middleware de manejo de errores, que captura cualquier error lanzado en las rutas anteriores
app.use((err, req, res, next) => {
  // Si el error trae un código de estado propio, respondemos con ese código y su mensaje
  if (err.status) return res.status(err.status).json({ error: err.message });
  // En caso contrario, registramos el error completo en consola para depuración
  console.error(err);
  // Devolvemos un error genérico 500 para no filtrar detalles internos al cliente
  res.status(500).json({ error: 'Error interno del servidor' });
});

// Función que arranca el servidor: inicializa el CSV de datos y pone la aplicación a escuchar peticiones
function iniciar() {
  // Inicializamos el fichero CSV de movimientos y mostramos por consola la ruta usada
  console.log(`[csv] ${inicializar()}`);
  // Ponemos el servidor a escuchar en el puerto configurado y confirmamos por consola cuando esté listo
  return app.listen(PORT, () => console.log(`Servidor escuchando en el puerto ${PORT}`));
}

// Si este fichero se ejecuta directamente (no importado desde otro módulo), arrancamos el servidor
if (require.main === module) iniciar();


// Exportamos la aplicación y la función de arranque para poder reutilizarlas, por ejemplo en los tests
module.exports = { app, iniciar };
