import * as vendaService from '../services/vendas.services.js';
import { paramId, naoEncontrado } from './helpers.js';

export const listar = async (req, res) => res.json(await vendaService.listarVendas());

export const buscarPorId = async (req, res) => {
  const venda = await vendaService.buscarVendaPorId(paramId(req));
  if (!venda) return naoEncontrado(res, 'Venda não encontrada.');
  res.json(venda);
};

export const criar = async (req, res) => {
  const { itens } = req.body;
  if (!itens || !Array.isArray(itens) || itens.length === 0) {
    return res.status(400).json({ erro: 'A venda deve possuir ao menos um item.' });
  }
  try {
    const venda = await vendaService.criarVenda(itens);
    res.status(201).json({ mensagem: 'Venda realizada com sucesso!', venda });
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
};

export const cancelar = async (req, res) => {
  const resultado = await vendaService.cancelarVenda(paramId(req));
  if (resultado.erro) return res.status(resultado.status).json({ erro: resultado.erro });
  res.json({ mensagem: 'Venda cancelada com sucesso. Itens devolvidos ao estoque.', venda: resultado.venda });
};
