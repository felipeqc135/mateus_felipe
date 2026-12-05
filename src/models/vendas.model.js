// Model de vendas: um arquivo por entidade, como pede a disciplina.
// Usa o factory de ./index.js, que dá as 5 operações: buscarTodas, buscarPorId,
// inserir, atualizar e remover.
import { criarModel } from './index.js';

export const vendasModel = criarModel('vendas');
