const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('index', { usuario: req.session.usuario || null });
});

router.get('/login', (req, res) => {
  res.render('login', {
    erro: null,
    ultimaRota: req.session.ultimaRota || '/'
  });
});


router.get('/perguntas', (req, res) => {
  res.render('perguntas', { usuario: req.session.usuario || null });
});

router.get('/questionario', (req, res) => {
  res.render('questionario', { usuario: req.session.usuario || null });
});

router.get('/admin/seguranca', (req, res) => {
  res.render('admin/seguranca');
});

router.get('/admin/painel', (req, res) => {
  if (req.session.autenticado) {
    res.render('admin/painel');
  } else {
    res.redirect('/admin/seguranca');
  }
});

module.exports = router;