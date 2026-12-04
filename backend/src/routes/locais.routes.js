
import { Router } from 'express';

import {
  listarLocais,
  cadastrarLocal,
  editarLocal,
  excluirLocal,
} from '../controllers/locais.controller.js';

import {
  autenticarUsuario,
  autorizarAdmin,
} from '../middlewares/auth.middleware.js';

const router = Router();

// Consulta pública dos locais
router.get('/', listarLocais);

// Operações exclusivas para administradores
router.post('/', autenticarUsuario, autorizarAdmin, cadastrarLocal);
router.put('/:id', autenticarUsuario, autorizarAdmin, editarLocal);
router.delete('/:id', autenticarUsuario, autorizarAdmin, excluirLocal);

export default router;
