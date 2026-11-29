class CrearCategoriaSolicitudAskDTO {
  constructor(body) {
    this.nombre = body.nombre ? String(body.nombre).trim() : '';
    this.descripcion = body.descripcion ? String(body.descripcion).trim() : null;
    this.es_activo = true;
    this.es_especialidad =
      body.es_especialidad === undefined ? false : body.es_especialidad;
  }
}

class ModificarCategoriaSolicitudAskDTO {
  constructor(body) {
    this.nombre = body.nombre !== undefined ? String(body.nombre ?? '').trim() : undefined;
    this.descripcion =
      body.descripcion !== undefined ? String(body.descripcion ?? '').trim() : undefined;
    this.es_especialidad = body.es_especialidad;
  }
}

class CambiarEstadoCategoriaSolicitudAskDTO {
  constructor(body) {
    this.es_activo = body.es_activo;
  }
}

module.exports = {
  CrearCategoriaSolicitudAskDTO,
  ModificarCategoriaSolicitudAskDTO,
  CambiarEstadoCategoriaSolicitudAskDTO,
};