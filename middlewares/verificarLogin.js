const verificarLogin = (req, res, next) => {
  if (req.session && req.session.usuario) {
    return next();
  }
  res.status(401).json({ erro: 'Usuário não autenticado.' });
};

module.exports = verificarLogin;
