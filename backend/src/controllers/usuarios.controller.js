
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/database.js';

function gerarToken(usuario) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET não foi configurado no ambiente.');
  }

  return jwt.sign(
    {
      sub: String(usuario.id),
      email: usuario.email,
    },
    secret,
    { expiresIn: '2h' }
  );
}

// POST /api/usuarios/cadastro
export async function cadastrarUsuario(req, res) {
  try {
    const { nome, email, senha } = req.body;

    if (
      typeof nome !== 'string' ||
      typeof email !== 'string' ||
      typeof senha !== 'string'
    ) {
      return res.status(400).json({
        erro: 'Informe nome, email e senha.',
      });
    }

    const nomeNormalizado = nome.trim();
    const emailNormalizado = email.trim().toLowerCase();

    if (nomeNormalizado.length < 2 || nomeNormalizado.length > 100) {
      return res.status(400).json({
        erro: 'O nome deve ter entre 2 e 100 caracteres.',
      });
    }

    if (
      emailNormalizado.length > 150 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)
    ) {
      return res.status(400).json({
        erro: 'Informe um endereço de email válido.',
      });
    }

    if (senha.length < 8 || senha.length > 72) {
      return res.status(400).json({
        erro: 'A senha deve ter entre 8 e 72 caracteres.',
      });
    }

    const senhaHash = await bcrypt.hash(senha, 12);

    const resultado = await pool.query(
      `INSERT INTO usuarios (nome, email, senha_hash)
       VALUES ($1, $2, $3)
       RETURNING id, nome, email, criado_em`,
      [nomeNormalizado, emailNormalizado, senhaHash]
    );

    const usuario = resultado.rows[0];
    const token = gerarToken(usuario);

    return res.status(201).json({
      mensagem: 'Usuário cadastrado com sucesso.',
      usuario,
      token,
    });
  } catch (error) {
    console.error('Erro ao cadastrar usuário:', error);

    if (error.code === '23505') {
      return res.status(409).json({
        erro: 'Este email já está cadastrado.',
      });
    }

    return res.status(500).json({
      erro: 'Erro ao cadastrar usuário.',
    });
  }
}

// POST /api/usuarios/login
export async function loginUsuario(req, res) {
  try {
    const { email, senha } = req.body;

    if (
      typeof email !== 'string' ||
      typeof senha !== 'string' ||
      !email.trim() ||
      !senha
    ) {
      return res.status(400).json({
        erro: 'Informe email e senha.',
      });
    }

    const emailNormalizado = email.trim().toLowerCase();

    const resultado = await pool.query(
      `SELECT id, nome, email, senha_hash
       FROM usuarios
       WHERE email = $1`,
      [emailNormalizado]
    );

    if (resultado.rows.length === 0) {
      return res.status(401).json({
        erro: 'Email ou senha incorretos.',
      });
    }

    const usuario = resultado.rows[0];

    const senhaValida = await bcrypt.compare(
      senha,
      usuario.senha_hash
    );

    if (!senhaValida) {
      return res.status(401).json({
        erro: 'Email ou senha incorretos.',
      });
    }

    const token = gerarToken(usuario);

    return res.status(200).json({
      mensagem: 'Login realizado com sucesso.',
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
      },
      token,
    });
  } catch (error) {
    console.error('Erro ao realizar login:', error);

    return res.status(500).json({
      erro: 'Erro ao realizar login.',
    });
  }
}

// GET /api/usuarios/me
export async function buscarUsuarioAutenticado(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT id, nome, email, is_admin
       FROM usuarios
       WHERE id = $1`,
      [req.usuarioId]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        erro: 'Usuário não encontrado.',
      });
    }

    return res.status(200).json({
      usuario: resultado.rows[0],
    });
  } catch (error) {
    console.error('Erro ao buscar usuário autenticado:', error);

    return res.status(500).json({
      erro: 'Erro ao consultar usuário.',
    });
  }
}