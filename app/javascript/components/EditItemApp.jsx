import { useEffect, useState } from "react"
import { Turbo } from "@hotwired/turbo-rails"

function csrfToken() {
  return document.querySelector("meta[name='csrf-token']")?.content
}

export default function EditItemApp({ itemId }) {
  const isNew = !itemId
  const [form, setForm] = useState(
    isNew ? { name: "", description: "", price: "", deleted: false } : null
  )
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (isNew) return
    const controller = new AbortController()

    async function load() {
      try {
        const response = await fetch(`/items/${itemId}.json`, {
          headers: { Accept: "application/json" },
          signal: controller.signal
        })
        if (!response.ok) throw new Error(`Request failed (${response.status})`)
        const item = await response.json()
        setForm({
          name: item.name || "",
          description: item.description || "",
          price: item.price ?? "",
          deleted: Boolean(item.deleted)
        })
      } catch (e) {
        if (e.name !== "AbortError") setError(e.message)
      }
    }

    load()
    return () => controller.abort()
  }, [itemId, isNew])

  function handleChange(e) {
    const { name, type, value, checked } = e.target
    setForm({ ...form, [name]: type === "checkbox" ? checked : value })
  }

  // Expected backend contract: PATCH /items/:id (edit) or POST /items (new) with
  // { item: { name, description, price, deleted } }, responding 2xx on success
  // or non-2xx with JSON { error: "..." } on failure.
  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    try {
      const response = await fetch(isNew ? "/items" : `/items/${itemId}`, {
        method: isNew ? "POST" : "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-CSRF-Token": csrfToken()
        },
        body: JSON.stringify({ item: form })
      })

      if (!response.ok) {
        const body = await response.json().catch(() => ({}))
        throw new Error(body.error || `Update failed (${response.status})`)
      }

      Turbo.visit("/items")
    } catch (e) {
      setError(e.message)
      setSaving(false)
    }
  }

  if (!form) {
    return <p className={`items-status${error ? " alert" : ""}`}>{error || "Loading..."}</p>
  }

  return (
    <form onSubmit={handleSubmit} className="user-form">
      <div className="field">
        <label htmlFor="name">Name</label>
        <input id="name" name="name" value={form.name} onChange={handleChange} required />
      </div>

      <div className="field">
        <label htmlFor="description">Description</label>
        <textarea id="description" name="description" rows="4" value={form.description} onChange={handleChange} />
      </div>

      <div className="field">
        <label htmlFor="price">Price</label>
        <input
          id="price"
          name="price"
          type="number"
          min="0"
          step="0.01"
          value={form.price}
          onChange={handleChange}
          required
        />
      </div>

      <div className="field">
        <label htmlFor="deleted">
          <input id="deleted" name="deleted" type="checkbox" checked={form.deleted} onChange={handleChange} />
          {" "}Deleted
        </label>
      </div>

      <p className={`items-status${error ? " alert" : ""}`}>{error}</p>

      <button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
      <a href="/items" className="cancel-link">Cancel</a>
    </form>
  )
}
