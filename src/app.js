import express from 'express';
import { logger } from './middlewares/logger.js';
import categoriasRoutes from './routes/categorias.routes.js';
import fornecedoresRoutes from './routes/fornecedores.routes.js';
import produtosRoutes from './routes/produtos.routes.js';
import vendasRoutes from './routes/vendas.routes.js';
import relatoriosRoutes from './routes/relatorios.routes.js';

const app = express();

app.use(express.json());
app.use(logger);

app.get('/', (req, res) => {
  res.json({
    sistema: 'API de Controle de Estoque e Vendas',
    versao: '1.0.0',
    status: 'Online'
  });
});

app.use('/categorias', categoriasRoutes);
app.use('/fornecedores', fornecedoresRoutes);
app.use('/produtos', produtosRoutes);
app.use('/vendas', vendasRoutes);
app.use('/relatorios', relatoriosRoutes);

app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada no servidor.' });
});

// Tratamento central de erros: qualquer erro não tratado nas rotas vira JSON
// com status 500, nunca uma página HTML do Express nem o stack trace exposto.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição.' });
  }
  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor.' });
});

export default app;
