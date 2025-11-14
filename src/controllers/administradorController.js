const vacationService = require('../services/vacationService');

class AdministradorController {
  async obtenerTodos(req, res) {
    try {
      const administradores = vacationService.obtenerTodosAdministradores();
      
      res.status(200).json({
        success: true,
        data: administradores,
        total: administradores.length,
        message: 'Administradores obtenidos exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Error al obtener administradores',
        message: error.message
      });
    }
  }

  async obtenerPorCodigo(req, res) {
    try {
      const { codigoAdmin } = req.params;
      const administrador = vacationService.obtenerAdministrador(codigoAdmin);

      if (!administrador) {
        return res.status(404).json({
          success: false,
          error: 'Administrador no encontrado',
          message: `No se encontró un administrador con el código ${codigoAdmin}`
        });
      }

      res.status(200).json({
        success: true,
        data: administrador,
        message: 'Administrador encontrado exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Error al obtener administrador',
        message: error.message
      });
    }
  }

  async crear(req, res) {
    try {
      const {
        nombreAdmin,
        email,
        rol
      } = req.body;

      if (!nombreAdmin || !email || !rol) {
        return res.status(400).json({
          success: false,
          error: 'Datos requeridos faltantes',
          message: 'Se requieren: nombreAdmin, email, rol'
        });
      }

      const administrador = vacationService.crearAdministrador({
        nombreAdmin,
        email,
        rol
      });

      res.status(201).json({
        success: true,
        data: administrador,
        message: 'Administrador creado exitosamente'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: 'Error al crear administrador',
        message: error.message
      });
    }
  }

  async obtenerSolicitudesProcesadas(req, res) {
    try {
      const { codigoAdmin } = req.params;

      const administrador = vacationService.obtenerAdministrador(codigoAdmin);
      if (!administrador) {
        return res.status(404).json({
          success: false,
          error: 'Administrador no encontrado',
          message: `No se encontró un administrador con el código ${codigoAdmin}`
        });
      }

      const todasLasSolicitudes = vacationService.obtenerTodasSolicitudes();
      const solicitudesProcesadas = todasLasSolicitudes.filter(s => s.codigoAdministrador === codigoAdmin);

      res.status(200).json({
        success: true,
        data: solicitudesProcesadas,
        total: solicitudesProcesadas.length,
        message: 'Solicitudes procesadas por el administrador obtenidas exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Error al obtener solicitudes procesadas',
        message: error.message
      });
    }
  }


  async obtenerDashboard(req, res) {
    try {
      const { codigoAdmin } = req.params;

      const administrador = vacationService.obtenerAdministrador(codigoAdmin);
      if (!administrador) {
        return res.status(404).json({
          success: false,
          error: 'Administrador no encontrado',
          message: `No se encontró un administrador con el código ${codigoAdmin}`
        });
      }

      const solicitudesPendientes = vacationService.obtenerSolicitudesPendientes();
      const todasLasSolicitudes = vacationService.obtenerTodasSolicitudes();
      const solicitudesProcesadas = todasLasSolicitudes.filter(s => s.codigoAdministrador === codigoAdmin);
      const trabajadores = vacationService.obtenerTodosTrabajadores();

      const procesadasAprobadas = solicitudesProcesadas.filter(s => s.estado === 'APROBADA').length;
      const procesadasRechazadas = solicitudesProcesadas.filter(s => s.estado === 'RECHAZADA').length;

      const solicitudesPorArea = {};
      todasLasSolicitudes.forEach(s => {
        const trabajador = trabajadores.find(t => t.codigoInterno === s.codigoTrabajador);
        if (trabajador) {
          const area = trabajador.areaTrabajo;
          if (!solicitudesPorArea[area]) {
            solicitudesPorArea[area] = 0;
          }
          solicitudesPorArea[area]++;
        }
      });

      const dashboard = {
        administrador: administrador.toJSON(),
        estadisticasGenerales: {
          solicitudesPendientes: solicitudesPendientes.length,
          solicitudesProcesadasTotal: solicitudesProcesadas.length,
          aprobadas: procesadasAprobadas,
          rechazadas: procesadasRechazadas,
          totalTrabajadores: trabajadores.length
        },
        solicitudesPorArea,
        solicitudesRecientes: solicitudesPendientes
          .sort((a, b) => new Date(b.fechaSolicitud) - new Date(a.fechaSolicitud))
          .slice(0, 5)
      };

      res.status(200).json({
        success: true,
        data: dashboard,
        message: 'Dashboard del administrador obtenido exitosamente'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Error al obtener dashboard del administrador',
        message: error.message
      });
    }
  }
}

module.exports = new AdministradorController();