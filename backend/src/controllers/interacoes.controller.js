
import pool from '../config/database.js';

// GET /api/interacoes/:slug
export async function buscarInteracoes(req, res) {
  try {
    const { slug } = req.params;

    const local = await pool.query(
      'SELECT id, slug, nome FROM locais WHERE slug = $1',
      [slug]
    );

    if (local.rows.length === 0) {
      return res.status(404).json({
        erro: 'Local não encontrado.',
      });
    }

    const localId = local.rows[0].id;

    const [avaliacoes, comentarios] = await Promise.all([
      pool.query(
        `SELECT
           COALESCE(ROUND(AVG(nota)::numeric, 1), 0) AS media,
           COUNT(*) AS total
         FROM avaliacoes
         WHERE local_id = $1`,
        [localId]
      ),

      pool.query(
        `SELECT
           c.id,
           c.conteudo,
           c.criado_em,
           u.id AS usuario_id,
           u.nome AS usuario_nome
         FROM comentarios c
         INNER JOIN usuarios u ON u.id = c.usuario_id
         WHERE c.local_id = $1
         ORDER BY c.criado_em DESC`,
        [localId]
      ),
    ]);

    return res.status(200).json({
      local: local.rows[0],
      mediaAvaliacoes: Number(avaliacoes.rows[0].media),
      totalAvaliacoes: Number(avaliacoes.rows[0].total),
      comentarios: comentarios.rows,
    });
  } catch (error) {
    console.error('Erro ao buscar interações:', error);

    return res.status(500).json({
      erro: 'Erro ao buscar avaliações e comentários.',
    });
  }
}

// POST /api/interacoes/:slug/avaliacoes
export async function avaliarLocal(req, res) {
  try {
    const { slug } = req.params;
    const { nota } = req.body;

    if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
      return res.status(400).json({
        erro: 'A avaliação deve ser um número inteiro entre 1 e 5.',
      });
    }

    const local = await pool.query(
      'SELECT id FROM locais WHERE slug = $1',
      [slug]
    );

    if (local.rows.length === 0) {
      return res.status(404).json({
        erro: 'Local não encontrado.',
      });
    }

    const resultado = await pool.query(
      `INSERT INTO avaliacoes (usuario_id, local_id, nota)
       VALUES ($1, $2, $3)
       ON CONFLICT (usuario_id, local_id)
       DO UPDATE SET nota = EXCLUDED.nota
       RETURNING id, nota, criado_em`,
      [req.usuarioId, local.rows[0].id, nota]
    );

    return res.status(200).json({
      mensagem: 'Avaliação registrada com sucesso.',
      avaliacao: resultado.rows[0],
    });
  } catch (error) {
    console.error('Erro ao registrar avaliação:', error);

    return res.status(500).json({
      erro: 'Erro ao registrar avaliação.',
    });
  }
}

// POST /api/interacoes/:slug/comentarios
export async function comentarLocal(req, res) {
  try {
    const { slug } = req.params;
    const { conteudo } = req.body;

    if (typeof conteudo !== 'string' || !conteudo.trim()) {
      return res.status(400).json({
        erro: 'O comentário não pode ficar vazio.',
      });
    }

    const texto = conteudo.trim();

    if (texto.length > 2000) {
      return res.status(400).json({
        erro: 'O comentário deve ter no máximo 2000 caracteres.',
      });
    }

    const local = await pool.query(
      'SELECT id FROM locais WHERE slug = $1',
      [slug]
    );

    if (local.rows.length === 0) {
      return res.status(404).json({
        erro: 'Local não encontrado.',
      });
    }

    const resultado = await pool.query(
      `INSERT INTO comentarios (usuario_id, local_id, conteudo)
       VALUES ($1, $2, $3)
       RETURNING id, conteudo, criado_em`,
      [req.usuarioId, local.rows[0].id, texto]
    );

    return res.status(201).json({
      mensagem: 'Comentário publicado com sucesso.',
      comentario: resultado.rows[0],
    });
  } catch (error) {
    console.error('Erro ao publicar comentário:', error);

    return res.status(500).json({
      erro: 'Erro ao publicar comentário.',
    });
  }
}
