// models/usuarioModel.js
const pool = require('../config/db');

class UsuarioModel {
  static async listarTodos() {
    try {
      const [rows] = await pool.query("SELECT id, nome, email, telefone, genero FROM usuarios ORDER BY nome ASC");
      return rows;
    } catch (err) {
      console.error("Erro ao listar usuários:", err);
      throw err;
    }
  }

  static async buscarPorId(id) {
    try {
      const [rows] = await pool.query('SELECT id, nome, email, telefone, genero, nascimento, senha FROM usuarios WHERE id = ?', [id]);
      return rows[0] || null;
    } catch (err) {
      console.error('Erro ao buscar usuário por ID:', err);
      throw err;
    }
  }

  static async buscarPorEmail(email) {
    try {
      const [rows] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
      return rows[0] || null;
    } catch (err) {
      console.error('Erro ao buscar usuário por email:', err);
      throw err;
    }
  }

  static async buscarDuplicados(nome, email, telefone) {
    try {
      const [rows] = await pool.query(
        'SELECT id FROM usuarios WHERE nome = ? OR email = ? OR telefone = ?',
        [nome, email, telefone]
      );
      return rows;
    } catch (err) {
      console.error('Erro ao buscar duplicados:', err);
      throw err;
    }
  }

  static async buscarDuplicadosEmail(email, idAtual) {
    try {
      const [rows] = await pool.query('SELECT id FROM usuarios WHERE email = ? AND id != ?', [email, idAtual]);
      return rows;
    } catch (err) {
      console.error('Erro ao verificar duplicidade de email:', err);
      throw err;
    }
  }

  static async criar({ nome, nascimento, email, telefone, genero, senha }) {
    try {
      const [resultado] = await pool.query(
        'INSERT INTO usuarios (nome, nascimento, email, telefone, genero, senha) VALUES (?, ?, ?, ?, ?, ?)',
        [nome, nascimento, email, telefone, genero, senha]
      );
      return resultado;
    } catch (err) {
      console.error('Erro ao criar usuário:', err);
      throw err;
    }
  }

  static async atualizar(id, nome, email, telefone, genero) {
    try {
      const [resultado] = await pool.query(
        'UPDATE usuarios SET nome = ?, email = ?, telefone = ?, genero = ? WHERE id = ?',
        [nome, email, telefone, genero, id]
      );
      return resultado;
    } catch (err) {
      console.error('Erro ao atualizar usuário:', err);
      throw err;
    }
  }

  static async deletar(id) {
    try {
      const [resultado] = await pool.query('DELETE FROM usuarios WHERE id = ?', [id]);
      return resultado;
    } catch (err) {
      console.error('Erro ao deletar usuário:', err);
      throw err;
    }
  }
}

module.exports = UsuarioModel;
