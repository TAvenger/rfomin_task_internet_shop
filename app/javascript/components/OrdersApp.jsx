import { useEffect, useState } from "react"

function formatMoney(value) {
  return Number(value).toFixed(2)
}

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : ""
}

function OrderRow({ order }) {
  const [open, setOpen] = useState(false)
  const lines = order.items || []

  return (
    <>
      <tr>
        <td>#{order.id}</td>
        <td>{formatDate(order.created_at)}</td>
        <td>{formatMoney(order.amount)}</td>
        <td>
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? "Hide details" : "Show details"}
          </button>
        </td>
      </tr>
      {open && (
        <tr className="order-details">
          <td colSpan="4">
            {lines.length === 0 ? (
              <p>No details available.</p>
            ) : (
              <table className="items-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map((line, index) => (
                    <tr key={line.item_id ?? index}>
                      <td>{line.name}</td>
                      <td>{formatMoney(line.price)}</td>
                      <td>{line.quantity}</td>
                      <td>{formatMoney(line.price * line.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </td>
        </tr>
      )}
    </>
  )
}

export default function OrdersApp() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const response = await fetch("/orders.json", {
          headers: { Accept: "application/json" },
          signal: controller.signal
        })
        if (!response.ok) throw new Error(`Request failed (${response.status})`)
        setOrders(await response.json())
        setError(null)
      } catch (e) {
        if (e.name !== "AbortError") setError(e.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()
    return () => controller.abort()
  }, [])

  return (
    <div>
      <p className={`items-status${error ? " alert" : ""}`}>
        {error || (loading ? "Loading..." : orders.length === 0 ? "You have no orders yet." : "")}
      </p>

      {orders.length > 0 && (
        <table className="items-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Date</th>
              <th>Amount</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
