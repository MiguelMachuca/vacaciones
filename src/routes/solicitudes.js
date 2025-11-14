const express = require('express');
const solicitudController = require('../controllers/solicitudController');
const { body, param } = require('express-validator');

const router = express.Router();

const validarAprobar = [
  body('codigoAdministrador')
    .notEmpty()
    .withMessage('El código del administrador es requerido'),
  body('comentarios')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Los comentarios no pueden exceder 500 caracteres')
];

const validarRechazar = [
  body('codigoAdministrador')
    .notEmpty()
    .withMessage('El código del administrador es requerido'),
  body('motivo')
    .notEmpty()
    .withMessage('El motivo del rechazo es requerido')
];

const validarCodigoSolicitud = [
  param('codigoSolicitud')
    .notEmpty()
    .withMessage('El código de solicitud es requerido')
];

router.get('/', solicitudController.obtenerTodas);
router.get('/pendientes', solicitudController.obtenerPendientes);
router.get('/estadisticas', solicitudController.obtenerEstadisticasGenerales);
router.get('/trabajador/:codigoTrabajador', solicitudController.obtenerPorTrabajador);
router.get('/:codigoSolicitud', validarCodigoSolicitud, solicitudController.obtenerPorCodigo);

router.put('/:codigoSolicitud/aprobar', validarCodigoSolicitud, validarAprobar, solicitudController.aprobar);
router.put('/:codigoSolicitud/rechazar', validarCodigoSolicitud, validarRechazar, solicitudController.rechazar);

module.exports = router;