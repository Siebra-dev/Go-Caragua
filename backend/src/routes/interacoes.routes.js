
import { Router } from 'express';

import {
  buscarInteracoes,
  avaliarLocal,
  comentarLocal,
} from '../controllers/interacoes.controller.js';

import { autenticarUsuario } from '../middlewares/auth.middleware.js';

const router = Router();

// Consulta pública das avaliações e comentários
router.get('/:slug', buscarInteracoes);

// Envio exige autenticação
router.post('/:slug/avaliacoes', autenticarUsuario, avaliarLocal);
router.post('/:slug/comentarios', autenticarUsuario, comentarLocal);

export default router;
