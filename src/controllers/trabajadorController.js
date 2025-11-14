const vacationService = require('../services/vacationService');

class TrabajadorController {
  async obtenerTodos(req, res) {
    try {
      const trabajadores = vacationService.obtenerTodosTrabajadores();
      
      res.status(200).json({
        success: true,
        data: trabajadores,
        total: trabajadores.length,
        message: 'Trabajadores obtenidos exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Error al obtener trabajadores',
        message: error.message
      });
    }
  }

  async obtenerPorCodigo(req, res) {
    try {
      const { codigoInterno } = req.params;
      const trabajador = vacationService.obtenerTrabajador(codigoInterno);

      if (!trabajador) {
        return res.status(404).json({
          success: false,
          error: 'Trabajador no encontrado',
          message: `No se encontró un trabajador con el código ${codigoInterno}`
        });
      }

      res.status(200).json({
        success: true,
        data: trabajador,
        message: 'Trabajador encontrado exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Error al obtener trabajador',
        message: error.message
      });
    }
  }

  async crear(req, res) {
    try {
      const {
        cedulaIdentidad,
        nombreCompleto,
        fechaIngreso,
        areaTrabajo,
        cargo,
        diasVacacionesDisponibles
      } = req.body;

      if (!cedulaIdentidad || !nombreCompleto || !fechaIngreso || !areaTrabajo || !cargo) {
        return res.status(400).json({
          success: false,
          error: 'Datos requeridos faltantes',
          message: 'Se requieren: cedulaIdentidad, nombreCompleto, fechaIngreso, areaTrabajo, cargo'
        });
      }

      const trabajador = vacationService.crearTrabajador({
        cedulaIdentidad,
        nombreCompleto,
        fechaIngreso,
        areaTrabajo,
        cargo,
        diasVacacionesDisponibles
      });

      res.status(201).json({
        success: true,
        data: trabajador,
        message: 'Trabajador creado exitosamente'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: 'Error al crear trabajador',
        message: error.message
      });
    }
  }

  async actualizar(req, res) {
    try {
      const { codigoInterno } = req.params;
      const datosActualizados = req.body;

      const trabajadorExistente = vacationService.obtenerTrabajador(codigoInterno);
      if (!trabajadorExistente) {
        return res.status(404).json({
          success: false,
          error: 'Trabajador no encontrado',
          message: `No se encontró un trabajador con el código ${codigoInterno}`
        });
      }

      const trabajadorActualizado = vacationService.actualizarTrabajador(codigoInterno, datosActualizados);

      res.status(200).json({
        success: true,
        data: trabajadorActualizado,
        message: 'Trabajador actualizado exitosamente'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: 'Error al actualizar trabajador',
        message: error.message
      });
    }
  }

  async obtenerSolicitudes(req, res) {
    try {
      const { codigoInterno } = req.params;

      // Verificar que el trabajador existe
      const trabajador = vacationService.obtenerTrabajador(codigoInterno);
      if (!trabajador) {
        return res.status(404).json({
          success: false,
          error: 'Trabajador no encontrado',
          message: `No se encontró un trabajador con el código ${codigoInterno}`
        });
      }

      const solicitudes = vacationService.obtenerSolicitudesPorTrabajador(codigoInterno);

      res.status(200).json({
        success: true,
        data: solicitudes,
        total: solicitudes.length,
        message: 'Solicitudes del trabajador obtenidas exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Error al obtener solicitudes del trabajador',
        message: error.message
      });
    }
  }

  async obtenerEstadisticas(req, res) {
    try {
      const { codigoInterno } = req.params;

      const estadisticas = vacationService.obtenerEstadisticasPorTrabajador(codigoInterno);

      res.status(200).json({
        success: true,
        data: estadisticas,
        message: 'Estadísticas del trabajador obtenidas exitosamente'
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        error: 'Error al obtener estadísticas',
        message: error.message
      });
    }
  }

  async crearSolicitud(req, res) {
    try {
      const { codigoInterno } = req.params;
      const {
        fechaInicio,
        fechaFin,
        cantidadDias,
        cantidadHoras,
        tipoSolicitud,
        motivo
      } = req.body;

      if (!fechaInicio || !fechaFin || !tipoSolicitud) {
        return res.status(400).json({
          success: false,
          error: 'Datos requeridos faltantes',
          message: 'Se requieren: fechaInicio, fechaFin, tipoSolicitud'
        });
      }

      const trabajador = vacationService.obtenerTrabajador(codigoInterno);
      if (!trabajador) {
        return res.status(404).json({
          success: false,
          error: 'Trabajador no encontrado',
          message: `No se encontró un trabajador con el código ${codigoInterno}`
        });
      }

      const solicitud = vacationService.crearSolicitud({
        codigoTrabajador: codigoInterno,
        fechaInicio,
        fechaFin,
        cantidadDias,
        cantidadHoras,
        tipoSolicitud,
        motivo
      });

      res.status(201).json({
        success: true,
        data: solicitud,
        message: 'Solicitud de vacaciones creada exitosamente'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: 'Error al crear solicitud de vacaciones',
        message: error.message
      });
    }
  }
}

module.exports = new TrabajadorController();