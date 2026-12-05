import * as vendaService from '../services/vendas.services.js';

export const vendas = async (req, res) => {
  res.json(await vendaService.relatorioVendas());
};

export const estoqueBaixo = async (req, res) => {
  res.json(await vendaService.relatorioEstoqueBaixo());
};
