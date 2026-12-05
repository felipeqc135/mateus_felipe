// Model de produtos: um arquivo por entidade, como pede a disciplina.
// Usa o factory de ./index.js, que dá as 5 operações: buscarTodas, buscarPorId,
// inserir, atualizar e remover, além de inc e baixarEstoque (operações atômicas).
import { criarModel } from './index.js';

export const produtosModel = criarModel('produtos');
