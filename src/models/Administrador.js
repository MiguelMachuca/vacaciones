const { v4: uuidv4 } = require('uuid');

class Administrador {
  constructor(data) {
    this.codigoAdmin = data.codigoAdmin || uuidv4();
    this.nombreAdmin = data.nombreAdmin;
    this.email = data.email;
    this.rol = data.rol || 'ADMIN';
    this.activo = data.activo !== false; 
    this.creadoEn = data.creadoEn || new Date().toISOString();
    this.actualizadoEn = new Date().toISOString();
  }

  validar() {
    const errores = [];

    if (!this.nombreAdmin || this.nombreAdmin.length < 2) {
      errores.push('El nombre del administrador es requerido y debe tener al menos 2 caracteres');
    }

    if (!this.email || !this.email.includes('@')) {
      errores.push('El email del administrador es requerido y debe ser válido');
    }

    if (!this.rol) {
      errores.push('El rol del administrador es requerido');
    }

    return errores;
  }

  puedeAprobarSolicitudes() {
    const rolesPermitidos = ['ADMIN', 'SUPERVISOR', 'GERENTE'];
    return this.activo && rolesPermitidos.includes(this.rol.toUpperCase());
  }

  toJSON() {
    return {
      codigoAdmin: this.codigoAdmin,
      nombreAdmin: this.nombreAdmin,
      email: this.email,
      rol: this.rol,
      activo: this.activo,
      creadoEn: this.creadoEn,
      actualizadoEn: this.actualizadoEn
    };
  }
}

module.exports = Administrador;