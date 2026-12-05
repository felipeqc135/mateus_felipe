// Ajudantes usados por todos os controllers: id numérico da rota e resposta 404.
export const paramId = (req) => parseInt(req.params.id);
export const naoEncontrado = (res, mensagem) => res.status(404).json({ erro: mensagem });
