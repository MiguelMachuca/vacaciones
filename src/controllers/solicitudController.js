const vacationService = require('../services/vacationService');

class SolicitudController {
  async obtenerTodas(req, res) {
    try {
      const solicitudes = vacationService.obtenerTodasSolicitudes();
      
      res.status(200).json({
        success: true,
        data: solicitudes,
        total: solicitudes.length,
        message: 'Solicitudes obtenidas exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Error al obtener solicitudes',
        message: error.message
      });
    }
  }

  async obtenerPorCodigo(req, res) {
    try {
      const { codigoSolicitud } = req.params;
      const solicitud = vacationService.obtenerSolicitud(codigoSolicitud);

      if (!solicitud) {
        return res.status(404).json({
          success: false,
          error: 'Solicitud no encontrada',
          message: `No se encontró una solicitud con el código ${codigoSolicitud}`
        });
      }

      res.status(200).json({
        success: true,
        data: solicitud,
        message: 'Solicitud encontrada exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Error al obtener solicitud',
        message: error.message
      });
    }
  }

  async obtenerPendientes(req, res) {
    try {
      const solicitudesPendientes = vacationService.obtenerSolicitudesPendientes();
      
      res.status(200).json({
        success: true,
        data: solicitudesPendientes,
        total: solicitudesPendientes.length,
        message: 'Solicitudes pendientes obtenidas exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Error al obtener solicitudes pendientes',
        message: error.message
      });
    }
  }

  async aprobar(req, res) {
    try {
      const { codigoSolicitud } = req.params;
      const { codigoAdministrador, comentarios } = req.body;

      if (!codigoAdministrador) {
        return res.status(400).json({
          success: false,
          error: 'Código de administrador requerido',
          message: 'Se requiere el código del administrador que aprueba la solicitud'
        });
      }

      const solicitud = vacationService.aprobarSolicitud(codigoSolicitud, codigoAdministrador, comentarios);

      res.status(200).json({
        success: true,
        data: solicitud,
        message: 'Solicitud aprobada exitosamente'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: 'Error al aprobar solicitud',
        message: error.message
      });
    }
  }

  async rechazar(req, res) {
    try {
      const { codigoSolicitud } = req.params;
      const { codigoAdministrador, motivo } = req.body;

      if (!codigoAdministrador) {
        return res.status(400).json({
          success: false,
          error: 'Código de administrador requerido',
          message: 'Se requiere el código del administrador que rechaza la solicitud'
        });
      }

      if (!motivo) {
        return res.status(400).json({
          success: false,
          error: 'Motivo de rechazo requerido',
          message: 'Se requiere el motivo del rechazo de la solicitud'
        });
      }

      const solicitud = vacationService.rechazarSolicitud(codigoSolicitud, codigoAdministrador, motivo);

      res.status(200).json({
        success: true,
        data: solicitud,
        message: 'Solicitud rechazada exitosamente'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: 'Error al rechazar solicitud',
        message: error.message
      });
    }
  }

  async obtenerPorTrabajador(req, res) {
    try {
      const { codigoTrabajador } = req.params;

      const trabajador = vacationService.obtenerTrabajador(codigoTrabajador);
      if (!trabajador) {
        return res.status(404).json({
          success: false,
          error: 'Trabajador no encontrado',
          message: `No se encontró un trabajador con el código ${codigoTrabajador}`
        });
      }

      const solicitudes = vacationService.obtenerSolicitudesPorTrabajador(codigoTrabajador);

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

  async obtenerEstadisticasGenerales(req, res) {
    try {
      const solicitudes = vacationService.obtenerTodasSolicitudes();
      const trabajadores = vacationService.obtenerTodosTrabajadores();
      
      const totalSolicitudes = solicitudes.length;
      const pendientes = solicitudes.filter(s => s.estado === 'PENDIENTE').length;
      const aprobadas = solicitudes.filter(s => s.estado === 'APROBADA').length;
      const rechazadas = solicitudes.filter(s => s.estado === 'RECHAZADA').length;

      const diasSolicitados = solicitudes.reduce((total, s) => {
        return total + (s.cantidadDias || s.calcularDuracion());
      }, 0);

      const estadisticas = {
        resumen: {
          totalSolicitudes,
          pendientes,
          aprobadas,
          rechazadas,
          diasSolicitados,
          totalTrabajadores: trabajadores.length
        },
        porcentajes: {
          pendientes: totalSolicitudes > 0 ? Math.round((pendientes / totalSolicitudes) * 100) : 0,
          aprobadas: totalSolicitudes > 0 ? Math.round((aprobadas / totalSolicitudes) * 100) : 0,
          rechazadas: totalSolicitudes > 0 ? Math.round((rechazadas / totalSolicitudes) * 100) : 0
        },
        solicitudesRecientes: solicitudes
          .sort((a, b) => new Date(b.creadoEn) - new Date(a.creadoEn))
          .slice(0, 10)
      };

      res.status(200).json({
        success: true,
        data: estadisticas,
        message: 'Estadísticas generales obtenidas exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Error al obtener estadísticas generales',
        message: error.message
      });
    }
  }
}

module.exports = new SolicitudController();