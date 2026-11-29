class CategoriaSolicitudResolveDTO {
  constructor(filaSupabase) {
    this.id_categoria = filaSupabase.id_categoria;
    this.nombre = filaSupabase.nombre;
    this.descripcion = filaSupabase.descripcion;
    this.es_activo = filaSupabase.es_activo;
  }
}

class ModificarCategoriaSolicitudResolveDTO extends CategoriaSolicitudResolveDTO {}

class CambiarEstadoCategoriaSolicitudResolveDTO extends CategoriaSolicitudResolveDTO {}

module.exports = {
  CategoriaSolicitudResolveDTO,
  ModificarCategoriaSolicitudResolveDTO,
  CambiarEstadoCategoriaSolicitudResolveDTO,
};