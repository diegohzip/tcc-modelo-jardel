const bcrypt = require("bcrypt");
const UsuarioModel = require("../models/usuarioModel");

// ==============================
// Validação simples de email
// ==============================
const validarEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// ==============================
// Cadastro de usuário
// ==============================
const cadastrar = async (req, res) => {
  try {
    const { nome, nascimento, email, telefone, genero, senha, redirectTo } = req.body;

    if (!nome || !nascimento || !email || !telefone || !genero || !senha) {
      return res.status(400).render("login", {
        erro: "Todos os campos são obrigatórios.",
        ultimaRota: redirectTo || "/",
      });
    }

    if (!validarEmail(email)) {
      return res.status(400).render("login", {
        erro: "Email inválido.",
        ultimaRota: redirectTo || "/",
      });
    }

    const duplicados = await UsuarioModel.buscarDuplicados(nome, email, telefone);
    if (duplicados.length > 0) {
      return res.status(409).render("login", {
        erro: "Nome, email ou telefone já cadastrados.",
        ultimaRota: redirectTo || "/",
      });
    }

    const senhaHash = await bcrypt.hash(senha, 10);
    const novoUsuario = await UsuarioModel.criar({
      nome,
      nascimento,
      email,
      telefone,
      genero,
      senha: senhaHash,
    });

    req.session.usuario = {
      id: novoUsuario.insertId,
      nome,
      email,
      nascimento,
      telefone,
      genero,
    };

    return res.redirect(redirectTo || "/");
  } catch (err) {
    console.error("Erro no cadastro:", err);
    return res.status(500).render("login", {
      erro: "Erro interno no servidor.",
      ultimaRota: req.body.redirectTo || "/",
    });
  }
};

// ==============================
// Login de usuário
// ==============================
const login = async (req, res) => {
  try {
    const { email, senha, redirectTo } = req.body;
    const usuario = await UsuarioModel.buscarPorEmail(email);

    if (!usuario) {
      return res.status(404).render("login", {
        erro: "Usuário não encontrado.",
        ultimaRota: redirectTo || "/",
      });
    }

    const senhaCorreta = await bcrypt.compare(senha, usuario.senha);
    if (!senhaCorreta) {
      return res.status(401).render("login", {
        erro: "Senha incorreta.",
        ultimaRota: redirectTo || "/",
      });
    }

    req.session.usuario = {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      nascimento: usuario.nascimento,
      telefone: usuario.telefone,
      genero: usuario.genero,
    };

    return res.redirect(redirectTo || "/");
  } catch (err) {
    console.error("Erro no login:", err);
    return res.status(500).render("login", {
      erro: "Erro interno no login.",
      ultimaRota: req.body.redirectTo || "/",
    });
  }
};

// ==============================
// Logout
// ==============================
const logout = (req, res) => {
  req.session.destroy(() => res.redirect("/login"));
};

// ==============================
// Perfil do usuário logado
// ==============================
const perfil = async (req, res) => {
  try {
    if (!req.session.usuario) return res.redirect("/login");

    // Como não existe mais fichas, retornamos apenas array vazio
    res.render("meuPerfil", { 
      usuario: req.session.usuario, 
      fichas: [] 
    });
  } catch (err) {
    console.error("Erro ao carregar perfil:", err);
    res.status(500).render("meuPerfil", { 
      usuario: req.session.usuario, 
      fichas: [], 
      erro: "Erro ao carregar dados do perfil." 
    });
  }
};

// ==============================
// Atualizar dados do usuário logado (rota PUT)
// ==============================
const atualizarDados = async (req, res) => {
  try {
    const usuarioSessao = req.session.usuario;
    if (!usuarioSessao) return res.status(401).json({ erro: "Não autenticado" });

    const { nome, email, telefone, genero } = req.body;

    if (!nome || !email || !telefone || !genero)
      return res.status(400).json({ erro: "Todos os campos são obrigatórios" });

    if (!validarEmail(email))
      return res.status(400).json({ erro: "Email inválido" });

    const duplicado = await UsuarioModel.buscarDuplicadosEmail(email, usuarioSessao.id);
    if (duplicado.length > 0)
      return res.status(409).json({ erro: "Email já em uso" });

    await UsuarioModel.atualizar(usuarioSessao.id, nome, email, telefone, genero);

    // Atualizar sessão
    usuarioSessao.nome = nome;
    usuarioSessao.email = email;
    usuarioSessao.telefone = telefone;
    usuarioSessao.genero = genero;

    return res.json({ sucesso: "Dados atualizados com sucesso" });

  } catch (err) {
    console.error("Erro ao atualizar dados:", err);
    return res.status(500).json({ erro: "Erro interno ao atualizar dados" });
  }
};

// ==============================
// Listar usuários (admin)
// ==============================
const listarUsuarios = async (req, res) => {
  try {
    const usuarios = await UsuarioModel.listarTodos();
    return res.json(usuarios);
  } catch (err) {
    console.error("Erro ao listar usuários:", err);
    return res.status(500).json({ erro: "Erro ao buscar usuários" });
  }
};

// ==============================
// Atualizar usuário (admin)
// ==============================
const atualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, email, telefone, genero } = req.body;

    if (!nome || !email || !telefone || !genero || !validarEmail(email))
      return res.status(400).json({ erro: "Dados inválidos" });

    const duplicado = await UsuarioModel.buscarDuplicadosEmail(email, id);
    if (duplicado.length > 0) return res.status(409).json({ erro: "Email já em uso" });

    await UsuarioModel.atualizar(id, nome, email, telefone, genero);
    return res.json({ sucesso: "Usuário atualizado com sucesso." });
  } catch (err) {
    console.error("Erro ao atualizar usuário:", err);
    return res.status(500).json({ erro: "Erro interno ao atualizar usuário" });
  }
};

// ==============================
// Deletar usuário (admin)
// ==============================
const deletarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    await UsuarioModel.deletar(id);
    return res.json({ sucesso: "Usuário deletado com sucesso." });
  } catch (err) {
    console.error("Erro ao deletar usuário:", err);
    return res.status(500).json({ erro: "Erro interno ao deletar usuário" });
  }
};

// ==============================
// Perfil JSON (para AJAX)
// ==============================
const perfilJson = async (req, res) => {
  if (!req.session.usuario) return res.status(401).json({ erro: "Não autenticado." });

  res.json({
    usuario: req.session.usuario,
    fichas: [] // como não existe mais fichas
  });
};

module.exports = {
  cadastrar,
  login,
  logout,
  perfil,
  atualizarDados,
  listarUsuarios,
  atualizarUsuario,
  deletarUsuario,
  perfilJson,
};
