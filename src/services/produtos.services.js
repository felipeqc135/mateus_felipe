import { fornecedoresModel } from '../models/fornecedores.model.js';
import { produtosModel } from '../models/produtos.model.js';

const validarNumeros = ({ preco, quantidadeEstoque, estoqueMinimo }) => {
  const valores = [preco, quantidadeEstoque, estoqueMinimo].filter(v => v !== undefined);
  if (valores.some(v => Number.isNaN(Number(v)) || Number(v) < 0)) {
    throw new Error('Preço, quantidade em estoque e estoque mínimo não podem ser negativos.');
  }
};

export const listarProdutos = async ({ busca, categoriaId }) => {
  let resultado = await produtosModel.buscarTodas();
  if (busca) resultado = resultado.filter(p => p.nome.toLowerCase().includes(busca.toLowerCase()));
  if (categoriaId) resultado = resultado.filter(p => String(p.categoriaId) === String(categoriaId));
  return resultado;
};

export const obterAlertaEstoque = async () => {
  const produtos = await produtosModel.buscarTodas();
  const emAlerta = produtos.filter(p => p.quantidadeEstoque <= p.estoqueMinimo);
  return { totalEmAlerta: emAlerta.length, produtos: emAlerta };
};

export const buscarProdutoPorId = (id) => produtosModel.buscarPorId(id);

export const criarProduto = async ({ nome, categoriaId, preco, quantidadeEstoque, estoqueMinimo, fornecedorId }) => {
  validarNumeros({ preco, quantidadeEstoque, estoqueMinimo });
  if (!await fornecedoresModel.buscarPorId(fornecedorId)) throw new Error('Fornecedor informado não existe.');
  return produtosModel.inserir({
    nome,
    categoriaId: categoriaId ? String(categoriaId) : null,
    preco: parseFloat(preco), quantidadeEstoque: parseInt(quantidadeEstoque),
    estoqueMinimo: estoqueMinimo ? parseInt(estoqueMinimo) : 5,
    fornecedorId: String(fornecedorId)
  });
};

export const atualizarProduto = async (id, dados) => {
  const produto = await buscarProdutoPorId(id);
  if (!produto) return null;
  validarNumeros(dados);
  const { nome, categoriaId, preco, estoqueMinimo, fornecedorId } = dados;
  const campos = {};
  if (nome) campos.nome = nome;
  if (categoriaId) campos.categoriaId = String(categoriaId);
  if (preco !== undefined) campos.preco = parseFloat(preco);
  if (estoqueMinimo !== undefined) campos.estoqueMinimo = parseInt(estoqueMinimo);
  if (fornecedorId) campos.fornecedorId = String(fornecedorId);
  await produtosModel.atualizar(id, campos);
  return buscarProdutoPorId(id);
};

export const darEntradaEstoque = async (id, quantidade) => {
  const produto = await buscarProdutoPorId(id);
  if (!produto) return null;
  // $inc atômico: a soma acontece dentro do Mongo, sem outra requisição no meio.
  return produtosModel.inc(id, { quantidadeEstoque: parseInt(quantidade) });
};

export const excluirProduto = (id) => produtosModel.remover(id);
