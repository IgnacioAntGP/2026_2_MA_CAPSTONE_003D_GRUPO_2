const express = require('express');
const router = express.Router();

const evaluacionController = require('../controllers/evaluacion.controller');
const { verificarToken } = require('../auth/auth.middleware');

router.post('/', verificarToken, (req, res) =>
  evaluacionController.crearEvaluacion(req, res)
);

router.get('/ayudantia/:id_ayudantia', verificarToken, (req, res) =>
  evaluacionController.obtenerContextoEvaluacion(req, res)
);

module.exports = router;