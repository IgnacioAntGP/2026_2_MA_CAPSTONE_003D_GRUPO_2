const evaluacionService = require('../services/evaluacion.service');

const {
  CrearEvaluacionAskDTO
} = require('../dtos/evaluacion/evaluacion.ask.dto');

class EvaluacionController {
  async crearEvaluacion(req, res) {
    try {
      const inputDTO = new CrearEvaluacionAskDTO(req.body);

      const resultado = await evaluacionService.crearEvaluacion(
        inputDTO,
        req.user.id_usuario
      );

      return res.status(201).json(resultado);
    } catch (error) {
      const statusCode = error.statusCode || 500;

      if (statusCode === 500) {
        console.error(
          'Error al crear evaluación:',
          error
        );
      }

      return res.status(statusCode).json({
        error:
          statusCode === 500
            ? 'Error interno del sistema.'
            : error.message
      });
    }
  }

  async obtenerContextoEvaluacion(req, res) {
    try {
      const resultado =
        await evaluacionService.obtenerContextoEvaluacion(
          req.params.id_ayudantia,
          req.user.id_usuario
        );

      return res.status(200).json(resultado);
    } catch (error) {
      const statusCode = error.statusCode || 500;

      if (statusCode === 500) {
        console.error(
          'Error al obtener contexto de evaluación:',
          error
        );
      }

      return res.status(statusCode).json({
        error:
          statusCode === 500
            ? 'Error interno del sistema.'
            : error.message
      });
    }
  }
}

module.exports = new EvaluacionController();