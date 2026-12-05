import * as produtoService from '../services/produtos.services.js';
import { paramId, naoEncontrado } from './helpers.js';

export const listar = async (req, res) => res.json(await produtoService.listarProdutos(req.query));
export const alertaEstoque = async (req, res) => res.json(await produtoService.obterAlertaEstoque());

export const buscarPorId = async (req, res) => {
  const produto = await produtoService.buscarProdutoPorId(paramId(req));
  if (!produto) return naoEncontrado(res, 'Produto não encontrado.');
  res.json(produto);
};

export const criar = async (req, res) => {
  const { nome, categoriaId, preco, quantidadeEstoque, estoqueMinimo, fornecedorId } = req.body;
  if (!nome || preco === undefined || quantidadeEstoque === undefined || !fornecedorId) {
    return res.status(400).json({ erro: 'Preencha nome, preço, quantidade em estoque e fornecedorId.' });
  }
  try {
    res.status(201).json(await produtoService.criarProduto({ nome, categoriaId, preco, quantidadeEstoque, estoqueMinimo, fornecedorId }));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
};

export const atualizar = async (req, res) => {
  const produto = await produtoService.atualizarProduto(paramId(req), req.body);
  if (!produto) return naoEncontrado(res, 'Produto não encontrado.');
  res.json({ mensagem: 'Produto atualizado com sucesso.', produto });
};

export const entradaEstoque = async (req, res) => {
  const { quantidade } = req.body;
  if (!quantidade || quantidade <= 0) return res.status(400).json({ erro: 'A quantidade de reposição deve ser maior que zero.' });
  const produto = await produtoService.darEntradaEstoque(paramId(req), quantidade);
  if (!produto) return naoEncontrado(res, 'Produto não encontrado.');
  res.json({ mensagem: 'Entrada de estoque realizada com sucesso.', produtoId: produto.id, novoEstoque: produto.quantidadeEstoque });
};

export const excluir = async (req, res) => {
  if (!await produtoService.excluirProduto(paramId(req))) return naoEncontrado(res, 'Produto não encontrado.');
  res.json({ mensagem: 'Produto removido do sistema com sucesso.' });
};
