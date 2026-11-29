
import pool from '../config/database.js';

// GET /api/favoritos
export async function listarFavoritos(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT l.slug
       FROM favoritos f
       INNER JOIN locais l ON l.id = f.local_id
       WHERE f.usuario_id = $1
       ORDER BY f.criado_em DESC`,
      [req.usuarioId]
    );

    return res.status(200).json({
      favoritos: resultado.rows.map((item) => item.slug),
    });
  } catch (error) {
    console.error('Erro ao listar favoritos:', error);

    return res.status(500).json({
      erro: 'Erro ao buscar favoritos.',
    });
  }
}

// POST /api/favoritos/:slug
export async function adicionarFavorito(req, res) {
  try {
    const { slug } = req.params;

    const local = await pool.query(
      'SELECT id FROM locais WHERE slug = $1',
      [slug]
    );

    if (local.rows.length === 0) {
      return res.status(404).json({
        erro: 'Local não encontrado.',
      });
    }

    await pool.query(
      `INSERT INTO favoritos (usuario_id, local_id)
       VALUES ($1, $2)
       ON CONFLICT (usuario_id, local_id) DO NOTHING`,
      [req.usuarioId, local.rows[0].id]
    );

    return res.status(200).json({
      mensagem: 'Local adicionado aos favoritos.',
    });
  } catch (error) {
    console.error('Erro ao adicionar favorito:', error);

    return res.status(500).json({
      erro: 'Erro ao adicionar favorito.',
    });
  }
}

// DELETE /api/favoritos/:slug
export async function removerFavorito(req, res) {
  try {
    const { slug } = req.params;

    const resultado = await pool.query(
      `DELETE FROM favoritos f
       USING locais l
       WHERE f.local_id = l.id
         AND f.usuario_id = $1
         AND l.slug = $2
       RETURNING f.local_id`,
      [req.usuarioId, slug]
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({
        erro: 'Favorito não encontrado.',
      });
    }

    return res.status(200).json({
      mensagem: 'Local removido dos favoritos.',
    });
  } catch (error) {
    console.error('Erro ao remover favorito:', error);

    return res.status(500).json({
      erro: 'Erro ao remover favorito.',
    });
  }
}
