export const MAX_PURCHASES = 3

/**
 * As últimas compras do cliente, da mais recente para a mais antiga.
 * Usa `ultimas_compras` (até 3 pedidos não cancelados) e, se a API não
 * mandar esse campo, cai para `ultima_compra`.
 */
export function recentPurchases(source) {
  if (!source) return []
  if (Array.isArray(source.ultimas_compras)) return source.ultimas_compras.slice(0, MAX_PURCHASES)
  return source.ultima_compra ? [source.ultima_compra] : []
}
