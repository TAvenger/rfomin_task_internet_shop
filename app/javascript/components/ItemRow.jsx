import { useState } from "react"

export default function ItemRow({ item, maxQuantity, isAdmin, onAdd }) {
  const [quantity, setQuantity] = useState(1)

  function handleChange(e) {
    const value = parseInt(e.target.value, 10)
    setQuantity(Number.isNaN(value) ? 1 : Math.min(Math.max(value, 1), maxQuantity))
  }

  return (
    <tr>
      <td>{item.name}</td>
      <td>{item.description}</td>
      <td>{Number(item.price).toFixed(2)}</td>
      <td>
        <input
          type="number"
          min="1"
          max={maxQuantity}
          value={quantity}
          onChange={handleChange}
          aria-label={`Quantity of ${item.name}`}
        />
      </td>
      {isAdmin && <td>{item.deleted ? "Yes" : "No"}</td>}
      <td>
        <button type="button" disabled={item.deleted} onClick={() => onAdd(item, quantity)}>
          Add to cart
        </button>
        {isAdmin && (
          <a href={`/items/${item.id}/edit`} className="cancel-link">Edit</a>
        )}
      </td>
    </tr>
  )
}
