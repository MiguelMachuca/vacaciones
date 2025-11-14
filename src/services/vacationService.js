const Trabajador = require('../models/Trabajador');
const { SolicitudVacaciones, EstadoSolicitud } = require('../models/SolicitudVacaciones');
const Administrador = require('../models/Administrador');

class VacationService {
  constructor() {
    this.trabajadores = new Map();
    this.solicitudes = new Map();
    this.administradores = new Map();
    
    this.inicializarDatosEjemplo();
  }

  inicializarDatosEjemplo() {
    const admin = new Administrador({
      codigoAdmin: 'admin-001',
      nombreAdmin: 'Administrador del Sistema',
      email: 'admin@empresa.com',
      rol: 'ADMIN'
    });
    this.administradores.set(admin.codigoAdmin, admin);

    const trabajadoresEjemplo = [
      {
        codigoInterno: 'TR001',
        cedulaIdentidad: '12345678',
        nombreCompleto: 'Juan Pérez García',
        fechaIngreso: '2022-01-15',
        areaTrabajo: 'Desarrollo',
        cargo: 'Desarrollador Junior'
      },
      {
        codigoInterno: 'TR002',
        cedulaIdentidad: '87654321',
        nombreCompleto: 'María Rodríguez López',
        fechaIngreso: '2020-03-10',
        areaTrabajo: 'Marketing',
        cargo: 'Especialista en Marketing'
      },
      {
        codigoInterno: 'TR003',
        cedulaIdentidad: '11223344',
        nombreCompleto: 'Carlos Mendoza Silva',
        fechaIngreso: '2019-08-20',
        areaTrabajo: 'Recursos Humanos',
        cargo: 'Analista RRHH'
      }
    ];

    trabajadoresEjemplo.forEach(trabajadorData => {
      const trabajador = new Trabajador(trabajadorData);
      this.trabajadores.set(trabajador.codigoInterno, trabajador);
    });
  }

  crearTrabajador(datosTrabajador) {
    const trabajador = new Trabajador(datosTrabajador);
    const errores = trabajador.validar();

    if (errores.length > 0) {
      throw new Error(`Datos inválidos: ${errores.join(', ')}`);
    }

    for (const t of this.trabajadores.values()) {
      if (t.cedulaIdentidad === trabajador.cedulaIdentidad) {
        throw new Error('Ya existe un trabajador con esa cédula de identidad');
      }
    }

    this.trabajadores.set(trabajador.codigoInterno, trabajador);
    return trabajador;
  }

  obtenerTrabajador(codigoInterno) {
    return this.trabajadores.get(codigoInterno);
  }

  obtenerTodosTrabajadores() {
    return Array.from(this.trabajadores.values());
  }

  actualizarTrabajador(codigoInterno, datosActualizados) {
    const trabajador = this.trabajadores.get(codigoInterno);
    if (!trabajador) {
      throw new Error('Trabajador no encontrado');
    }

    Object.keys(datosActualizados).forEach(key => {
      if (datosActualizados[key] !== undefined) {
        trabajador[key] = datosActualizados[key];
      }
    });

    trabajador.actualizadoEn = new Date().toISOString();
    this.trabajadores.set(codigoInterno, trabajador);
    return trabajador;
  }

  crearSolicitud(datosSolicitud) {
    const solicitud = new SolicitudVacaciones(datosSolicitud);
    const errores = solicitud.validar();

    if (errores.length > 0) {
      throw new Error(`Datos inválidos: ${errores.join(', ')}`);
    }

    const trabajador = this.trabajadores.get(solicitud.codigoTrabajador);
    if (!trabajador) {
      throw new Error('Trabajador no encontrado');
    }

    const diasSolicitados = solicitud.cantidadDias || solicitud.calcularDuracion();
    if (!trabajador.puedeSolicitarVacaciones(diasSolicitados)) {
      throw new Error('No tiene suficientes días de vacaciones disponibles');
    }

    this.solicitudes.set(solicitud.codigoSolicitud, solicitud);
    return solicitud;
  }

