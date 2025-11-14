const { v4: uuidv4 } = require('uuid');
const { parseISO, isValid, isAfter, isBefore, isEqual } = require('date-fns');

const TipoSolicitud = {
  POR_DIA: 'POR_DIA',
  POR_HORA: 'POR_HORA',
  PARCIAL: 'PARCIAL'
};

const EstadoSolicitud = {
  PENDIENTE: 'PENDIENTE',
  APROBADA: 'APROBADA',
  RECHAZADA: 'RECHAZADA'
};

class SolicitudVacaciones {
  constructor(data) {
    this.codigoSolicitud = data.codigoSolicitud || uuidv4();
    this.codigoTrabajador = data.codigoTrabajador;
    this.codigoAdministrador = data.codigoAdministrador;
    this.fechaSolicitud = data.fechaSolicitud || new Date().toISOString();
    this.fechaInicio = data.fechaInicio;
    this.fechaFin = data.fechaFin;
    this.cantidadDias = data.cantidadDias || 0;
    this.cantidadHoras = data.cantidadHoras || 0;
    this.tipoSolicitud = data.tipoSolicitud || TipoSolicitud.POR_DIA;
    this.motivo = data.motivo || '';
    this.estado = data.estado || EstadoSolicitud.PENDIENTE;
    this.comentariosAdmin = data.comentariosAdmin || '';
    this.fechaResolucion = data.fechaResolucion;
    this.creadoEn = data.creadoEn || new Date().toISOString();
    this.actualizadoEn = new Date().toISOString();
  }

  calcularDuracion() {
    if (!this.fechaInicio || !this.fechaFin) return 0;

    const fechaInicio = parseISO(this.fechaInicio);
    const fechaFin = parseISO(this.fechaFin);

    if (!isValid(fechaInicio) || !isValid(fechaFin)) return 0;

    const diferenciaMs = fechaFin.getTime() - fechaInicio.getTime();
    const diferenciaDias = Math.ceil(diferenciaMs / (1000 * 60 * 60 * 24)) + 1; 

    return diferenciaDias;
  }

  validar() {
    const errores = [];

    if (!this.codigoTrabajador) {
      errores.push('El código del trabajador es requerido');
    }

    if (!this.fechaInicio) {
      errores.push('La fecha de inicio es requerida');
    } else {
      const fechaInicio = parseISO(this.fechaInicio);
      if (!isValid(fechaInicio)) {
        errores.push('La fecha de inicio debe ser válida');
      } else if (isBefore(fechaInicio, new Date())) {
        errores.push('La fecha de inicio no puede ser en el pasado');
      }
    }

    if (!this.fechaFin) {
      errores.push('La fecha de fin es requerida');
    } else {
      const fechaFin = parseISO(this.fechaFin);
      if (!isValid(fechaFin)) {
        errores.push('La fecha de fin debe ser válida');
      }
    }

    if (this.fechaInicio && this.fechaFin) {
      const fechaInicio = parseISO(this.fechaInicio);
      const fechaFin = parseISO(this.fechaFin);

      if (isAfter(fechaInicio, fechaFin)) {
        errores.push('La fecha de inicio no puede ser posterior a la fecha de fin');
      }

      if (isEqual(fechaInicio, fechaFin) && this.tipoSolicitud === TipoSolicitud.POR_DIA) {
        errores.push('Para solicitudes por día, la duración mínima es 1 día');
      }
    }

    if (!this.tipoSolicitud || !Object.values(TipoSolicitud).includes(this.tipoSolicitud)) {
      errores.push('El tipo de solicitud debe ser válido');
    }

    if (this.cantidadDias < 0) {
      errores.push('La cantidad de días no puede ser negativa');
    }

    if (this.cantidadHoras < 0) {
      errores.push('La cantidad de horas no puede ser negativa');
    }

    return errores;
  }

  aprobar(codigoAdministrador, comentarios = '') {
    if (this.estado !== EstadoSolicitud.PENDIENTE) {
      throw new Error('Solo se pueden aprobar solicitudes pendientes');
    }

    this.estado = EstadoSolicitud.APROBADA;
    this.codigoAdministrador = codigoAdministrador;
    this.comentariosAdmin = comentarios;
    this.fechaResolucion = new Date().toISOString();
    this.actualizadoEn = new Date().toISOString();
  }

  rechazar(codigoAdministrador, motivo) {
    if (this.estado !== EstadoSolicitud.PENDIENTE) {
      throw new Error('Solo se pueden rechazar solicitudes pendientes');
    }

    this.estado = EstadoSolicitud.RECHAZADA;
    this.codigoAdministrador = codigoAdministrador;
    this.comentariosAdmin = motivo || 'Solicitud rechazada';
    this.fechaResolucion = new Date().toISOString();
    this.actualizadoEn = new Date().toISOString();
  }

  puedeSerModificada() {
    return this.estado === EstadoSolicitud.PENDIENTE;
  }

  toJSON() {
    return {
      codigoSolicitud: this.codigoSolicitud,
      codigoTrabajador: this.codigoTrabajador,
      codigoAdministrador: this.codigoAdministrador,
      fechaSolicitud: this.fechaSolicitud,
      fechaInicio: this.fechaInicio,
      fechaFin: this.fechaFin,
      cantidadDias: this.cantidadDias,
      cantidadHoras: this.cantidadHoras,
      tipoSolicitud: this.tipoSolicitud,
      motivo: this.motivo,
      estado: this.estado,
      comentariosAdmin: this.comentariosAdmin,
      fechaResolucion: this.fechaResolucion,
      duracionCalculada: this.calcularDuracion(),
      creadoEn: this.creadoEn,
      actualizadoEn: this.actualizadoEn
    };
  }
}

module.exports = {
  SolicitudVacaciones,
  TipoSolicitud,
  EstadoSolicitud
};