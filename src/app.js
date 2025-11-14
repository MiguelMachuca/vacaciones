const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { body, validationResult } = require('express-validator');

const trabajadorRoutes = require('./routes/trabajadores');
const solicitudRoutes = require('./routes/solicitudes');
const administradorRoutes = require('./routes/administradores');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));


app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'API de Gestión de Vacaciones funcionando correctamente',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/trabajadores', trabajadorRoutes);
app.use('/api/solicitudes', solicitudRoutes);
app.use('/api/administradores', administradorRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Error interno del servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Algo salió mal'
  });
});


app.use((req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada',
    message: `La ruta ${req.method} ${req.originalUrl} no existe`
  });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});

module.exports = app;