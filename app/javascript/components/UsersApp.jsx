import { useEffect, useState } from "react"

export default function UsersApp() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const response = await fetch("/users.json", {
          headers: { Accept: "application/json" },
          signal: controller.signal
        })
        if (!response.ok) throw new Error(`Request failed (${response.status})`)
        setUsers(await response.json())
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
        {error || (loading ? "Loading..." : users.length === 0 ? "No users found." : "")}
      </p>

      {users.length > 0 && (
        <table className="items-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>First name</th>
              <th>Last name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Deleted</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.first_name}</td>
                <td>{user.last_name}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>{user.deleted ? "Yes" : ""}</td>
                <td>
                  <a href={`/users/${user.id}/edit`}>Edit</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
