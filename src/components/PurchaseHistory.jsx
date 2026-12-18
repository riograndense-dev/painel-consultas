import { useState } from 'react'
import { PackageOpen, ShoppingBasket } from 'lucide-react'

function parseApiDate(value) {
  if (!value) return null
  const parsed = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function formatDate(value) {
  const parsed = parseApiDate(value)
  return parsed ? parsed.toLocaleDateString('pt-BR') : '—'
}

function currency(value) {
  if (value === null || value === undefined || value === '') return '—'
  const amount = Number(value)
  return Number.isFinite(amount)
    ? amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
    : '—'
}

function PurchaseItems({ items }) {
  if (!items?.length) return <p className="wallet-products-empty">A API não retornou produtos para esta compra.</p>
  return (
    <div className="wallet-product-grid">
      {items.map((item, index) => {
        const quantity = item.quantidade === null || item.quantidade === undefined
          ? null
          : Number(item.quantidade).toLocaleString('pt-BR', { maximumFractionDigits: 3 })
        return (
          <div className="wallet-product-card" key={`${item.codigo_produto ?? item.descricao ?? 'item'}-${index}`}>
            <div className="wallet-product-image">
              {item.codigo_produto ? <span className="wallet-product-code">#{item.codigo_produto}</span> : null}
              {item.imagem ? <img src={item.imagem} alt={item.descricao ?? 'Produto comprado'} loading="lazy" /> : <span className="wallet-product-image-empty"><PackageOpen size={24} /><small>Sem imagem</small></span>}
            </div>
            <div className="wallet-product-info">
              <strong>{item.descricao ?? `Produto ${index + 1}`}</strong>
              <span className="wallet-product-package">{item.embalagem || item.unidade || 'Embalagem não informada'}</span>
              <div className="wallet-product-metrics">
                <span><small>Quantidade</small><strong>{quantity !== null ? `${quantity} ${item.unidade || 'un.'}` : '—'}</strong></span>
                <span><small>Preço unit.</small><strong>{currency(item.preco_unitario)}</strong></span>
                <span><small>Total</small><strong>{currency(item.valor)}</strong></span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/** Seletor das últimas compras com resumo e itens da compra escolhida. */
export function PurchaseHistory({ purchases, idPrefix = 'purchase' }) {
  const [activeIndex, setActiveIndex] = useState(0)
  if (!purchases?.length) return null
  const index = Math.min(activeIndex, purchases.length - 1)
  const purchase = purchases[index]

  return (
    <div className="purchase-history">
      <div className="wallet-products-heading">
        <small><ShoppingBasket size={15} aria-hidden="true" /> {purchases.length === 1 ? 'Última compra' : `Últimas ${purchases.length} compras`}</small>
        <span>{purchase.itens?.length ?? 0} produto(s)</span>
      </div>
      {purchases.length > 1 ? (
        <div className="purchase-tabs" role="tablist" aria-label="Últimas compras">
          {purchases.map((entry, entryIndex) => (
            <button
              key={entry.numped ?? entryIndex}
              type="button"
              role="tab"
              id={`${idPrefix}-tab-${entryIndex}`}
              aria-selected={entryIndex === index}
              aria-controls={`${idPrefix}-panel`}
              className={entryIndex === index ? 'active' : ''}
              onClick={() => setActiveIndex(entryIndex)}
            >
              <strong>{formatDate(entry.data)}</strong>
              <small>{currency(entry.valor_total)}</small>
            </button>
          ))}
        </div>
      ) : null}
      <div id={`${idPrefix}-panel`} role={purchases.length > 1 ? 'tabpanel' : undefined} aria-labelledby={purchases.length > 1 ? `${idPrefix}-tab-${index}` : undefined}>
        <div className="update-purchase-summary">
          <div><small>Pedido</small><strong>{purchase.numped ? `#${purchase.numped}` : 'Não informado'}</strong></div>
          <div><small>Data</small><strong>{formatDate(purchase.data)}</strong></div>
          <div><small>Valor total</small><strong>{currency(purchase.valor_total)}</strong></div>
          <div><small>Filial</small><strong>{purchase.filial ?? 'Não informada'}</strong></div>
        </div>
        <div className="wallet-products">
          <PurchaseItems items={purchase.itens} />
        </div>
      </div>
    </div>
  )
}
