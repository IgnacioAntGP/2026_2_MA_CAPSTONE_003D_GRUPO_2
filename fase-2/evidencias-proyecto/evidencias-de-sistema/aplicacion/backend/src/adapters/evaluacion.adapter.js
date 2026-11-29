
const supabase = require('../config/supabase');

const {
  ObtenerEvaluacionResolveDTO
} = require('../dtos/evaluacion/evaluacion.resolve.dto');

class EvaluacionAdapter {

  async crearEvaluacion(inputDTO) {
    const payloadInsert = {
      id_ayudantia: inputDTO.idAyudantia,
      valoracion: inputDTO.valoracion,
      comentario: inputDTO.comentario
    };

    const { data, error } = await supabase
      .from('evaluacion')
      .insert(payloadInsert)
      .select(`
        id_evaluacion,
        id_ayudantia,
        valoracion,
        comentario,
        fecha_evaluacion
      `)
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async obtenerPorAyudantia(idAyudantia) {
    const { data, error } = await supabase
      .from('evaluacion')
      .select(`
        id_evaluacion,
        id_ayudantia,
        valoracion,
        comentario,
        fecha_evaluacion
      `)
      .eq('id_ayudantia', idAyudantia)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async obtenerPorAyudantias(idsAyudantias = []) {
    if (
      !Array.isArray(idsAyudantias) ||
      idsAyudantias.length === 0
    ) {
      return [];
    }

    const { data, error } =
      await supabase
        .from('evaluacion')
        .select(`
          id_evaluacion,
          id_ayudantia,
          valoracion,
          comentario,
          fecha_evaluacion
        `)
        .in(
          'id_ayudantia',
          idsAyudantias
        );

    if (error) {
      throw error;
    }

    return (data || []).map(
      (item) =>
        new ObtenerEvaluacionResolveDTO(item)
    );
  }
}

module.exports = new EvaluacionAdapter();