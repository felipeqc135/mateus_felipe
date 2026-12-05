import * as fornecedorService from '../services/fornecedores.services.js';
import { paramId, naoEncontrado } from './helpers.js';

export const listar = (req, res) => res.json(fornecedorService.listarFornecedores(req.query.busca));

export const buscarPorId = (req, res) => {
  const fornecedor = fornecedorService.buscarFornecedorPorId(paramId(req));
  if (!fornecedor) return naoEncontrado(res, 'Fornecedor não encontrado.');
  res.json(fornecedor);
};

export const criar = (req, res) => {
  const { nome, cnpj, telefone, email } = req.body;
  if (!nome || !cnpj) return res.status(400).json({ erro: 'Nome e CNPJ são campos obrigatórios.' });
  try {
    res.status(201).json(fornecedorService.criarFornecedor({ nome, cnpj, telefone, email }));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
};

export const atualizar = (req, res) => {
  const fornecedor = fornecedorService.atualizarFornecedor(paramId(req), req.body);
  if (!fornecedor) return naoEncontrado(res, 'Fornecedor não encontrado.');
  res.json({ mensagem: 'Fornecedor atualizado com sucesso.', fornecedor });
};

export const excluir = (req, res) => {
  try {
    const sucesso = fornecedorService.excluirFornecedor(paramId(req));
    if (!sucesso) return naoEncontrado(res, 'Fornecedor não encontrado.');
    res.json({ mensagem: 'Fornecedor excluído com sucesso.' });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
};
