import { useEffect, useState } from "react"
import { Turbo } from "@hotwired/turbo-rails"

const ROLES = ["user", "admin"]

function csrfToken() {
  return document.querySelector("meta[name='csrf-token']")?.content
}

export default function EditUserApp({ userId }) {
  const isNew = !userId
  const [form, setForm] = useState(
    isNew
      ? { first_name: "", last_name: "", email: "", role: "user", password: "", deleted: false }
      : null
  )
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (isNew) return
    const controller = new AbortController()

    async function load() {
      try {
        const response = await fetch(`/users/${userId}.json`, {
          headers: { Accept: "application/json" },
          signal: controller.signal
        })
        if (!response.ok) throw new Error(`Request failed (${response.status})`)
        const user = await response.json()
        setForm({
          first_name: user.first_name || "",
          last_name: user.last_name || "",
          email: user.email || "",
          role: user.role || "user",
          deleted: Boolean(user.deleted),
          password: ""
        })
      } catch (e) {
        if (e.name !== "AbortError") setError(e.message)
      }
    }

    load()
    return () => controller.abort()
  }, [userId, isNew])

  function handleChange(e) {
    const { name, type, value, checked } = e.target
    setForm({ ...form, [name]: type === "checkbox" ? checked : value })
  }

  // Expected backend contract: PATCH /users/:id (edit) or POST /users/create (new) with
  // { user: { ... } }, responding 2xx on success or non-2xx with JSON { error: "..." } on failure.
  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    // A blank password means "keep the current one" when editing
    const { password, ...rest } = form
    const user = password ? { ...rest, password } : rest

    try {
      const response = await fetch(isNew ? "/users/create" : `/users/${userId}`, {
        method: isNew ? "POST" : "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-CSRF-Token": csrfToken()
        },
        body: JSON.stringify({ user })
      })

      if (!response.ok) {
        const body = await response.json().catch(() => ({}))
        throw new Error(body.error || `${isNew ? "Create" : "Update"} failed (${response.status})`)
      }

      Turbo.visit("/users")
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
        <label htmlFor="first_name">First name</label>
        <input id="first_name" name="first_name" value={form.first_name} onChange={handleChange} required />
      </div>

      <div className="field">
        <label htmlFor="last_name">Last name</label>
        <input id="last_name" name="last_name" value={form.last_name} onChange={handleChange} required />
      </div>

      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
      </div>

      <div className="field">
        <label htmlFor="role">Role</label>
        <select id="role" name="role" value={form.role} onChange={handleChange}>
          {ROLES.map((role) => (
            <option key={role} value={role}>{role}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="password">{isNew ? "Password" : "New password"}</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder={isNew ? "" : "Leave blank to keep current"}
          required={isNew}
          value={form.password}
          onChange={handleChange}
        />
      </div>

      <div className="field">
        <label htmlFor="deleted">
          <input id="deleted" name="deleted" type="checkbox" checked={form.deleted} onChange={handleChange} />
          {" "}Deleted
        </label>
      </div>

      <p className={`items-status${error ? " alert" : ""}`}>{error}</p>

      <button type="submit" disabled={saving}>{saving ? "Saving..." : isNew ? "Create" : "Save"}</button>
      <a href="/users" className="cancel-link">Cancel</a>
    </form>
  )
}
