import { Router } from 'express';
import {
  cadastrarUsuario,
  loginUsuario,
  buscarUsuarioAutenticado,
} from '../controllers/usuarios.controller.js';
import { autenticarUsuario } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/cadastro', cadastrarUsuario);
router.post('/login', loginUsuario);
router.get('/me', autenticarUsuario, buscarUsuarioAutenticado);

export default router;