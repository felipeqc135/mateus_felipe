import * as categoriaService from '../services/categorias.services.js';
import { paramId, naoEncontrado } from './helpers.js';

export const listar = async (req, res) => res.json(await categoriaService.listarCategorias());

export const buscarPorId = async (req, res) => {
  const categoria = await categoriaService.buscarCategoriaPorId(paramId(req));
  if (!categoria) return naoEncontrado(res, 'Categoria não encontrada.');
  res.json(categoria);
};

export const criar = async (req, res) => {
  const { nome } = req.body;
  if (!nome) return res.status(400).json({ erro: 'O nome da categoria é obrigatório.' });
  res.status(201).json(await categoriaService.criarCategoria(nome));
};

export const atualizar = async (req, res) => {
  const categoria = await categoriaService.atualizarCategoria(paramId(req), req.body);
  if (!categoria) return naoEncontrado(res, 'Categoria não encontrada.');
  res.json({ mensagem: 'Categoria atualizada com sucesso.', categoria });
};

export const excluir = async (req, res) => {
  try {
    const sucesso = await categoriaService.excluirCategoria(paramId(req));
    if (!sucesso) return naoEncontrado(res, 'Categoria não encontrada.');
    res.json({ mensagem: 'Categoria excluída com sucesso.' });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
};
