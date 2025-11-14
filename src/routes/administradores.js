const express = require('express');
const administradorController = require('../controllers/administradorController');
const { body, param } = require('express-validator');

const router = express.Router();

const validarCrearAdministrador = [
  body('nombreAdmin')
    .isLength({ min: 2 })
    .withMessage('El nombre del administrador debe tener al menos 2 caracteres'),
  body('email')
    .isEmail()
    .withMessage('El email debe ser válido'),
  body('rol')
    .isIn(['ADMIN', 'SUPERVISOR', 'GERENTE'])
    .withMessage('El rol debe ser: ADMIN, SUPERVISOR o GERENTE')
];

const validarCodigoAdmin = [
  param('codigoAdmin')
    .notEmpty()
    .withMessage('El código del administrador es requerido')
];

// Rutas de administradores
router.get('/', administradorController.obtenerTodos);
router.get('/:codigoAdmin', validarCodigoAdmin, administradorController.obtenerPorCodigo);
router.post('/', validarCrearAdministrador, administradorController.crear);
router.get('/:codigoAdmin/solicitudes', validarCodigoAdmin, administradorController.obtenerSolicitudesProcesadas);
router.get('/:codigoAdmin/dashboard', validarCodigoAdmin, administradorController.obtenerDashboard);

module.exports = router;