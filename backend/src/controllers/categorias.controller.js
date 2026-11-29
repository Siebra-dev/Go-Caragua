
import pool from '../config/database.js';

export async function listarCategorias(req, res) {
  try {
    const resultado = await pool.query(
      'SELECT id, nome, descricao FROM categorias ORDER BY nome'
    );

    return res.status(200).json(resultado.rows);
  } catch (error) {
    console.error('Erro ao listar categorias:', error);

    return res.status(500).json({
      erro: 'Erro ao buscar categorias.'
    });
  }
}
