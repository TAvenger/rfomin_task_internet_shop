export default function Cart({
  lines,
  maxQuantity,
  checkoutState,
  onQuantityChange,
  onRemove,
  onCheckout
}) {
  const total = lines.reduce((sum, { item, quantity }) => sum + Number(item.price) * quantity, 0)
  const processing = checkoutState.status === "processing"

  return (
    <section className="cart">
      <h2>Cart</h2>

      {lines.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <table className="items-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Subtotal</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {lines.map(({ item, quantity }) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{Number(item.price).toFixed(2)}</td>
                  <td>
                    <input
                      type="number"
                      min="1"
                      max={maxQuantity}
                      value={quantity}
                      disabled={processing}
                      onChange={(e) => {
                        const value = parseInt(e.target.value, 10)
                        if (!Number.isNaN(value)) onQuantityChange(item.id, value)
                      }}
                      aria-label={`Cart quantity of ${item.name}`}
                    />
                  </td>
                  <td>{(Number(item.price) * quantity).toFixed(2)}</td>
                  <td>
                    <button type="button" disabled={processing} onClick={() => onRemove(item.id)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="3"><strong>Total</strong></td>
                <td><strong>{total.toFixed(2)}</strong></td>
                <td></td>
              </tr>
            </tfoot>
          </table>

          <button type="button" disabled={processing} onClick={onCheckout}>
            {processing ? "Processing..." : "Checkout"}
          </button>
        </>
      )}

      <p className={`cart-status ${checkoutState.status}`}>{checkoutState.message}</p>
    </section>
  )
}
