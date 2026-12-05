import { produtosModel } from '../models/produtos.model.js';
import { vendasModel } from '../models/vendas.model.js';

export const listarVendas = () => vendasModel.buscarTodas();
export const buscarVendaPorId = (id) => vendasModel.buscarPorId(id);

export const criarVenda = async (itens) => {
  // Valida tudo antes de baixar o estoque, para não vender pela metade.
  for (const item of itens) {
    if (!item.produtoId || !Number.isInteger(Number(item.quantidade)) || Number(item.quantidade) <= 0) {
      throw new Error('A quantidade de cada item deve ser maior que zero.');
    }
    const prod = await produtosModel.buscarPorId(item.produtoId);
    if (!prod) throw new Error(`Produto de ID ${item.produtoId} não encontrado.`);
    if (prod.quantidadeEstoque < item.quantidade) throw new Error(`Estoque insuficiente para o produto: ${prod.nome}. Disponível: ${prod.quantidadeEstoque}`);
  }
  // Baixa o estoque de forma atômica, item por item: o Mongo só desconta se
  // ainda houver estoque naquele instante. Se algum item falhar (outra venda
  // passou na frente), devolve o que já foi baixado e cancela a venda inteira.
  let valorTotal = 0;
  const itensVenda = [];
  const baixados = [];
  try {
    for (const item of itens) {
      const quantidade = parseInt(item.quantidade);
      const prod = await produtosModel.buscarPorId(item.produtoId);
      const atualizado = await produtosModel.baixarEstoque(prod.id, quantidade);
      if (!atualizado) throw new Error(`Estoque insuficiente para o produto: ${prod.nome}. Disponível: ${prod.quantidadeEstoque}`);
      baixados.push({ id: prod.id, quantidade });
      const subtotal = prod.preco * quantidade;
      valorTotal += subtotal;
      itensVenda.push({ produtoId: prod.id, nome: prod.nome, quantidade, precoUnitario: prod.preco, subtotal });
    }
  } catch (err) {
    for (const b of baixados) await produtosModel.inc(b.id, { quantidadeEstoque: b.quantidade });
    throw err;
  }
  return vendasModel.inserir({ data: new Date().toISOString(), valorTotal, status: 'CONCLUIDA', itens: itensVenda });
};

export const cancelarVenda = async (vendaId) => {
  const venda = await buscarVendaPorId(vendaId);
  if (!venda) return { erro: 'Venda não encontrada.', status: 404 };
  if (venda.status === 'CANCELADA') return { erro: 'Esta venda já se encontra cancelada.', status: 400 };
  // RN02: o cancelamento só é permitido no mesmo dia da venda.
  if (new Date(venda.data).toDateString() !== new Date().toDateString()) {
    return { erro: 'RN02: O cancelamento só é permitido no mesmo dia em que a venda foi realizada.', status: 400 };
  }
  for (const item of venda.itens) {
    await produtosModel.inc(item.produtoId, { quantidadeEstoque: item.quantidade });
  }
  await vendasModel.atualizar(venda.id, { status: 'CANCELADA' });
  return { venda: await buscarVendaPorId(vendaId) };
};

export const relatorioVendas = async () => {
  const vendas = await vendasModel.buscarTodas();
  const vendasConcluidas = vendas.filter(v => v.status === 'CONCLUIDA');
  return {
    totalVendasRealizadas: vendasConcluidas.length,
    faturamentoTotal: vendasConcluidas.reduce((acc, v) => acc + v.valorTotal, 0),
    vendas: vendasConcluidas
  };
};

export const relatorioEstoqueBaixo = async () => {
  const produtos = await produtosModel.buscarTodas();
  const itens = produtos
    .filter(p => p.quantidadeEstoque <= p.estoqueMinimo)
    .map(p => ({ id: p.id, nome: p.nome, quantidadeEstoque: p.quantidadeEstoque, estoqueMinimo: p.estoqueMinimo,
      status: p.quantidadeEstoque === 0 ? 'CRÍTICO (SEM ESTOQUE)' : 'BAIXO' }));
  return { totalItensNecessitamReposicao: itens.length, itens };
};
