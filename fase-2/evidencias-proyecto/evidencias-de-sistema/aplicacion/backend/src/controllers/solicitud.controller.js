const solicitudAdapter = require('../adapters/solicitud.adapter');
const notificacionAdapter = require('../adapters/notificacion.adapter');
const consultaAdapter = require('../adapters/consulta.adapter');
const { obtenerCategoriaActivaPorId } = require('../adapters/categoria.adapter');
const { TIPO_NOTIFICACION } = require('../helpers/enums/tipo-notificacion.enum');

class SolicitudController {
  async crear(req, res) {
    const { id_consulta, id_categoria, modalidad, motivo } = req.body;

    if (!id_consulta || !id_categoria || !modalidad || !motivo) {
      return res.status(400).json({
        error: 'Consulta, categoría, modalidad y motivo son obligatorios.'
      });
    }

    try {
      const consulta = await consultaAdapter.obtenerPorId(id_consulta);

      if (Number(consulta.id_usuario) !== Number(req.user.id_usuario)) {
        return res.status(403).json({
          error: 'Solo quien publicó la consulta puede solicitar una ayudantía.'
        });
      }

      const categoria = await obtenerCategoriaActivaPorId(id_categoria);

      if (!categoria) {
        return res.status(400).json({
          error: 'La categoría seleccionada no existe o no está activa.'
        });
      }

      const data = await solicitudAdapter.crearSolicitud({
        id_consulta,
        id_categoria,
        modalidad,
        motivo
      });

      return res.status(201).json(data);
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({
          error: 'Esta consulta ya tiene una solicitud de ayudantía.'
        });
      }

      return res.status(err.statusCode || 500).json({
        error: err.message
      });
    }
  }

  async listarPorEstudiante(req, res) {
    const { id_usuario } = req.params;

    if (Number(id_usuario) !== Number(req.user.id_usuario)) {
      return res.status(403).json({
        error: 'Solo puedes consultar tus propias solicitudes de ayudantía.'
      });
    }

    try {
      const data = await solicitudAdapter.obtenerPorEstudiante(req.user.id_usuario);
      return res.status(200).json(data);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  async listarDisponibles(req, res) {
    const { id_categoria } = req.query;

    try {
      const perfil = await solicitudAdapter.obtenerAyudantePorUsuario(
        req.user.id_usuario
      );

      if (!perfil) {
        return res.status(403).json({
          error: 'Solo los ayudantes pueden ver las solicitudes disponibles.'
        });
      }

      // Si se selecciona una categoría específica, se valida que exista y esté activa.
      if (
        id_categoria &&
        id_categoria !== 'todas' &&
        id_categoria !== 'null' &&
        id_categoria !== 'undefined'
      ) {
        const categoria = await obtenerCategoriaActivaPorId(id_categoria);

        if (!categoria) {
          return res.status(400).json({
            error: 'La categoría seleccionada no existe o no está activa.'
          });
        }
      }

      const data = await solicitudAdapter.obtenerDisponibles(
        id_categoria,
        perfil.id_ayudante
      );
      return res.status(200).json(data);
    } catch (err) {
      console.error('Error en listarDisponibles:', err);
      return res.status(500).json({ error: err.message });
    }
  }

  async tomar(req, res) {
    const { id_solicitud } = req.params;

    try {
      const perfil = await solicitudAdapter.obtenerAyudantePorUsuario(
        req.user.id_usuario
      );

      if (!perfil) {
        return res.status(403).json({
          error: 'Solo los ayudantes pueden tomar solicitudes.'
        });
      }

      const data = await solicitudAdapter.tomarSolicitud(
        id_solicitud,
        perfil.id_ayudante
      );

      if (data?.noAutorizado) {
        return res.status(403).json({
          error: 'No tienes la especialidad requerida para esta solicitud.'
        });
      }

      if (!data) {
        return res.status(409).json({
          error:
            'La solicitud ya fue tomada o ya no se encuentra disponible.'
        });
      }

      // Generar notificación para el estudiante
      try {
        const idUsuarioDestino =
          data.consulta?.id_usuario;

        const idUsuarioOrigen =
          data.ayudante?.id_usuario;

        const nombreAyudante = [
          data.ayudante?.usuario?.nombre,
          data.ayudante?.usuario?.apellido
        ]
          .filter(Boolean)
          .join(' ')
          .trim();

        if (
          !idUsuarioDestino ||
          !idUsuarioOrigen
        ) {
          throw new Error(
            'No fue posible identificar los usuarios asociados a la notificación.'
          );
        }

        await notificacionAdapter.crearNotificacion({
          id_usuario_destino:
            idUsuarioDestino,

          id_usuario_origen:
            idUsuarioOrigen,

          id_solicitud:
            data.id_solicitud,

          tipo:
            TIPO_NOTIFICACION.AYUDANTE_TOMO_SOLICITUD,

          titulo:
            'Un ayudante tomó tu solicitud',

          mensaje:
            nombreAyudante
              ? `${nombreAyudante} tomó tu solicitud de ayudantía. Revisa su perfil para aceptar o rechazar.`
              : 'Un ayudante tomó tu solicitud de ayudantía. Revisa su perfil para aceptar o rechazar.'
        });

      } catch (errorNotificacion) {
        console.error(
          'La solicitud fue tomada, pero no fue posible generar la notificación:',
          errorNotificacion
        );
      }

      return res.status(200).json({
        mensaje: 'Solicitud tomada correctamente.',
        solicitud: data
      });

    } catch (err) {
      return res.status(500).json({
        error: err.message
      });
    }
  }

  async aceptar(req, res) {
    const { id_solicitud } = req.params;

    try {
      const idEstudiante = await solicitudAdapter.obtenerIdEstudiantePorSolicitud(
        id_solicitud
      );

      if (!idEstudiante) {
        return res.status(404).json({
          error: 'No se encontró la solicitud de ayudantía.'
        });
      }

      if (Number(idEstudiante) !== Number(req.user.id_usuario)) {
        return res.status(403).json({
          error: 'Solo el estudiante dueño de la consulta puede aceptar al ayudante.'
        });
      }

      const resultado = await solicitudAdapter.aceptarAyudante(id_solicitud);

      if (resultado.noDisponible) {
        return res.status(409).json({
          error: 'La solicitud no está disponible para ser aceptada.'
        });
      }

      try {
        const idUsuarioAyudante = resultado.solicitud.ayudante?.id_usuario;

        if (!idUsuarioAyudante) {
          throw new Error('No fue posible identificar al ayudante aceptado.');
        }

        await notificacionAdapter.crearNotificacion({
          id_usuario_destino: idUsuarioAyudante,
          id_usuario_origen: req.user.id_usuario,
          id_solicitud: resultado.solicitud.id_solicitud,
          tipo: TIPO_NOTIFICACION.ESTUDIANTE_ACEPTO_AYUDANTE,
          titulo: '¡El estudiante te aceptó como ayudante!',
          mensaje: 'El estudiante aceptó tu solicitud de ayudantía. Ya puedes revisar la ayudantía generada.'
        });
      } catch (errorNotificacion) {
        console.error(
          'La ayudantía fue creada, pero no fue posible notificar al ayudante:',
          errorNotificacion
        );
      }

      return res.status(200).json({
        mensaje: 'AYUDANTE aceptado y ayudantía iniciada correctamente.',
        solicitud: resultado.solicitud,
        ayudantia: resultado.ayudantia
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  async rechazar(req, res) {
    const { id_solicitud } = req.params;

    try {
      const idEstudiante = await solicitudAdapter.obtenerIdEstudiantePorSolicitud(
        id_solicitud
      );

      if (!idEstudiante) {
        return res.status(404).json({
          error: 'No se encontró la solicitud de ayudantía.'
        });
      }

      if (Number(idEstudiante) !== Number(req.user.id_usuario)) {
        return res.status(403).json({
          error: 'Solo el estudiante dueño de la consulta puede rechazar al ayudante.'
        });
      }

      const data = await solicitudAdapter.rechazarAyudante(id_solicitud);

      if (!data) {
        return res.status(409).json({
          error: 'La solicitud no se encuentra esperando confirmación de un ayudante.'
        });
      }

      return res.status(200).json({
        mensaje: 'AYUDANTE rechazado. La solicitud volvió a estar disponible.',
        solicitud: data
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  async resolver(req, res) {
    const { id_solicitud } = req.params;

    try {
      const resultado = await solicitudAdapter.resolverAyudantia(
        id_solicitud,
        req.user.id_usuario,
        (req.user.roles || []).some((rol) => String(rol).toUpperCase() === 'ADMINISTRADOR')
      );

      if (resultado.noAutorizado) {
        return res.status(403).json({
          error: 'Solo el ayudante asignado puede finalizar esta ayudantía.'
        });
      }

      if (resultado.noAceptada) {
        return res.status(409).json({
          error: 'La solicitud no se encuentra en estado ACEPTADA.'
        });
      }

      if (resultado.noActiva) {
        return res.status(409).json({
          error: 'No existe una ayudantía aceptada o en curso asociada a esta solicitud.'
        });
      }

      if (resultado.actividadesPendientes) {
        return res.status(409).json({
          error: 'Todas las actividades deben estar completadas o canceladas antes de finalizar la ayudantía.'
        });
      }
      // Generar notificación para que el estudiante pueda evaluar
      try {
        const contexto =
          await solicitudAdapter.obtenerContextoEvaluacion(
            resultado.solicitud.id_solicitud
          );

        const idUsuarioDestino =
          contexto?.consulta?.id_usuario;

        const idUsuarioOrigen =
          contexto?.ayudante?.id_usuario ??
          req.user.id_usuario ??
          null;

        if (!idUsuarioDestino) {
          throw new Error(
            'No fue posible identificar al estudiante asociado a la ayudantía.'
          );
        }

        await notificacionAdapter.crearNotificacion({
          id_usuario_destino:
            idUsuarioDestino,

          id_usuario_origen:
            idUsuarioOrigen,

          id_solicitud:
            resultado.solicitud.id_solicitud,

          tipo:
            'AYUDANTIA_FINALIZADA',

          titulo:
            'Ayudantía finalizada',

          mensaje:
            'Tu ayudantía ha finalizado. Cuéntanos cómo fue tu experiencia.'
        });

      } catch (errorNotificacion) {
        console.error(
          'La ayudantía fue finalizada, pero no fue posible generar la notificación de evaluación:',
          errorNotificacion
        );
      }

      return res.status(200).json({
        mensaje: 'Ayudantía finalizada correctamente.',
        solicitud: resultado.solicitud,
        ayudantia: resultado.ayudantia
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  async escalar(req, res) {
    const { id_solicitud } = req.params;

    try {
      const resultado = await solicitudAdapter.escalarAyudantia(
        id_solicitud,
        req.user.id_usuario,
        (req.user.roles || []).some((rol) => String(rol).toUpperCase() === 'ADMINISTRADOR')
      );

      if (resultado.noAutorizado) {
        return res.status(403).json({
          error: 'Solo el ayudante asignado puede escalar esta ayudantía.'
        });
      }

      if (resultado.noAceptada) {
        return res.status(409).json({
          error: 'La solicitud no se encuentra en estado ACEPTADA.'
        });
      }

      if (resultado.noActiva) {
        return res.status(409).json({
          error: 'No existe una ayudantía aceptada o en curso asociada a esta solicitud.'
        });
      }

      return res.status(200).json({
        mensaje: 'Ayudantía escalada correctamente.',
        solicitud: resultado.solicitud,
        ayudantia: resultado.ayudantia
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  async listarPorAyudante(req, res) {
    const { id_usuario } = req.params;

    try {
      const data = await solicitudAdapter.obtenerPorAyudante(id_usuario);
      return res.status(200).json(data);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
}

module.exports = new SolicitudController();