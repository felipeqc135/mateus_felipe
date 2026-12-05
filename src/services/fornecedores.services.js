import { fornecedoresModel } from '../models/fornecedores.model.js';
import { produtosModel } from '../models/produtos.model.js';

export const listarFornecedores = async (busca) => {
  const todos = await fornecedoresModel.buscarTodas();
  return busca
    ? todos.filter(f => f.nome.toLowerCase().includes(busca.toLowerCase()))
    : todos;
};

export const buscarFornecedorPorId = (id) => fornecedoresModel.buscarPorId(id);

export const criarFornecedor = async ({ nome, cnpj, telefone, email }) => {
  if (await fornecedoresModel.buscarUm({ cnpj })) throw new Error('Já existe um fornecedor cadastrado com este CNPJ.');
  return fornecedoresModel.inserir({ nome, cnpj, telefone: telefone || '', email: email || '' });
};

export const atualizarFornecedor = async (id, dados) => {
  const fornecedor = await buscarFornecedorPorId(id);
  if (!fornecedor) return null;
  const { nome, cnpj, telefone, email } = dados;
  const campos = {};
  if (nome) campos.nome = nome;
  if (cnpj) campos.cnpj = cnpj;
  if (telefone !== undefined) campos.telefone = telefone;
  if (email !== undefined) campos.email = email;
  await fornecedoresModel.atualizar(id, campos);
  return buscarFornecedorPorId(id);
};

export const excluirFornecedor = async (id) => {
  const produtos = await produtosModel.buscarTodas();
  if (produtos.some(p => String(p.fornecedorId) === String(id))) throw new Error('Não é possível excluir fornecedor associado a produtos vinculados.');
  return fornecedoresModel.remover(id);
};
