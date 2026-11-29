const express = require('express');
const router = express.Router();

const {
  crearNuevaCategoria,
  obtenerCategorias,
  obtenerCategoriasActivas,
  obtenerDetalleCategoria,
  modificarCategoriaSolicitud,
  cambiarEstadoCategoriaSolicitud,
} = require('../controllers/categoria.controller');
const { verificarToken, autorizarRoles } = require('../auth/auth.middleware');

router.post('/', verificarToken, autorizarRoles('ADMINISTRADOR'), crearNuevaCategoria);
router.patch(
  '/:id_categoria',
  verificarToken,
  autorizarRoles('ADMINISTRADOR'),
  modificarCategoriaSolicitud
);
router.patch(
  '/:id_categoria/estado',
  verificarToken,
  autorizarRoles('ADMINISTRADOR'),
  cambiarEstadoCategoriaSolicitud
);

router.get('/', verificarToken, obtenerCategorias);

router.get('/activas', verificarToken, obtenerCategoriasActivas);

router.get('/:id_categoria', verificarToken, obtenerDetalleCategoria);

module.exports = router;
