const pool = require("../config/db");

class UsuarioModel {
  // Listar todos os usuários (incluindo senha para o admin ver)
  static async listarTodos() {
    const [rows] = await pool.query(
      "SELECT id, nome, email, telefone, genero, senha FROM usuarios ORDER BY nome ASC"
    );
    return rows;
  }

  // Buscar usuário por ID
  static async buscarPorId(id) {
    const [rows] = await pool.query(
      "SELECT id, nome, email, telefone, genero, senha FROM usuarios WHERE id = ?",
      [id]
    );
    return rows[0];
  }

  // Buscar usuário por email
  static async buscarPorEmail(email) {
    const [rows] = await pool.query(
      "SELECT * FROM usuarios WHERE email = ?",
      [email]
    );
    return rows[0];
  }

  // Verificar duplicidade de nome, email ou telefone
  static async buscarDuplicados(nome, email, telefone) {
    const [rows] = await pool.query(
      "SELECT * FROM usuarios WHERE nome = ? OR email = ? OR telefone = ?",
      [nome, email, telefone]
    );
    return rows;
  }

  // Verificar duplicidade de email para atualização
  static async buscarDuplicadosEmail(email, idAtual) {
    const [rows] = await pool.query(
      "SELECT id FROM usuarios WHERE email = ? AND id != ?",
      [email, idAtual]
    );
    return rows;
  }

  // Criar novo usuário
  static async criar({ nome, nascimento, email, telefone, genero, senha }) {
    const [resultado] = await pool.query(
      "INSERT INTO usuarios (nome, nascimento, email, telefone, genero, senha) VALUES (?, ?, ?, ?, ?, ?)",
      [nome, nascimento, email, telefone, genero, senha]
    );
    return resultado;
  }

  // Atualizar usuário (todos os campos)
  static async atualizar(id, nome, email, telefone, genero) {
    await pool.query(
      "UPDATE usuarios SET nome = ?, email = ?, telefone = ?, genero = ? WHERE id = ?",
      [nome, email, telefone, genero, id]
    );
  }

  // Deletar usuário
  static async deletar(id) {
    await pool.query("DELETE FROM usuarios WHERE id = ?", [id]);
  }
}

module.exports = UsuarioModel;
