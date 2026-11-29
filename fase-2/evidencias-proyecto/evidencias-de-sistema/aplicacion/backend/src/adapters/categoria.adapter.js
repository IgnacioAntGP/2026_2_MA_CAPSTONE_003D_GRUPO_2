const { CrearCategoriaSolicitudAskDTO } = require('../dtos/categoria-solicitud/categoria-solicitud.ask.dto');
const {
  CategoriaSolicitudResolveDTO,
  ModificarCategoriaSolicitudResolveDTO,
  CambiarEstadoCategoriaSolicitudResolveDTO,
} = require('../dtos/categoria-solicitud/categoria-solicitud.resolve.dto');

const supabase = require('../config/supabase');

// Crea una nueva categoría.
async function crearCategoria(bodyRequest) {

  const payloadCategoria = new CrearCategoriaSolicitudAskDTO(bodyRequest);

  const { data, error } = await supabase
    .from('categoria_solicitud')
    .insert([payloadCategoria])
    .select()
    .single();

  if (error) {
    throw error;
  }

  return new CategoriaSolicitudResolveDTO(data);
}

// Obtiene todas las categorías.
async function obtenerAllCategoriasAsync() {
  const { data, error } = await supabase
    .from('categoria_solicitud')
    .select('id_categoria, nombre, descripcion, es_activo, es_especialidad')
    .order('nombre', { ascending: true });

  if (error) {
    throw error;
  }

  return data.map((fila) => new CategoriaSolicitudResolveDTO(fila));
}

// Obtiene las categorías activas.
async function obtenerCategoriasActivas() {
  const { data, error } = await supabase
    .from('categoria_solicitud')
    .select('id_categoria, nombre, descripcion, es_activo, es_especialidad')
    .eq('es_activo', true)
    .order('nombre', { ascending: true });

  if (error) {
    throw error;
  }

  return data.map((fila) => new CategoriaSolicitudResolveDTO(fila));
}

// Obtiene una categoría activa por su ID.
async function obtenerCategoriaActivaPorId(id_categoria) {
  const { data, error } = await supabase
    .from('categoria_solicitud')
    .select('id_categoria, nombre, descripcion, es_activo, es_especialidad')
    .eq('id_categoria', id_categoria)
    .eq('es_activo', true)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? new CategoriaSolicitudResolveDTO(data) : null;
}

async function modificarCategoriaSolicitud(id_categoria, payload) {
  const { data, error } = await supabase
    .from('categoria_solicitud')
    .update(payload)
    .eq('id_categoria', id_categoria)
    .select('id_categoria, nombre, descripcion, es_activo, es_especialidad')
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? new ModificarCategoriaSolicitudResolveDTO(data) : null;
}

async function cambiarEstadoCategoriaSolicitud(id_categoria, payload) {
  const { data, error } = await supabase
    .from('categoria_solicitud')
    .update({ es_activo: payload.es_activo })
    .eq('id_categoria', id_categoria)
    .select('id_categoria, nombre, descripcion, es_activo, es_especialidad')
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? new CambiarEstadoCategoriaSolicitudResolveDTO(data) : null;
}

module.exports = {
  crearCategoria,
  obtenerAllCategoriasAsync,
  obtenerCategoriasActivas,
  obtenerCategoriaActivaPorId,
  modificarCategoriaSolicitud,
  cambiarEstadoCategoriaSolicitud,
};