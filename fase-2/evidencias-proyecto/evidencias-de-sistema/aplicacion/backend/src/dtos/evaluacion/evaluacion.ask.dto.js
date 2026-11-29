class CrearEvaluacionAskDTO {
  constructor(rawBody = {}) {
    this.idAyudantia =
      rawBody.id_ayudantia != null
        ? Number(rawBody.id_ayudantia)
        : null;

    this.valoracion =
      rawBody.valoracion != null
        ? Number(rawBody.valoracion)
        : null;

    this.comentario =
      rawBody.comentario != null
        ? String(rawBody.comentario).trim()
        : null;

    if (this.comentario === '') {
      this.comentario = null;
    }
  }
}

module.exports = {
  CrearEvaluacionAskDTO
};