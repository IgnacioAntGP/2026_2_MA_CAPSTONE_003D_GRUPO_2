const ayudanteAdapter = require('../adapters/ayudante.adapter');

const usuarioAdapter = require('../adapters/usuario.adapter');

const especialidadAdapter = require('../adapters/especialidad.adapter');

const solicitudAdapter = require('../adapters/solicitud.adapter');

const ayudantiaAdapter = require('../adapters/ayudantia.adapter');

const evaluacionAdapter = require('../adapters/evaluacion.adapter');

const { ObtenerPerfilPublicoAyudanteResolveDTO } = require('../dtos/ayudante/ayudante.resolve.dto');

class AyudanteService {
  async obtenerCorreosAdministradores() {
    return usuarioAdapter.obtenerCorreosAdministradoresAsync();
  }

  async obtenerPerfilPublico(id_usuario, { incluirEvaluaciones = false } = {}) {
    // 1. Obtener datos propios del ayudante
    const ayudante = await ayudanteAdapter.obtenerPorUsuario(id_usuario);

    if (!ayudante) {
      return null;
    }

    // 2. Obtener datos personales y académicos
    const usuario = await usuarioAdapter.obtenerPerfilPublico(id_usuario);

    if (!usuario) {
      return null;
    }

    // 3. Obtener especialidades
    const especialidades = await especialidadAdapter.obtenerEspecialidadesPorAyudante(
      ayudante.id_ayudante
    );

    // 4. Obtener solicitudes asociadas
    const solicitudes = await solicitudAdapter.obtenerPorIdAyudante(ayudante.id_ayudante);

    const idsSolicitudes = solicitudes.map((solicitud) => solicitud.id_solicitud);

    // 5. Obtener ayudantías activas y finalizadas
    const [
      ayudantiasFinalizadas,
      ayudantiasActivas
    ] = await Promise.all([
      ayudantiaAdapter.obtenerFinalizadasPorSolicitudes(idsSolicitudes),
      ayudantiaAdapter.obtenerActivasPorSolicitudes(idsSolicitudes)
    ]);

    // 6. Obtener evaluaciones asociadas
    const idsAyudantias = ayudantiasFinalizadas
      .map((ayudantia) => ayudantia.idAyudantia)
      .filter((idAyudantia) => idAyudantia !== null);

    const evaluaciones =
      await evaluacionAdapter.obtenerPorAyudantias(idsAyudantias);


    // 7. Calcular métricas
    const totalEvaluaciones = evaluaciones.length;

    const promedioValoracion =
      totalEvaluaciones > 0
        ? Number(
            (
              evaluaciones.reduce(
                (total, evaluacion) =>
                  total + evaluacion.valoracion,
                0
              ) / totalEvaluaciones
            ).toFixed(1)
          )
        : null;

    const estadisticas = {
      ayudantias_activas:
        ayudantiasActivas.length,

      ayudantias_finalizadas:
        ayudantiasFinalizadas.length,

      puntos_reputacion:
        Number(ayudante.puntos_reputacion ?? 0),

      total_evaluaciones:
        totalEvaluaciones,

      promedio_valoracion:
        promedioValoracion
    };

    // 8. Construcción del perfil público
    return new ObtenerPerfilPublicoAyudanteResolveDTO({
      ayudante,
      usuario,
      especialidades,
      estadisticas,
      evaluaciones: incluirEvaluaciones ? evaluaciones : []
    });
  }

  async obtenerTodos() {
    // 1. Obtener todos los perfiles base
    // registrados como ayudantes
    const ayudantes = await ayudanteAdapter.obtenerTodos();

    if (!ayudantes.length) {
      return [];
    }

    // 2. Reutilizar la construcción del
    // perfil público para cada ayudante
    const perfiles = await Promise.all(
      ayudantes.map((ayudante) =>
        this.obtenerPerfilPublico(ayudante.id_usuario, {
          incluirEvaluaciones: true
        })
      )
    );

    // 3. Excluir perfiles que ya no
    // correspondan a usuarios activos
    return perfiles.filter((perfil) => perfil !== null);
  }
}

module.exports = new AyudanteService();
