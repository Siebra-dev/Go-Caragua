
import express from 'express';
import cors from 'cors';
import pool from './config/database.js';

import categoriasRoutes from './routes/categorias.routes.js';
import locaisRoutes from './routes/locais.routes.js';
import usuariosRoutes from './routes/usuarios.routes.js';
import interacoesRoutes from './routes/interacoes.routes.js';
import favoritosRoutes from './routes/favoritos.routes.js';

const app = express();

const allowedOrigins = [
  'http://localhost:5173',
  ...(process.env.FRONTEND_URL || '')
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean),
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error('Origem não permitida pelo CORS.'));
    },
  }),
);

app.use(express.json());

app.use('/api/categorias', categoriasRoutes);
app.use('/api/locais', locaisRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/interacoes', interacoesRoutes);
app.use('/api/favoritos', favoritosRoutes);

app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT NOW() AS horario, current_database() AS banco',
    );

    res.status(200).json({
      status: 'API funcionando!',
      banco: result.rows[0].banco,
      horario: result.rows[0].horario,
    });
  } catch (error) {
    console.error('Erro ao consultar PostgreSQL:', error);

    res.status(500).json({
      erro: 'Não foi possível conectar ao banco de dados.',
    });
  }
});

const PORT = process.env.PORT || 3001;

// Na Vercel, a aplicação é exportada como função.
// Localmente, continua iniciando normalmente na porta 3001.
if (process.env.VERCEL !== '1') {
  app.listen(PORT, () => {
    console.log(`API Go Caraguá disponível em http://localhost:${PORT}`);
  });
}

export default app;
