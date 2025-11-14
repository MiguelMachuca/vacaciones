const express = require('express');
const trabajadorController = require('../controllers/trabajadorController');
const { body } = require('express-validator');

const router = express.Router();

const validarCrearTrabajador = [
  body('cedulaIdentidad')
    .isLength({ min: 6 })
    .withMessage('La cédula debe tener al menos 6 caracteres'),
  body('nombreCompleto')
    .isLength({ min: 2 })
    .withMessage('El nombre completo debe tener al menos 2 caracteres'),
  body('fechaIngreso')
    .isISO8601()
    .withMessage('La fecha de ingreso debe ser una fecha válida'),
  body('areaTrabajo')
    .notEmpty()
    .withMessage('El área de trabajo es requerida'),
  body('cargo')
    .notEmpty()
    .withMessage('El cargo es requerido'),
  body('diasVacacionesDisponibles')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Los días de vacaciones deben ser un número entero positivo')
];

const validarCrearSolicitud = [
  body('fechaInicio')
    .isISO8601()
    .withMessage('La fecha de inicio debe ser una fecha válida'),
  body('fechaFin')
    .isISO8601()
    .withMessage('La fecha de fin debe ser una fecha válida'),
  body('tipoSolicitud')
    .isIn(['POR_DIA', 'POR_HORA', 'PARCIAL'])
    .withMessage('El tipo de solicitud debe ser: POR_DIA, POR_HORA o PARCIAL'),
  body('cantidadDias')
    .optional()
    .isInt({ min: 0 })
    .withMessage('La cantidad de días debe ser un número entero positivo'),
  body('cantidadHoras')
    .optional()
    .isInt({ min: 0 })
    .withMessage('La cantidad de horas debe ser un número entero positivo'),
  body('motivo')
    .optional()
    .isLength({ max: 500 })
    .withMessage('El motivo no puede exceder 500 caracteres')
];

router.get('/', trabajadorController.obtenerTodos);
router.get('/:codigoInterno', trabajadorController.obtenerPorCodigo);
router.post('/', validarCrearTrabajador, trabajadorController.crear);
router.put('/:codigoInterno', trabajadorController.actualizar);

router.get('/:codigoInterno/solicitudes', trabajadorController.obtenerSolicitudes);
router.get('/:codigoInterno/estadisticas', trabajadorController.obtenerEstadisticas);
router.post('/:codigoInterno/solicitudes', validarCrearSolicitud, trabajadorController.crearSolicitud);

module.exports = router;