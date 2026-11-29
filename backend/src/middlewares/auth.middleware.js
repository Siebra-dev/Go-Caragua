
import jwt from 'jsonwebtoken';

export function autenticarUsuario(req, res, next) {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      return res.status(401).json({
        erro: 'Autenticação necessária. Faça login para continuar.',
      });
    }

    const token = authorization.split(' ')[1];

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      console.error('JWT_SECRET não foi configurado.');
      return res.status(500).json({
        erro: 'Erro na configuração da autenticação.',
      });
    }

    const dados = jwt.verify(token, secret);

    if (!dados.sub || !Number.isInteger(Number(dados.sub))) {
      return res.status(401).json({
        erro: 'Token de autenticação inválido.',
      });
    }

    req.usuarioId = Number(dados.sub);

    return next();
  } catch (error) {
    return res.status(401).json({
      erro: 'Token inválido ou expirado. Faça login novamente.',
    });
  }
}
