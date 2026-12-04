
import pool from '../config/database.js';

const categorias = {
  praia: 'Praias',
  hospedagem: 'Hospedagens',
  gastronomia: 'Restaurantes',
  ponto: 'Pontos turísticos',
  trilha: 'Trilhas',
};

const categoriasInversas = Object.fromEntries(
  Object.entries(categorias).map(([chave, nome]) => [nome, chave])
);

// Validar coordenadas geográficas
function coordenadasValidas(map) {
  if (!map || typeof map !== 'object' || Array.isArray(map)) {
    return false;
  }

  const { latitude, longitude } = map;

  return (
    typeof latitude === 'number' &&
    Number.isFinite(latitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    typeof longitude === 'number' &&
    Number.isFinite(longitude) &&
    longitude >= -180 &&
    longitude <= 180
  );
}

// GET - Listar locais, com filtro opcional por categoria
export async function listarLocais(req, res) {
  try {
    const { category } = req.query;

    if (category && !categorias[category]) {
      return res.status(400).json({
        erro: 'Categoria inválida.',
      });
    }

    const valores = [];
    let filtro = '';

    if (category) {
      valores.push(categorias[category]);
      filtro = 'WHERE c.nome = $1';
    }

    const resultado = await pool.query(
      `SELECT
        l.slug AS id,
        l.nome AS name,
        c.nome AS categoria_nome,
        l.tipo AS type,
        l.endereco AS location,
        l.descricao AS description,
        l.imagem_url AS image,
        l.tags,
        l.mapa AS map,
        l.verificado AS verified,
        l.dificuldade AS difficulty
      FROM locais l
      INNER JOIN categorias c ON c.id = l.categoria_id
      ${filtro}
      ORDER BY l.id`,
      valores
    );

    const locais = resultado.rows.map((local) => ({
      ...local,
      category: categoriasInversas[local.categoria_nome],
      tags: local.tags || [],
      verified: local.verified ?? false,
      map: local.map || null,
    }));

    return res.status(200).json(locais);
  } catch (error) {
    console.error('Erro ao listar locais:', error);

    return res.status(500).json({
      erro: 'Erro ao buscar locais.',
    });
  }
}

// POST - Cadastrar um novo local
export async function cadastrarLocal(req, res) {
  try {
    const {
      id,
      name,
      category,
      type,
      location,
      description,
      image,
      tags = [],
      map = null,
      verified = false,
      difficulty = null,
    } = req.body;

    if (!name || !category || !categorias[category]) {
      return res.status(400).json({
        erro: 'Informe um nome e uma categoria válida.',
      });
    }

    if (!Array.isArray(tags)) {
      return res.status(400).json({
        erro: 'O campo tags deve ser uma lista.',
      });
    }

    if (!coordenadasValidas(map)) {
      return res.status(400).json({
        erro: 'Informe latitude e longitude válidas para o local.',
      });
    }

    const categoria = await pool.query(
      'SELECT id FROM categorias WHERE nome = $1',
      [categorias[category]]
    );

    if (categoria.rows.length === 0) {
      return res.status(400).json({
        erro: 'Categoria não encontrada no banco.',
      });
    }

    const slug = id || `local-${Date.now()}`;

    const resultado = await pool.query(
      `INSERT INTO locais
        (categoria_id, nome, descricao, endereco, imagem_url,
         slug, tipo, tags, mapa, verificado, dificuldade)
       VALUES
        ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id`,
      [
        categoria.rows[0].id,
        name,
        description || '',
        location || '',
        image || '',
        slug,
        type || '',
        tags,
        JSON.stringify(map),
        verified,
        difficulty,
      ]
    );

    return res.status(201).json({
      mensagem: 'Local cadastrado com sucesso.',
      id: slug,
      databaseId: resultado.rows[0].id,
    });
  } catch (error) {
    console.error('Erro ao cadastrar local:', error);

    if (error.code === '23505') {
      return res.status(409).json({
        erro: 'Já existe um local com esse identificador.',
      });
    }

    return res.status(500).json({
      erro: 'Erro ao cadastrar local.',
    });
  }
}

// PUT - Editar um local existente
export async function editarLocal(req, res) {
  try {
    const { id } = req.params;

    const atual = await pool.query(
      `SELECT l.*, c.nome AS categoria_nome
       FROM locais l
       INNER JOIN categorias c ON c.id = l.categoria_id
       WHERE l.slug = $1`,
      [id]
    );

    if (atual.rows.length === 0) {
      return res.status(404).json({
        erro: 'Local não encontrado.',
      });
    }

    const local = atual.rows[0];

    const {
      name,
      category,
      type,
      location,
      description,
      image,
      tags,
      map,
      verified,
      difficulty,
    } = req.body;

    const categoriaEscolhida =
      category === undefined
        ? categoriasInversas[local.categoria_nome]
        : category;

    if (!categorias[categoriaEscolhida]) {
      return res.status(400).json({
        erro: 'Categoria inválida.',
      });
    }

    if (name !== undefined && !name.trim()) {
      return res.status(400).json({
        erro: 'O nome do local não pode ficar vazio.',
      });
    }

    if (tags !== undefined && !Array.isArray(tags)) {
      return res.status(400).json({
        erro: 'O campo tags deve ser uma lista.',
      });
    }

    const mapaFinal = map === undefined ? local.mapa : map;

    if (!coordenadasValidas(mapaFinal)) {
      return res.status(400).json({
        erro: 'Informe latitude e longitude válidas para o local.',
      });
    }

    const categoria = await pool.query(
      'SELECT id FROM categorias WHERE nome = $1',
      [categorias[categoriaEscolhida]]
    );

    if (categoria.rows.length === 0) {
      return res.status(400).json({
        erro: 'Categoria não encontrada no banco.',
      });
    }

    const resultado = await pool.query(
      `UPDATE locais
       SET categoria_id = $1,
           nome = $2,
           descricao = $3,
           endereco = $4,
           imagem_url = $5,
           tipo = $6,
           tags = $7,
           mapa = $8,
           verificado = $9,
           dificuldade = $10
       WHERE slug = $11
       RETURNING slug`,
      [
        categoria.rows[0].id,
        name ?? local.nome,
        description ?? local.descricao,
        location ?? local.endereco,
        image ?? local.imagem_url,
        type ?? local.tipo,
        tags ?? local.tags,
        JSON.stringify(mapaFinal),
        verified ?? local.verificado,
        difficulty === undefined ? local.dificuldade : difficulty,
        id,
      ]
    );

    return res.status(200).json({
      mensagem: 'Local atualizado com sucesso.',
      id: resultado.rows[0].slug,
    });
  } catch (error) {
    console.error('Erro ao editar local:', error);

    return res.status(500).json({
      erro: 'Erro ao atualizar local.',
    });
  }
}

// DELETE - Excluir um local
export async function excluirLocal(req, res) {
  try {
    const { id } = req.params;

    const resultado = await pool.query(
      'DELETE FROM locais WHERE slug = $1 RETURNING slug',
      [id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        erro: 'Local não encontrado.',
      });
    }

    return res.status(200).json({
      mensagem: 'Local excluído com sucesso.',
      id: resultado.rows[0].slug,
    });
  } catch (error) {
    console.error('Erro ao excluir local:', error);

    return res.status(500).json({
      erro: 'Erro ao excluir local.',
    });
  }
}
