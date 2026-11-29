const categoriaAdapter = require('../adapters/categoria.adapter')
const {
  CrearCategoriaSolicitudAskDTO,
  ModificarCategoriaSolicitudAskDTO,
  CambiarEstadoCategoriaSolicitudAskDTO,
} = require('../dtos/categoria-solicitud/categoria-solicitud.ask.dto')

async function crearNuevaCategoria(req, res) {
  try {

    const categoriaAsk = new CrearCategoriaSolicitudAskDTO(req.body);

    if (!categoriaAsk.nombre) {
      return res.status(400).json({
        error: 'El nombre de la categoria es obligatorio.'
      })
    }

    if (typeof categoriaAsk.es_especialidad !== 'boolean') {
      return res.status(400).json({
        error: 'El valor de es_especialidad debe ser booleano.'
      });
    }

    const categoriaNueva = await categoriaAdapter.crearCategoria(categoriaAsk);

    return res.status(201).json({
      mensaje: 'Categoría creada correctamente.',
      categoria: categoriaNueva
    });

  } catch (error) {
    return res.status(500).json({
      error: 'No fue posible crear la categoría.',
      codigo: 'INTERNAL_SERVER_ERROR',
      detalle: error.message
    });
  }
}

async function obtenerCategorias(req, res) {
  try {
    const allCategorias = await categoriaAdapter.obtenerAllCategoriasAsync();
    
    if (!allCategorias || allCategorias.length === 0) {
      return res.status(404).json({ 
        mensaje: 'No se encontraron categorías registradas.' 
      });
    }

    return res.status(200).json(allCategorias);
    
  } catch (error) {
    console.error('Error al obtener todas las categorías:', error);

    return res.status(500).json({ 
      error: 'Error interno del sistema al obtener las categorías.', 
      codigo: 'INTERNAL_SERVER_ERROR',
      detalle: error.message
    });
  }
}

async function obtenerCategoriasActivas(req, res) {
  try {
    const categorias = await categoriaAdapter.obtenerCategoriasActivas();

    if (!categorias || categorias.length === 0) {
      return res.status(404).json({
        mensaje: 'No se encontraron categorías activas registradas.'
      });
    }

    return res.status(200).json(categorias);

  } catch (error) {
    console.error('Error al obtener categorías activas:', error);

    return res.status(500).json({
      error: 'Error interno del sistema al obtener las categorías activas.',
      codigo: 'INTERNAL_SERVER_ERROR',
      detalle: error.message
    });
  }
}

async function obtenerDetalleCategoria(req, res) {
  try {
    const { id_categoria } = req.params;

    if (!id_categoria || isNaN(id_categoria)) {
      return res.status(400).json({
        error: 'El ID de la categoría proporcionado es inválido o no existe.'
      });
    }

    const categoria = await categoriaAdapter.obtenerCategoriaActivaPorId(id_categoria);

    if (!categoria) {
      return res.status(404).json({
        error: 'La categoría solicitada no fue encontrada o se encuentra inactiva.'
      });
    }

    return res.status(200).json(categoria);

  } catch (error) {
    console.error('Error al obtener detalle de categoría por ID:', error);

    return res.status(500).json({
      error: 'Error interno del sistema al obtener categoría activa por ID.',
      codigo: 'INTERNAL_SERVER_ERROR',
      detalle: error.message
    });
  }
}

async function modificarCategoriaSolicitud(req, res) {
  const { id_categoria } = req.params;

  if (!/^\d+$/.test(id_categoria)) {
    return res.status(400).json({ error: 'El ID de la categoría es inválido.' });
  }

  const categoriaAsk = new ModificarCategoriaSolicitudAskDTO(req.body ?? {});
  const payload = {};

  if (categoriaAsk.nombre !== undefined) {
    if (!categoriaAsk.nombre) {
      return res.status(400).json({ error: 'El nombre de la categoría es obligatorio.' });
    }
    payload.nombre = categoriaAsk.nombre;
  }

  if (categoriaAsk.descripcion !== undefined) {
    if (!categoriaAsk.descripcion) {
      return res.status(400).json({ error: 'La descripción de la categoría es obligatoria.' });
    }
    payload.descripcion = categoriaAsk.descripcion;
  }

  if (categoriaAsk.es_especialidad !== undefined) {
    if (typeof categoriaAsk.es_especialidad !== 'boolean') {
      return res.status(400).json({ error: 'El valor de es_especialidad debe ser booleano.' });
    }
    payload.es_especialidad = categoriaAsk.es_especialidad;
  }

  if (Object.keys(payload).length === 0) {
    return res.status(400).json({
      error: 'Debe proporcionar nombre, descripción o es_especialidad para actualizar.'
    });
  }

  try {
    const categoria = await categoriaAdapter.modificarCategoriaSolicitud(id_categoria, payload);
    if (!categoria) {
      return res.status(404).json({ error: 'La categoría no fue encontrada.' });
    }
    return res.status(200).json(categoria);
  } catch (error) {
    console.error('Error al modificar categoría de solicitud:', error);
    return res.status(500).json({
      error: 'No fue posible modificar la categoría.',
      codigo: 'INTERNAL_SERVER_ERROR',
      detalle: error.message,
    });
  }
}

async function cambiarEstadoCategoriaSolicitud(req, res) {
  const { id_categoria } = req.params;

  if (!/^\d+$/.test(id_categoria)) {
    return res.status(400).json({ error: 'El ID de la categoría es inválido.' });
  }

  const categoriaAsk = new CambiarEstadoCategoriaSolicitudAskDTO(req.body ?? {});
  if (typeof categoriaAsk.es_activo !== 'boolean') {
    return res.status(400).json({ error: 'El estado de la categoría debe ser booleano.' });
  }

  try {
    const categoria = await categoriaAdapter.cambiarEstadoCategoriaSolicitud(
      id_categoria,
      categoriaAsk
    );
    if (!categoria) {
      return res.status(404).json({ error: 'La categoría no fue encontrada.' });
    }
    return res.status(200).json(categoria);
  } catch (error) {
    console.error('Error al cambiar estado de categoría de solicitud:', error);
    return res.status(500).json({
      error: 'No fue posible cambiar el estado de la categoría.',
      codigo: 'INTERNAL_SERVER_ERROR',
      detalle: error.message,
    });
  }
}

module.exports = {
  crearNuevaCategoria,
  obtenerCategorias,
  obtenerCategoriasActivas,
  obtenerDetalleCategoria,
  modificarCategoriaSolicitud,
  cambiarEstadoCategoriaSolicitud,
};