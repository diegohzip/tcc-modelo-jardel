// routes/userRoutes.js
const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');
const verificarLogin = require('../middlewares/verificarLogin');
// Se você tiver middleware de admin, descomente e ajuste:
// const verificarAdmin = require('../middlewares/verificarAdmin');

// -------------------
// Rotas públicas
// -------------------
router.post('/cadastrar', userController.cadastrar);
router.post('/login', userController.login);
router.get('/logout', userController.logout);

// -------------------
// Rotas do usuário logado (AJAX / fetch)
// -------------------
router.get('/perfil', verificarLogin, userController.perfil);                // retorna dados do usuário
router.get('/usuario/perfil-json', verificarLogin, userController.perfilJson); // para AJAX
router.put('/usuario/atualizar', verificarLogin, userController.atualizarDados);

// -------------------
// Rotas administrativas
// -------------------
// Se quiser proteger com middleware admin, adicione verificarAdmin como segundo argumento
router.get('/usuarios', /*verificarAdmin,*/ userController.listarUsuarios);
router.put('/usuarios/:id', /*verificarAdmin,*/ userController.atualizarUsuario);
router.delete('/usuarios/:id', /*verificarAdmin,*/ userController.deletarUsuario);

module.exports = router;
