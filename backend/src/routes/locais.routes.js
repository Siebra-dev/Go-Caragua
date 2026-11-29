
import { Router } from 'express';

import {
  listarLocais,
  cadastrarLocal,
  editarLocal,
  excluirLocal,
} from '../controllers/locais.controller.js';

const router = Router();

router.get('/', listarLocais);
router.post('/', cadastrarLocal);
router.put('/:id', editarLocal);
router.delete('/:id', excluirLocal);

export default router;
