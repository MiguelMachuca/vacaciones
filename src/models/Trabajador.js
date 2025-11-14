const { v4: uuidv4 } = require('uuid');
const { differenceInYears, parseISO, isValid } = require('date-fns');

class Trabajador {
  constructor(data) {
    this.codigoInterno = data.codigoInterno || uuidv4();
    this.cedulaIdentidad = data.cedulaIdentidad;
    this.nombreCompleto = data.nombreCompleto;
    this.fechaIngreso = data.fechaIngreso;
    this.areaTrabajo = data.areaTrabajo;
    this.cargo = data.cargo;
    this.diasVacacionesDisponibles = data.diasVacacionesDisponibles || this.calcularDiasVacaciones(data.fechaIngreso);
    this.creadoEn = data.creadoEn || new Date().toISOString();
    this.actualizadoEn = new Date().toISOString();
  }

  calcularDiasVacaciones(fechaIngreso) {
    if (!fechaIngreso) return 0;

    const fecha = typeof fechaIngreso === 'string' ? parseISO(fechaIngreso) : fechaIngreso;
    if (!isValid(fecha)) return 0;

    const antiguedad = differenceInYears(new Date(), fecha);
    
    // Política de vacaciones por antigüedad
    if (antiguedad < 1) return 15; // Menos de 1 año: 15 días
    if (antiguedad < 3) return 18; // 1-2 años: 18 días
    if (antiguedad < 5) return 21; // 3-4 años: 21 días
    if (antiguedad < 10) return 24; // 5-9 años: 24 días
    return 30; // más de 10 años: 30 días
  }

  validar() {
    const errores = [];

    if (!this.cedulaIdentidad || this.cedulaIdentidad.length < 6) {
      errores.push('La cédula de identidad es requerida y debe tener al menos 6 caracteres');
    }

    if (!this.nombreCompleto || this.nombreCompleto.length < 2) {
      errores.push('El nombre completo es requerido y debe tener al menos 2 caracteres');
    }

    if (!this.fechaIngreso || !isValid(parseISO(this.fechaIngreso))) {
      errores.push('La fecha de ingreso es requerida y debe ser válida');
    }

    if (!this.areaTrabajo) {
      errores.push('El área de trabajo es requerida');
    }

    if (!this.cargo) {
      errores.push('El cargo es requerido');
    }

    return errores;
  }

  puedeSolicitarVacaciones(diasSolicitados) {
    return this.diasVacacionesDisponibles >= diasSolicitados && diasSolicitados > 0;
  }

  usarVacaciones(dias) {
    this.diasVacacionesDisponibles -= dias;
    this.actualizadoEn = new Date().toISOString();
  }

  devolverVacaciones(dias) {
    this.diasVacacionesDisponibles += dias;
    this.actualizadoEn = new Date().toISOString();
  }

  toJSON() {
    return {
      codigoInterno: this.codigoInterno,
      cedulaIdentidad: this.cedulaIdentidad,
      nombreCompleto: this.nombreCompleto,
      fechaIngreso: this.fechaIngreso,
      areaTrabajo: this.areaTrabajo,
      cargo: this.cargo,
      diasVacacionesDisponibles: this.diasVacacionesDisponibles,
      creadoEn: this.creadoEn,
      actualizadoEn: this.actualizadoEn
    };
  }
}

module.exports = Trabajador;