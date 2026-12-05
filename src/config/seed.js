// Seed: na primeira subida, quando o banco está vazio, cria os dados de exemplo
// que antes viviam nos arrays em memória (3 categorias, 2 fornecedores, 3 produtos
// e 1 venda). Se a coleção já tem dados, não mexe em nada — nada é duplicado.
import { categoriasModel } from '../models/categorias.model.js';
import { fornecedoresModel } from '../models/fornecedores.model.js';
import { produtosModel } from '../models/produtos.model.js';
import { vendasModel } from '../models/vendas.model.js';

export async function seedBanco() {
  let categorias = await categoriasModel.buscarTodas();
  if (categorias.length === 0) {
    await categoriasModel.inserir({ nome: 'Bebidas' });
    await categoriasModel.inserir({ nome: 'Alimentos' });
    await categoriasModel.inserir({ nome: 'Limpeza' });
    categorias = await categoriasModel.buscarTodas();
  }
  const categoriaPorNome = Object.fromEntries(categorias.map(c => [c.nome, c.id]));

  let fornecedores = await fornecedoresModel.buscarTodas();
  if (fornecedores.length === 0) {
    await fornecedoresModel.inserir({ nome: 'Distribuidora Silva', cnpj: '12.345.678/0001-90', telefone: '11999998888', email: 'contato@silva.com' });
    await fornecedoresModel.inserir({ nome: 'Atacadista Central', cnpj: '98.765.432/0001-10', telefone: '11888887777', email: 'vendas@central.com' });
    fornecedores = await fornecedoresModel.buscarTodas();
  }
  const fornecedorPorNome = Object.fromEntries(fornecedores.map(f => [f.nome, f.id]));

  let produtos = await produtosModel.buscarTodas();
  if (produtos.length === 0) {
    await produtosModel.inserir({ nome: 'Café 500g', categoriaId: categoriaPorNome['Alimentos'], preco: 18.50, quantidadeEstoque: 20, estoqueMinimo: 5, fornecedorId: fornecedorPorNome['Distribuidora Silva'] });
    await produtosModel.inserir({ nome: 'Refrigerante 2L', categoriaId: categoriaPorNome['Bebidas'], preco: 8.00, quantidadeEstoque: 3, estoqueMinimo: 10, fornecedorId: fornecedorPorNome['Atacadista Central'] });
    await produtosModel.inserir({ nome: 'Detergente 500ml', categoriaId: categoriaPorNome['Limpeza'], preco: 3.20, quantidadeEstoque: 15, estoqueMinimo: 8, fornecedorId: fornecedorPorNome['Distribuidora Silva'] });
    produtos = await produtosModel.buscarTodas();
  }

  const vendas = await vendasModel.buscarTodas();
  if (vendas.length === 0) {
    const cafe = produtos.find(p => p.nome === 'Café 500g');
    await vendasModel.inserir({
      data: new Date().toISOString(), valorTotal: 37.00, status: 'CONCLUIDA',
      itens: [{ produtoId: cafe.id, nome: 'Café 500g', quantidade: 2, precoUnitario: 18.50, subtotal: 37.00 }]
    });
  }
}
