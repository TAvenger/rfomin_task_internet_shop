import "@hotwired/turbo-rails"
import { createRoot } from "react-dom/client"
import ItemsApp from "./components/ItemsApp"
import OrdersApp from "./components/OrdersApp"
import EditItemApp from "./components/EditItemApp"
import UsersApp from "./components/UsersApp"
import EditUserApp from "./components/EditUserApp"

const apps = [
  { id: "items-app", Component: ItemsApp },
  { id: "orders-app", Component: OrdersApp },
  { id: "edit-item-app", Component: EditItemApp },
  { id: "users-app", Component: UsersApp },
  { id: "edit-user-app", Component: EditUserApp }
]

let roots = []

function mountApps() {
  apps.forEach(({ id, Component }) => {
    const el = document.getElementById(id)
    if (!el) return
    const root = createRoot(el)
    root.render(<Component {...el.dataset} />)
    roots.push(root)
  })
}

function unmountApps() {
  roots.forEach((root) => root.unmount())
  roots = []
}

document.addEventListener("turbo:load", mountApps)
document.addEventListener("turbo:before-cache", unmountApps)
