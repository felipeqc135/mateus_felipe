// Ajudantes usados por todos os controllers: id da rota (agora o ObjectId do
// MongoDB, uma string de 24 caracteres hex) e resposta 404.
export const paramId = (req) => req.params.id;
export const naoEncontrado = (res, mensagem) => res.status(404).json({ erro: mensagem });
