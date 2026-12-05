import { categoriasModel } from '../models/categorias.model.js';
import { produtosModel } from '../models/produtos.model.js';

export const listarCategorias = () => categoriasModel.buscarTodas();

export const buscarCategoriaPorId = (id) => categoriasModel.buscarPorId(id);

export const criarCategoria = (nome) => categoriasModel.inserir({ nome });

export const atualizarCategoria = async (id, dados) => {
  const categoria = await buscarCategoriaPorId(id);
  if (!categoria) return null;
  if (dados.nome) await categoriasModel.atualizar(id, { nome: dados.nome });
  return buscarCategoriaPorId(id);
};

export const excluirCategoria = async (id) => {
  const produtos = await produtosModel.buscarTodas();
  if (produtos.some(p => String(p.categoriaId) === String(id))) throw new Error('Não é possível excluir categoria associada a produtos vinculados.');
  return categoriasModel.remover(id);
};
