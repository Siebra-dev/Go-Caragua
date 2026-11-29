
import { Router } from 'express';

import {
  listarFavoritos,
  adicionarFavorito,
  removerFavorito,
} from '../controllers/favoritos.controller.js';

import { autenticarUsuario } from '../middlewares/auth.middleware.js';

const router = Router();

// Todas as rotas exigem autenticação.
router.use(autenticarUsuario);

router.get('/', listarFavoritos);
router.post('/:slug', adicionarFavorito);
router.delete('/:slug', removerFavorito);

export default router;
