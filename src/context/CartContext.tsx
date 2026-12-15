import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type CartItem = {
  key: string
  productId: number
  name: string
  category: string
  image: string
  price: number
  size: string
  material: string
  qty: number
}

type CartContextValue = {
  items: CartItem[]
  count: number
  subtotal: number
  gst: number
  total: number
  addItem: (item: Omit<CartItem, 'key' | 'qty'> & { qty?: number }) => void
  updateQty: (key: string, qty: number) => void
  removeItem: (key: string) => void
  clearCart: () => void
}

const STORAGE_KEY = 'uj_cart_v1'
const GST_RATE = 0.03

const CartContext = createContext<CartContextValue | null>(null)

function makeKey(productId: number, size: string, material: string) {
  return `${productId}::${size}::${material}`
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? (JSON.parse(raw) as CartItem[]) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const value = useMemo<CartContextValue>(() => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)
    const gst = Math.round(subtotal * GST_RATE * 100) / 100
    const total = Math.round((subtotal + gst) * 100) / 100
    const count = items.reduce((sum, item) => sum + item.qty, 0)

    return {
      items,
      count,
      subtotal,
      gst,
      total,
      addItem(item) {
        const key = makeKey(item.productId, item.size, item.material)
        const qty = item.qty || 1
        setItems((prev) => {
          const existing = prev.find((row) => row.key === key)
          if (existing) {
            return prev.map((row) =>
              row.key === key ? { ...row, qty: row.qty + qty } : row,
            )
          }
          return [...prev, { ...item, key, qty }]
        })
      },
      updateQty(key, qty) {
        setItems((prev) =>
          prev
            .map((row) => (row.key === key ? { ...row, qty } : row))
            .filter((row) => row.qty > 0),
        )
      },
      removeItem(key) {
        setItems((prev) => prev.filter((row) => row.key !== key))
      },
      clearCart() {
        setItems([])
      },
    }
  }, [items])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
