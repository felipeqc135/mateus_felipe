import * as produtoService from '../services/produtos.services.js';
import { paramId, naoEncontrado } from './helpers.js';

export const listar = (req, res) => res.json(produtoService.listarProdutos(req.query));
export const alertaEstoque = (req, res) => res.json(produtoService.obterAlertaEstoque());

export const buscarPorId = (req, res) => {
  const produto = produtoService.buscarProdutoPorId(paramId(req));
  if (!produto) return naoEncontrado(res, 'Produto não encontrado.');
  res.json(produto);
};

export const criar = (req, res) => {
  const { nome, categoriaId, preco, quantidadeEstoque, estoqueMinimo, fornecedorId } = req.body;
  if (!nome || preco === undefined || quantidadeEstoque === undefined || !fornecedorId) {
    return res.status(400).json({ erro: 'Preencha nome, preço, quantidade em estoque e fornecedorId.' });
  }
  try {
    res.status(201).json(produtoService.criarProduto({ nome, categoriaId, preco, quantidadeEstoque, estoqueMinimo, fornecedorId }));
  } catch (err) {
    res.status(404).json({ erro: err.message });
  }
};

export const atualizar = (req, res) => {
  const produto = produtoService.atualizarProduto(paramId(req), req.body);
  if (!produto) return naoEncontrado(res, 'Produto não encontrado.');
  res.json({ mensagem: 'Produto atualizado com sucesso.', produto });
};

export const entradaEstoque = (req, res) => {
  const { quantidade } = req.body;
  if (!quantidade || quantidade <= 0) return res.status(400).json({ erro: 'A quantidade de reposição deve ser maior que zero.' });
  const produto = produtoService.darEntradaEstoque(paramId(req), quantidade);
  if (!produto) return naoEncontrado(res, 'Produto não encontrado.');
  res.json({ mensagem: 'Entrada de estoque realizada com sucesso.', produtoId: produto.id, novoEstoque: produto.quantidadeEstoque });
};

export const excluir = (req, res) => {
  if (!produtoService.excluirProduto(paramId(req))) return naoEncontrado(res, 'Produto não encontrado.');
  res.json({ mensagem: 'Produto removido do sistema com sucesso.' });
};
