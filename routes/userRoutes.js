const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const verificarLogin = require('../middlewares/verificarLogin');

// Rotas de autenticação e sessão
router.post('/cadastrar', userController.cadastrar); // Cadastro de usuário
router.post('/login', userController.login);         // Login de usuário
router.get('/logout', userController.logout);        // Logout
router.get('/perfil', verificarLogin, userController.perfil); // Perfil (somente logados)

// Atualização de dados do próprio usuário
router.put('/usuario/atualizar', verificarLogin, userController.atualizarDados);

// Rotas administrativas
router.get('/usuarios', userController.listarUsuarios);       // Listar todos usuários
router.put('/usuarios/:id', userController.atualizarUsuario); // Atualizar usuário pelo admin
router.delete('/usuarios/:id', userController.deletarUsuario); // Deletar usuário pelo admin


router.get("/usuario/perfil-json", userController.perfilJson);

module.exports = router;