  obtenerSolicitud(codigoSolicitud) {
    return this.solicitudes.get(codigoSolicitud);
  }

  obtenerTodasSolicitudes() {
    return Array.from(this.solicitudes.values());
  }

  obtenerSolicitudesPorTrabajador(codigoTrabajador) {
    return Array.from(this.solicitudes.values())
      .filter(s => s.codigoTrabajador === codigoTrabajador);
  }

  obtenerSolicitudesPendientes() {
    return Array.from(this.solicitudes.values())
      .filter(s => s.estado === EstadoSolicitud.PENDIENTE);
  }

  aprobarSolicitud(codigoSolicitud, codigoAdministrador, comentarios = '') {
    const solicitud = this.solicitudes.get(codigoSolicitud);
    if (!solicitud) {
      throw new Error('Solicitud no encontrada');
    }

    const administrador = this.administradores.get(codigoAdministrador);
    if (!administrador) {
      throw new Error('Administrador no encontrado');
    }

    if (!administrador.puedeAprobarSolicitudes()) {
      throw new Error('El administrador no tiene permisos para aprobar solicitudes');
    }

    solicitud.aprobar(codigoAdministrador, comentarios);

    const trabajador = this.trabajadores.get(solicitud.codigoTrabajador);
    if (trabajador) {
      const diasUsados = solicitud.cantidadDias || solicitud.calcularDuracion();
      trabajador.usarVacaciones(diasUsados);
    }

    this.solicitudes.set(codigoSolicitud, solicitud);
    return solicitud;
  }

  rechazarSolicitud(codigoSolicitud, codigoAdministrador, motivo) {
    const solicitud = this.solicitudes.get(codigoSolicitud);
    if (!solicitud) {
      throw new Error('Solicitud no encontrado');
    }

    const administrador = this.administradores.get(codigoAdministrador);
    if (!administrador) {
      throw new Error('Administrador no encontrado');
    }

    if (!administrador.puedeAprobarSolicitudes()) {
      throw new Error('El administrador no tiene permisos para rechazar solicitudes');
    }

    solicitud.rechazar(codigoAdministrador, motivo);
    this.solicitudes.set(codigoSolicitud, solicitud);
    return solicitud;
  }

  crearAdministrador(datosAdministrador) {
    const administrador = new Administrador(datosAdministrador);
    const errores = administrador.validar();

    if (errores.length > 0) {
      throw new Error(`Datos inválidos: ${errores.join(', ')}`);
    }

    this.administradores.set(administrador.codigoAdmin, administrador);
    return administrador;
  }

  obtenerAdministrador(codigoAdmin) {
    return this.administradores.get(codigoAdmin);
  }

  obtenerTodosAdministradores() {
    return Array.from(this.administradores.values());
  }

  obtenerEstadisticasPorTrabajador(codigoTrabajador) {
    const trabajador = this.trabajadores.get(codigoTrabajador);
    if (!trabajador) {
      throw new Error('Trabajador no encontrado');
    }

    const solicitudes = this.obtenerSolicitudesPorTrabajador(codigoTrabajador);
    const aprobadas = solicitudes.filter(s => s.estado === EstadoSolicitud.APROBADA);
    const rechazadas = solicitudes.filter(s => s.estado === EstadoSolicitud.RECHAZADA);
    const pendientes = solicitudes.filter(s => s.estado === EstadoSolicitud.PENDIENTE);

    const diasUsados = aprobadas.reduce((total, s) => {
      return total + (s.cantidadDias || s.calcularDuracion());
    }, 0);

    return {
      trabajador: trabajador.toJSON(),
      estadisticas: {
        totalSolicitudes: solicitudes.length,
        aprobadas: aprobadas.length,
        rechazadas: rechazadas.length,
        pendientes: pendientes.length,
        diasUsados,
        diasDisponibles: trabajador.diasVacacionesDisponibles
      },
      solicitudesRecientes: solicitudes.slice(-5) 
    };
  }
}

module.exports = new VacationService();