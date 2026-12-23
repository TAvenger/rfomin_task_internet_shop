import { useEffect, useMemo, useState } from "react"
import ItemRow from "./ItemRow"
import Cart from "./Cart"

const MAX_QUANTITY = 99

function csrfToken() {
  return document.querySelector("meta[name='csrf-token']")?.content
}

export default function ItemsApp({ admin }) {
  const isAdmin = admin === "true"
  const [query, setQuery] = useState("")
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // { [itemId]: { item, quantity } }
  const [cart, setCart] = useState({})
  const [checkoutState, setCheckoutState] = useState({ status: "idle", message: "" })

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const response = await fetch(`/items.json?q=${encodeURIComponent(query)}`, {
          headers: { Accept: "application/json" },
          signal: controller.signal
        })
        if (!response.ok) throw new Error(`Request failed (${response.status})`)
        setItems(await response.json())
        setError(null)
      } catch (e) {
        if (e.name !== "AbortError") setError(e.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 250)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  const lines = useMemo(() => Object.values(cart), [cart])

  function addToCart(item, quantity) {
    setCheckoutState({ status: "idle", message: "" })
    setCart((current) => {
      const existing = current[item.id]
      const total = Math.min((existing?.quantity || 0) + quantity, MAX_QUANTITY)
      return { ...current, [item.id]: { item, quantity: total } }
    })
  }

  function updateQuantity(itemId, quantity) {
    setCart((current) => ({
      ...current,
      [itemId]: { ...current[itemId], quantity: Math.min(Math.max(quantity, 1), MAX_QUANTITY) }
    }))
  }

  function removeFromCart(itemId) {
    setCart((current) => {
      const { [itemId]: _removed, ...rest } = current
      return rest
    })
  }

  // Expected backend contract: POST /orders with
  // { items: [{ item_id, quantity }] }, responding 2xx on success or
  // non-2xx with JSON { error: "..." } on failure.
  async function checkout() {
    setCheckoutState({ status: "processing", message: "" })
    try {
      const response = await fetch("/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-CSRF-Token": csrfToken()
        },
        body: JSON.stringify({
          items: lines.map(({ item, quantity }) => ({ item_id: item.id, quantity }))
        })
      })

      if (!response.ok) {
        const body = await response.json().catch(() => ({}))
        throw new Error(body.error || `Payment failed (${response.status})`)
      }

      setCart({})
      setCheckoutState({ status: "success", message: "Thank you! Your order has been paid." })
    } catch (e) {
      setCheckoutState({ status: "error", message: e.message })
    }
  }

  return (
    <div>
      <input
        type="search"
        placeholder="Search items..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <p className={`items-status${error ? " alert" : ""}`}>
        {error || (loading ? "Loading..." : items.length === 0 ? "No items found." : "")}
      </p>

      {items.length > 0 && (
        <table className="items-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Price</th>
              <th>Quantity</th>
              {isAdmin && <th>Deleted</th>}
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <ItemRow key={item.id} item={item} maxQuantity={MAX_QUANTITY} isAdmin={isAdmin} onAdd={addToCart} />
            ))}
          </tbody>
        </table>
      )}

      <Cart
        lines={lines}
        maxQuantity={MAX_QUANTITY}
        checkoutState={checkoutState}
        onQuantityChange={updateQuantity}
        onRemove={removeFromCart}
        onCheckout={checkout}
      />
    </div>
  )
}
