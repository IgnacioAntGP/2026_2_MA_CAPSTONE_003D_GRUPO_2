class ObtenerEvaluacionResolveDTO {
  constructor(rawBody = {}) {
    this.idEvaluacion =
      rawBody.id_evaluacion != null
        ? Number(rawBody.id_evaluacion)
        : null;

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
        ? String(rawBody.comentario)
        : null;

    this.fechaEvaluacion =
      rawBody.fecha_evaluacion
        ? new Date(rawBody.fecha_evaluacion).toISOString()
        : null;
  }
}

class CrearEvaluacionResolveDTO {
  constructor(rawBody = {}) {
    this.evaluacion = new ObtenerEvaluacionResolveDTO(
      rawBody.evaluacion || {}
    );

    this.mensaje =
      rawBody.mensaje
        ? String(rawBody.mensaje)
        : 'Evaluación registrada con éxito';
  }
}

class ObtenerContextoEvaluacionResolveDTO {
  constructor(rawBody = {}) {
    const ayudantia = rawBody.ayudantia || {};
    const solicitud = rawBody.solicitud || {};
    const consulta = solicitud.consulta || {};
    const ayudante = solicitud.ayudante || {};

    this.ayudantia = {
      idAyudantia:
        ayudantia.id_ayudantia != null
          ? Number(ayudantia.id_ayudantia)
          : null,

      idSolicitud:
        ayudantia.id_solicitud != null
          ? Number(ayudantia.id_solicitud)
          : null,

      estado:
        ayudantia.estado != null
          ? String(ayudantia.estado)
          : null,

      fechaInicio:
        ayudantia.fecha_inicio
          ? new Date(ayudantia.fecha_inicio).toISOString()
          : null,

      fechaFin:
        ayudantia.fecha_fin
          ? new Date(ayudantia.fecha_fin).toISOString()
          : null
    };

    this.consulta = {
      idConsulta:
        consulta.id_consulta != null
          ? Number(consulta.id_consulta)
          : null,

      titulo:
        consulta.titulo != null
          ? String(consulta.titulo)
          : null,

      descripcion:
        consulta.descripcion != null
          ? String(consulta.descripcion)
          : null,

      asignatura:
        consulta.asignatura?.nombre != null
          ? String(consulta.asignatura.nombre)
          : null
    };

    this.ayudante = {
      idAyudante:
        ayudante.id_ayudante != null
          ? Number(ayudante.id_ayudante)
          : null,

      idUsuario:
        ayudante.id_usuario != null
          ? Number(ayudante.id_usuario)
          : null,

      nombre: [
        ayudante.usuario?.nombre,
        ayudante.usuario?.apellido
      ]
        .filter(Boolean)
        .join(' ')
        .trim() || null
    };

    this.actividades = Array.isArray(ayudantia.actividades)
      ? ayudantia.actividades.map((actividad) => ({
          idActividad:
            actividad.id_actividad != null
              ? Number(actividad.id_actividad)
              : null,

          nombre:
            actividad.nombre_actividad != null
              ? String(actividad.nombre_actividad)
              : null,

          descripcion:
            actividad.descripcion != null
              ? String(actividad.descripcion)
              : null,

          categoria:
            actividad.categoria_actividad?.nombre != null
              ? String(actividad.categoria_actividad.nombre)
              : null,

          estado:
            actividad.estado_actividad?.nombre != null
              ? String(actividad.estado_actividad.nombre)
              : null,

          fechaCompletado:
            actividad.fecha_completado
              ? new Date(actividad.fecha_completado).toISOString()
              : null
        }))
      : [];

    this.evaluacion = rawBody.evaluacion
      ? new ObtenerEvaluacionResolveDTO(rawBody.evaluacion)
      : null;

    this.puedeEvaluar = rawBody.puedeEvaluar === true;
  }
}

module.exports = {
  ObtenerEvaluacionResolveDTO,
  CrearEvaluacionResolveDTO,
  ObtenerContextoEvaluacionResolveDTO
};