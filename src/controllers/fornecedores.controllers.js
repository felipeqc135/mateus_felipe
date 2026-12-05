import * as fornecedorService from '../services/fornecedores.services.js';
import { paramId, naoEncontrado } from './helpers.js';

export const listar = async (req, res) => res.json(await fornecedorService.listarFornecedores(req.query.busca));

export const buscarPorId = async (req, res) => {
  const fornecedor = await fornecedorService.buscarFornecedorPorId(paramId(req));
  if (!fornecedor) return naoEncontrado(res, 'Fornecedor não encontrado.');
  res.json(fornecedor);
};

export const criar = async (req, res) => {
  const { nome, cnpj, telefone, email } = req.body;
  if (!nome || !cnpj) return res.status(400).json({ erro: 'Nome e CNPJ são campos obrigatórios.' });
  try {
    res.status(201).json(await fornecedorService.criarFornecedor({ nome, cnpj, telefone, email }));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
};

export const atualizar = async (req, res) => {
  const fornecedor = await fornecedorService.atualizarFornecedor(paramId(req), req.body);
  if (!fornecedor) return naoEncontrado(res, 'Fornecedor não encontrado.');
  res.json({ mensagem: 'Fornecedor atualizado com sucesso.', fornecedor });
};

export const excluir = async (req, res) => {
  try {
    const sucesso = await fornecedorService.excluirFornecedor(paramId(req));
    if (!sucesso) return naoEncontrado(res, 'Fornecedor não encontrado.');
    res.json({ mensagem: 'Fornecedor excluído com sucesso.' });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
};
