const evaluacionAdapter = require('../adapters/evaluacion.adapter');
const ayudantiaAdapter = require('../adapters/ayudantia.adapter');
const solicitudAdapter = require('../adapters/solicitud.adapter');

const {
  CrearEvaluacionResolveDTO,
  ObtenerContextoEvaluacionResolveDTO
} = require('../dtos/evaluacion/evaluacion.resolve.dto');

const {
  ESTADO_AYUDANTIA
} = require('../helpers/enums/estado-ayudantia.enum');

function crearErrorDominio(mensaje, statusCode) {
  const error = new Error(mensaje);
  error.statusCode = statusCode;
  return error;
}

class EvaluacionService {
  async crearEvaluacion(inputDTO, idUsuario) {
    // 1. Validar identificador de ayudantía
    if (
      !Number.isInteger(inputDTO.idAyudantia) ||
      inputDTO.idAyudantia <= 0
    ) {
      throw crearErrorDominio(
        'El ID de la ayudantía no es válido.',
        400
      );
    }

    // 2. Validar valoración
    if (
      !Number.isInteger(inputDTO.valoracion) ||
      inputDTO.valoracion < 1 ||
      inputDTO.valoracion > 5
    ) {
      throw crearErrorDominio(
        'La valoración debe ser un número entero entre 1 y 5.',
        400
      );
    }

    // 3. Obtener la ayudantía
    const ayudantia =
      await ayudantiaAdapter.obtenerAyudantiaPorId(
        inputDTO.idAyudantia
      );

    if (!ayudantia) {
      throw crearErrorDominio(
        'La ayudantía indicada no existe.',
        404
      );
    }

    // 4. Solo se pueden evaluar ayudantías finalizadas
    if (
      ayudantia.estado !== ESTADO_AYUDANTIA.FINALIZADA
    ) {
      throw crearErrorDominio(
        'La ayudantía debe estar finalizada antes de ser evaluada.',
        409
      );
    }

    // 5. Recuperar solicitud, consulta y estudiante asociados
    const solicitud =
      await solicitudAdapter.obtenerContextoEvaluacion(
        ayudantia.id_solicitud
      );

    if (!solicitud) {
      throw crearErrorDominio(
        'No se encontró la solicitud asociada a la ayudantía.',
        404
      );
    }

    // 6. Verificar que quien evalúa sea el estudiante
    // que originó la consulta
    const idEstudiante =
      Number(solicitud.consulta?.id_usuario);

    if (
      !Number.isInteger(idEstudiante) ||
      idEstudiante !== Number(idUsuario)
    ) {
      throw crearErrorDominio(
        'No tienes permisos para evaluar esta ayudantía.',
        403
      );
    }

    // 7. Verificar que todavía no exista una evaluación
    const evaluacionExistente =
      await evaluacionAdapter.obtenerPorAyudantia(
        inputDTO.idAyudantia
      );

    if (evaluacionExistente) {
      throw crearErrorDominio(
        'Esta ayudantía ya fue evaluada.',
        409
      );
    }

    // 8. Registrar evaluación
    try {
      const evaluacion =
        await evaluacionAdapter.crearEvaluacion(
          inputDTO
        );

      return new CrearEvaluacionResolveDTO({
        evaluacion,
        mensaje: 'Evaluación registrada con éxito'
      });
    } catch (error) {
      /*
       * Protección adicional ante solicitudes simultáneas.
       * La BD ya posee UNIQUE(id_ayudantia).
       */
      if (error?.code === '23505') {
        throw crearErrorDominio(
          'Esta ayudantía ya fue evaluada.',
          409
        );
      }

      /*
       * La BD también protege el rango 1–5 mediante CHECK.
       */
      if (error?.code === '23514') {
        throw crearErrorDominio(
          'La valoración debe estar entre 1 y 5.',
          400
        );
      }

      throw error;
    }
  }

  async obtenerContextoEvaluacion(idAyudantia, idUsuario) {
    const idAyudantiaNumero = Number(idAyudantia);

    // 1. Validar identificador
    if (
      !Number.isInteger(idAyudantiaNumero) ||
      idAyudantiaNumero <= 0
    ) {
      throw crearErrorDominio(
        'El ID de la ayudantía no es válido.',
        400
      );
    }

    // 2. Obtener ayudantía y actividades
    const ayudantia =
      await ayudantiaAdapter.obtenerAyudantiaPorId(
        idAyudantiaNumero
      );

    if (!ayudantia) {
      throw crearErrorDominio(
        'La ayudantía indicada no existe.',
        404
      );
    }

    // 3. Obtener solicitud, consulta y ayudante
    const solicitud =
      await solicitudAdapter.obtenerContextoEvaluacion(
        ayudantia.id_solicitud
      );

    if (!solicitud) {
      throw crearErrorDominio(
        'No se encontró la solicitud asociada a la ayudantía.',
        404
      );
    }

    // 4. Validar que la ayudantía pertenezca
    // al estudiante autenticado
    const idEstudiante =
      Number(solicitud.consulta?.id_usuario);

    if (
      !Number.isInteger(idEstudiante) ||
      idEstudiante !== Number(idUsuario)
    ) {
      throw crearErrorDominio(
        'No tienes permisos para acceder a esta evaluación.',
        403
      );
    }

    // 5. Buscar evaluación existente
    const evaluacion =
      await evaluacionAdapter.obtenerPorAyudantia(
        idAyudantiaNumero
      );

    // 6. Solo puede evaluarse si está finalizada
    // y todavía no existe evaluación
    const puedeEvaluar =
      ayudantia.estado === ESTADO_AYUDANTIA.FINALIZADA &&
      !evaluacion;

    // 7. Construir contexto completo
    return new ObtenerContextoEvaluacionResolveDTO({
      ayudantia,
      solicitud,
      evaluacion,
      puedeEvaluar
    });
  }
}

module.exports = new EvaluacionService();