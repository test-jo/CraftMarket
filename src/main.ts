import { createClient } from '@supabase/supabase-js'
import './style.css'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const app = document.querySelector<HTMLDivElement>('#app')!

if (!supabaseUrl || !supabaseKey) {
  app.innerHTML = `
    <main class="page">
      <h1>CraftMarket</h1>
      <p>Bitte trage zuerst deine Supabase-Zugangsdaten in die .env-Datei ein.</p>
    </main>
  `
  throw new Error('Supabase-Konfiguration fehlt.')
}

const supabase = createClient(supabaseUrl, supabaseKey)

type Product = {
  id: string
  name: string
  description: string
  category: string
  price: number
  currency: 'Money' | 'EUR'
  image_emoji: string
  active: boolean
}

type CartItem = {
  product: Product
  quantity: number
}

type Order = {
  id: string
  order_number: string
  first_name: string
  minecraft_name: string
  message: string | null
  currency: string
  total: number
  status: string
  created_at: string
}

const state = {
  products: [] as Product[],
  cart: [] as CartItem[],
  search: '',
  category: 'Alle',
  currency: 'Alle',
  currentPath: window.location.pathname,
}

const money = (value: number, currency: string) => {
  if (currency === 'EUR') {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
    }).format(value)
  }

  return `${Number(value).toLocaleString('de-DE')} Money`
}

const escapeHtml = (value: unknown) =>
  String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  })[char]!)

const date = (value: string) =>
  new Date(value).toLocaleString('de-DE', {
    dateStyle: 'short',
    timeStyle: 'short',
  })

function navigate(path: string) {
  history.pushState({}, '', path)
  state.currentPath = path
  render()
}

window.addEventListener('popstate', () => {
  state.currentPath = window.location.pathname
  render()
})

function setTitle(title: string) {
  document.title = `${title} | CraftMarket`
}

function header() {
  return `
    <header class="topbar">
      <a class="brand" href="/" data-route="/">
        <span class="brand-icon">◆</span>
        CraftMarket
      </a>

      <nav class="navigation">
        <a href="/" data-route="/">Shop</a>
        <a href="/mitarbeiter" data-route="/mitarbeiter">Mitarbeiter</a>
        <a href="/admin" data-route="/admin">Admin</a>
      </nav>

      <button class="cart-button" id="open-cart">
        Warenkorb <span>${state.cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
      </button>
    </header>
  `
}

function bindNavigation() {
  document.querySelectorAll<HTMLElement>('[data-route]').forEach((element) => {
    element.addEventListener('click', (event) => {
      event.preventDefault()
      navigate(element.dataset.route || '/')
    })
  })

  document.querySelector('#open-cart')?.addEventListener('click', openCart)
}

function renderShop() {
  setTitle('Shop')

  const categories = [
    'Alle',
    ...new Set(state.products.map((product) => product.category).filter(Boolean)),
  ]

  const filtered = state.products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(state.search.toLowerCase()) ||
      product.description.toLowerCase().includes(state.search.toLowerCase())

    const matchesCategory =
      state.category === 'Alle' || product.category === state.category

    const matchesCurrency =
      state.currency === 'Alle' || product.currency === state.currency

    return matchesSearch && matchesCategory && matchesCurrency
  })

  app.innerHTML = `
    ${header()}

    <main class="page">
      <section class="hero">
        <div>
          <span class="eyebrow">DER COMMUNITY-MARKTPLATZ</span>
          <h1>Dein Marktplatz für<br><span>Minecraft.</span></h1>
          <p>Entdecke Angebote, Items und besondere Produkte für dein Spielerlebnis.</p>
          <a class="primary-button" href="#products">Produkte entdecken</a>
        </div>
        <div class="hero-art">⛏️</div>
      </section>

      <section class="shop-section" id="products">
        <div class="section-heading">
          <div>
            <span class="eyebrow">UNSER SORTIMENT</span>
            <h2>Alle Produkte</h2>
          </div>
          <span class="muted">${filtered.length} Produkte</span>
        </div>

        <div class="filters">
          <input id="search" type="search" placeholder="Produkte suchen..." value="${escapeHtml(state.search)}">
          <select id="category">
            ${categories.map((category) => `
              <option value="${escapeHtml(category)}" ${state.category === category ? 'selected' : ''}>
                ${escapeHtml(category)}
              </option>
            `).join('')}
          </select>
          <select id="currency">
            <option value="Alle" ${state.currency === 'Alle' ? 'selected' : ''}>Alle Währungen</option>
            <option value="Money" ${state.currency === 'Money' ? 'selected' : ''}>Money</option>
            <option value="EUR" ${state.currency === 'EUR' ? 'selected' : ''}>Euro</option>
          </select>
        </div>

        <div class="product-grid">
          ${filtered.length ? filtered.map((product) => `
            <article class="product-card">
              <div class="product-image">${escapeHtml(product.image_emoji || '📦')}</div>
              <div class="product-info">
                <span class="product-category">${escapeHtml(product.category)}</span>
                <h3>${escapeHtml(product.name)}</h3>
                <p>${escapeHtml(product.description)}</p>
                <div class="product-bottom">
                  <strong>${money(product.price, product.currency)}</strong>
                  <button class="small-button" data-add="${product.id}">Hinzufügen</button>
                </div>
              </div>
            </article>
          `).join('') : `
            <div class="empty-state">
              <h3>Keine Produkte gefunden</h3>
              <p>Versuche einen anderen Suchbegriff oder Filter.</p>
            </div>
          `}
        </div>
      </section>

      <footer class="footer">
        <strong>CraftMarket</strong>
        <span>Ein Marktplatz für die Minecraft-Community.</span>
      </footer>
    </main>
  `

  bindNavigation()

  document.querySelector<HTMLInputElement>('#search')?.addEventListener('input', (event) => {
    state.search = (event.target as HTMLInputElement).value
    renderShop()
    const search = document.querySelector<HTMLInputElement>('#search')
    search?.focus()
    search?.setSelectionRange(state.search.length, state.search.length)
  })

  document.querySelector<HTMLSelectElement>('#category')?.addEventListener('change', (event) => {
    state.category = (event.target as HTMLSelectElement).value
    renderShop()
  })

  document.querySelector<HTMLSelectElement>('#currency')?.addEventListener('change', (event) => {
    state.currency = (event.target as HTMLSelectElement).value
    renderShop()
  })

  document.querySelectorAll<HTMLButtonElement>('[data-add]').forEach((button) => {
    button.addEventListener('click', () => {
      const product = state.products.find((item) => item.id === button.dataset.add)
      if (!product) return

      const existing = state.cart.find((item) => item.product.id === product.id)

      if (existing) {
        existing.quantity += 1
      } else {
        state.cart.push({ product, quantity: 1 })
      }

      renderShop()
      showToast(`${product.name} wurde hinzugefügt.`)
    })
  })
}

function openCart() {
  const total = state.cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  )

  const currencies = new Set(state.cart.map((item) => item.product.currency))
  const mixedCurrencies = currencies.size > 1

  const overlay = document.createElement('div')
  overlay.className = 'modal-backdrop'
  overlay.innerHTML = `
    <section class="modal">
      <div class="modal-heading">
        <div>
          <span class="eyebrow">DEINE AUSWAHL</span>
          <h2>Warenkorb</h2>
        </div>
        <button class="icon-button" id="close-cart">×</button>
      </div>

      <div class="cart-items">
        ${state.cart.length ? state.cart.map((item) => `
          <div class="cart-item">
            <div class="cart-item-icon">${escapeHtml(item.product.image_emoji)}</div>
            <div class="cart-item-info">
              <strong>${escapeHtml(item.product.name)}</strong>
              <span>${money(item.product.price, item.product.currency)}</span>
            </div>
            <div class="quantity-controls">
              <button data-minus="${item.product.id}">−</button>
              <span>${item.quantity}</span>
              <button data-plus="${item.product.id}">+</button>
            </div>
          </div>
        `).join('') : '<p class="muted">Dein Warenkorb ist noch leer.</p>'}
      </div>

      ${mixedCurrencies ? `
        <p class="notice">Du hast Produkte mit unterschiedlichen Währungen ausgewählt. Bitte bestelle diese getrennt.</p>
      ` : ''}

      <div class="cart-total">
        <span>Gesamt</span>
        <strong>${state.cart.length && !mixedCurrencies ? money(total, state.cart[0].product.currency) : 'Bitte prüfen'}</strong>
      </div>

      <div class="checkout-form">
        <h3>Bestellung abschließen</h3>
        <label>Dein Vorname</label>
        <input id="customer-firstname" maxlength="60" placeholder="Vorname">
        <label>Dein Minecraft-Name</label>
        <input id="customer-minecraft" maxlength="16" placeholder="Minecraft-Name">
        <label>Nachricht (optional)</label>
        <textarea id="customer-message" maxlength="500" placeholder="Zusätzliche Informationen..."></textarea>
        <button class="primary-button full-width" id="place-order" ${!state.cart.length || mixedCurrencies ? 'disabled' : ''}>
          Bestellung absenden
        </button>
        <p class="small-muted">Die Bestellung ist zunächst eine Anfrage. Eine Zahlung wird hier nicht automatisch durchgeführt.</p>
      </div>
    </section>
  `

  document.body.appendChild(overlay)

  const close = () => overlay.remove()

  overlay.querySelector('#close-cart')?.addEventListener('click', close)
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) close()
  })

  overlay.querySelectorAll<HTMLButtonElement>('[data-minus]').forEach((button) => {
    button.addEventListener('click', () => {
      const item = state.cart.find((entry) => entry.product.id === button.dataset.minus)
      if (!item) return
      item.quantity -= 1
      if (item.quantity <= 0) {
        state.cart = state.cart.filter((entry) => entry !== item)
      }
      close()
      openCart()
    })
  })

  overlay.querySelectorAll<HTMLButtonElement>('[data-plus]').forEach((button) => {
    button.addEventListener('click', () => {
      const item = state.cart.find((entry) => entry.product.id === button.dataset.plus)
      if (!item) return
      item.quantity += 1
      close()
      openCart()
    })
  })

  overlay.querySelector('#place-order')?.addEventListener('click', async () => {
    const firstName = (overlay.querySelector<HTMLInputElement>('#customer-firstname')?.value || '').trim()
    const minecraftName = (overlay.querySelector<HTMLInputElement>('#customer-minecraft')?.value || '').trim()
    const message = (overlay.querySelector<HTMLTextAreaElement>('#customer-message')?.value || '').trim()

    if (!firstName || !minecraftName) {
      showToast('Bitte fülle deinen Vornamen und Minecraft-Namen aus.')
      return
    }

    if (!/^[A-Za-z0-9_]{3,16}$/.test(minecraftName)) {
      showToast('Bitte überprüfe deinen Minecraft-Namen.')
      return
    }

    const button = overlay.querySelector<HTMLButtonElement>('#place-order')!
    button.disabled = true
    button.textContent = 'Wird gesendet...'

    const { data, error } = await supabase.rpc('place_craftmarket_order', {
      p_first_name: firstName,
      p_minecraft_name: minecraftName,
      p_message: message,
      p_items: state.cart.map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity,
      })),
    })

    if (error) {
      console.error(error)
      button.disabled = false
      button.textContent = 'Erneut versuchen'
      showToast('Die Bestellung konnte nicht gesendet werden.')
      return
    }

    state.cart = []
    close()

    const orderNumber = data?.order_number || data?.[0]?.order_number || 'gesendet'

    showToast(`Bestellung erfolgreich! Nummer: ${orderNumber}`)
    renderShop()
  })
}

function showToast(message: string) {
  const oldToast = document.querySelector('.toast')
  oldToast?.remove()

  const toast = document.createElement('div')
  toast.className = 'toast'
  toast.textContent = message
  document.body.appendChild(toast)

  window.setTimeout(() => toast.remove(), 3500)
}

function renderLogin(portal: 'admin' | 'mitarbeiter') {
  setTitle(portal === 'admin' ? 'Admin-Login' : 'Mitarbeiter-Login')

  app.innerHTML = `
    <main class="login-page">
      <a class="brand" href="/" data-route="/">◆ CraftMarket</a>
      <section class="login-card">
        <span class="eyebrow">INTERNER BEREICH</span>
        <h1>${portal === 'admin' ? 'Admin-Portal' : 'Mitarbeiter-Portal'}</h1>
        <p class="muted">Melde dich mit deinem persönlichen Zugang an.</p>

        <form id="login-form">
          <label>E-Mail-Adresse</label>
          <input id="login-email" type="email" required placeholder="name@example.com">
          <label>Passwort</label>
          <input id="login-password" type="password" required placeholder="Passwort">
          <button class="primary-button full-width" type="submit">Anmelden</button>
          <p id="login-error" class="error-message"></p>
        </form>
        <a class="back-link" href="/" data-route="/">Zurück zum Shop</a>
      </section>
    </main>
  `

  bindNavigation()

  document.querySelector<HTMLFormElement>('#login-form')?.addEventListener('submit', async (event) => {
    event.preventDefault()

    const email = document.querySelector<HTMLInputElement>('#login-email')!.value
    const password = document.querySelector<HTMLInputElement>('#login-password')!.value
    const errorElement = document.querySelector<HTMLParagraphElement>('#login-error')!

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      errorElement.textContent = 'Anmeldung fehlgeschlagen. Bitte überprüfe deine Daten.'
      return
    }

    await renderPortal(portal)
  })
}

async function getProfile() {
  const { data: userData } = await supabase.auth.getUser()
  if (!userData.user) return null

  const { data, error } = await supabase
    .from('profiles')
    .select('id, role, display_name')
    .eq('id', userData.user.id)
    .single()

  if (error) return null
  return data
}

async function renderPortal(portal: 'admin' | 'mitarbeiter') {
  const profile = await getProfile()

  if (!profile) {
    await supabase.auth.signOut()
    renderLogin(portal)
    return
  }

  if (portal === 'admin' && profile.role !== 'admin') {
    app.innerHTML = `
      <main class="page">
        <h1>Kein Zugriff</h1>
        <p>Du besitzt keine Administratorrechte.</p>
        <button class="primary-button" id="logout">Abmelden</button>
      </main>
    `
    document.querySelector('#logout')?.addEventListener('click', logout)
    return
  }

  if (!['admin', 'employee'].includes(profile.role)) {
    await supabase.auth.signOut()
    renderLogin(portal)
    return
  }

  if (portal === 'admin') {
    await renderAdmin(profile.display_name || 'Administrator')
  } else {
    await renderEmployee(profile.display_name || 'Mitarbeiter')
  }
}

async function logout() {
  await supabase.auth.signOut()
  state.currentPath = window.location.pathname
  renderLogin(state.currentPath === '/mitarbeiter' ? 'mitarbeiter' : 'admin')
}

function portalHeader(title: string, displayName: string) {
  return `
    <header class="topbar">
      <a class="brand" href="/" data-route="/">◆ CraftMarket</a>
      <div class="portal-user">
        <span>${escapeHtml(displayName)}</span>
        <button class="small-button" id="logout">Abmelden</button>
      </div>
    </header>
    <main class="page portal-page">
      <span class="eyebrow">CRAFTMARKET INTERN</span>
      <h1>${title}</h1>
  `
}

function bindLogout() {
  document.querySelector('#logout')?.addEventListener('click', logout)
}

async function renderAdmin(displayName: string) {
  setTitle('Admin-Portal')

  const { data: products } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })

  const { data: orders } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100)

  app.innerHTML = `
    ${portalHeader('Admin-Portal', displayName)}

    <div class="admin-tabs">
      <button class="tab-button active" data-tab="products">Produkte</button>
      <button class="tab-button" data-tab="orders">Bestellungen</button>
      <button class="tab-button" data-tab="users">Mitarbeiter</button>
    </div>

    <section id="admin-content"></section>
    </main>
  `


  bindLogout()

  const content = document.querySelector<HTMLDivElement>('#admin-content')!

  function showTab(tab: string) {
    document.querySelectorAll('.tab-button').forEach((button) => {
      button.classList.toggle('active', (button as HTMLElement).dataset.tab === tab)
    })

    if (tab === 'products') {
      content.innerHTML = `
        <div class="section-heading">
          <h2>Produkte verwalten</h2>
          <button class="primary-button" id="new-product">+ Produkt erstellen</button>
        </div>

        <div class="table-wrap">
          <table>
            <thead><tr><th>Produkt</th><th>Kategorie</th><th>Preis</th><th>Status</th><th>Aktionen</th></tr></thead>
            <tbody>
              ${(products || []).map((product: Product) => `
                <tr>
                  <td>${escapeHtml(product.image_emoji)} ${escapeHtml(product.name)}</td>
                  <td>${escapeHtml(product.category)}</td>
                  <td>${money(product.price, product.currency)}</td>
                  <td>${product.active ? 'Aktiv' : 'Inaktiv'}</td>
                  <td>
                    <button class="small-button" data-edit="${product.id}">Bearbeiten</button>
                    <button class="small-button danger-button" data-delete="${product.id}">Löschen</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `

      content.querySelector('#new-product')?.addEventListener('click', () => productForm())

      content.querySelectorAll<HTMLButtonElement>('[data-edit]').forEach((button) => {
        button.addEventListener('click', () => {
          const product = (products || []).find((item: Product) => item.id === button.dataset.edit)
          if (product) productForm(product)
        })
      })

      content.querySelectorAll<HTMLButtonElement>('[data-delete]').forEach((button) => {
        button.addEventListener('click', async () => {
          if (!confirm('Möchtest du dieses Produkt wirklich löschen?')) return

          const { error } = await supabase
            .from('products')
            .delete()
            .eq('id', button.dataset.delete)

          if (error) {
            showToast('Produkt konnte nicht gelöscht werden.')
            return
          }

          showToast('Produkt gelöscht.')
          await renderAdmin(displayName)
        })
      })
    }

    if (tab === 'orders') {
      drawOrders(content, orders || [], true)
    }

    if (tab === 'users') {
      content.innerHTML = `
        <h2>Mitarbeiter verwalten</h2>
        <p>Lege neue Mitarbeiter zuerst unter Supabase unter Authentication → Users an.</p>
        <p>Füge anschließend ihre Benutzer-ID und Rolle in die Tabelle <strong>profiles</strong> ein.</p>
        <p class="small-muted">Die Benutzer-ID findest du in Supabase bei dem jeweiligen Benutzer.</p>
        <div class="notice">
          Aus Sicherheitsgründen werden Benutzerkonten nicht direkt über diese öffentliche Website erstellt.
        </div>
      `
    }
  }

  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((button) => {
    button.addEventListener('click', () => showTab(button.dataset.tab!))
  })

  function productForm(product?: Product) {
    const overlay = document.createElement('div')
    overlay.className = 'modal-backdrop'
    overlay.innerHTML = `
      <section class="modal">
        <div class="modal-heading">
          <h2>${product ? 'Produkt bearbeiten' : 'Produkt erstellen'}</h2>
          <button class="icon-button" id="close-form">×</button>
        </div>

        <form id="product-form" class="checkout-form">
          <label>Produktname</label>
          <input id="p-name" required maxlength="100" value="${escapeHtml(product?.name || '')}">
          <label>Beschreibung</label>
          <textarea id="p-description" maxlength="1000">${escapeHtml(product?.description || '')}</textarea>
          <label>Kategorie</label>
          <input id="p-category" required maxlength="60" value="${escapeHtml(product?.category || '')}">
          <label>Preis</label>
          <input id="p-price" type="text" inputmode="decimal" required value="${product?.price ?? 0}" placeholder="z.B. 5.5M, 19.99 oder 20,00">
          <label>Währung</label>
          <select id="p-currency">
            <option value="Money" ${product?.currency !== 'EUR' ? 'selected' : ''}>Money</option>
            <option value="EUR" ${product?.currency === 'EUR' ? 'selected' : ''}>Euro</option>
          </select>
          <label>Emoji / Symbol</label>
          <input id="p-emoji" maxlength="8" value="${escapeHtml(product?.image_emoji || '📦')}">
          <label class="checkbox-label">
            <input id="p-active" type="checkbox" ${product?.active !== false ? 'checked' : ''}>
            Produkt im Shop anzeigen
          </label>
          <button class="primary-button full-width" type="submit">Speichern</button>
        </form>
      </section>
    `

    document.body.appendChild(overlay)
    overlay.querySelector('#close-form')?.addEventListener('click', () => overlay.remove())

    overlay.querySelector<HTMLFormElement>('#product-form')?.addEventListener('submit', async (event) => {
      event.preventDefault()

      const values = {
        name: (overlay.querySelector<HTMLInputElement>('#p-name')!.value).trim(),
        description: overlay.querySelector<HTMLTextAreaElement>('#p-description')!.value.trim(),
        category: overlay.querySelector<HTMLInputElement>('#p-category')!.value.trim(),
        price: parsePrice(overlay.querySelector<HTMLInputElement>('#p-price')!.value),
        currency: overlay.querySelector<HTMLSelectElement>('#p-currency')!.value,
        image_emoji: overlay.querySelector<HTMLInputElement>('#p-emoji')!.value.trim() || '📦',
        active: overlay.querySelector<HTMLInputElement>('#p-active')!.checked,
      }

      if (!Number.isFinite(values.price) || values.price < 0) {
        showToast('Bitte gib einen gültigen Preis ein.')
        return
      }

      const result = product
        ? await supabase.from('products').update(values).eq('id', product.id)
        : await supabase.from('products').insert(values)

      if (result.error) {
        console.error(result.error)
        showToast('Produkt konnte nicht gespeichert werden.')
        return
      }

      overlay.remove()
      showToast('Produkt gespeichert.')
      await renderAdmin(displayName)
    })
  }

  showTab('products')
}

async function drawOrders(
  container: HTMLElement,
  orders: Order[],
  isAdmin: boolean,
) {
  container.innerHTML = `
    <h2>Bestellungen</h2>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Bestellnummer</th>
            <th>Kunde</th>
            <th>Minecraft-Name</th>
            <th>Gesamt</th>
            <th>Status</th>
            <th>Datum</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          ${orders.length ? orders.map((order) => `
            <tr>
              <td>#${escapeHtml(order.order_number)}</td>
              <td>${escapeHtml(order.first_name)}</td>
              <td>${escapeHtml(order.minecraft_name)}</td>
              <td>${money(order.total, order.currency)}</td>
              <td><span class="status">${escapeHtml(order.status)}</span></td>
              <td>${date(order.created_at)}</td>
              <td><button class="small-button" data-order="${order.id}">Öffnen</button></td>
            </tr>
          `).join('') : '<tr><td colspan="7">Noch keine Bestellungen vorhanden.</td></tr>'}
        </tbody>
      </table>
    </div>
  `

  container.querySelectorAll<HTMLButtonElement>('[data-order]').forEach((button) => {
    button.addEventListener('click', async () => {
      const order = orders.find((item) => item.id === button.dataset.order)
      if (!order) return

      const [{ data: items }, { data: events }] = await Promise.all([
        supabase.from('order_items').select('*').eq('order_id', order.id),
        supabase.from('order_events').select('*').eq('order_id', order.id).order('created_at'),
      ])

      const overlay = document.createElement('div')
      overlay.className = 'modal-backdrop'
      overlay.innerHTML = `
        <section class="modal">
          <div class="modal-heading">
            <h2>Bestellung #${escapeHtml(order.order_number)}</h2>
            <button class="icon-button" id="close-order">×</button>
          </div>

          <p><strong>Kunde:</strong> ${escapeHtml(order.first_name)}</p>
          <p><strong>Minecraft-Name:</strong> ${escapeHtml(order.minecraft_name)}</p>
          <p><strong>Nachricht:</strong> ${escapeHtml(order.message || 'Keine Nachricht')}</p>
          <p><strong>Bestellt am:</strong> ${date(order.created_at)}</p>

          <h3>Bestellte Produkte</h3>
          ${(items || []).map((item) => `
            <p>${escapeHtml(item.product_name)} × ${item.quantity} · ${money(item.unit_price * item.quantity, item.currency)}</p>
          `).join('')}

          <p><strong>Gesamt: ${money(order.total, order.currency)}</strong></p>

          <h3>Status ändern</h3>
          <select id="order-status">
            ${['Neu', 'In Bearbeitung', 'Abgeschlossen', 'Abgelehnt'].map((status) => `
              <option value="${status}" ${order.status === status ? 'selected' : ''}>${status}</option>
            `).join('')}
          </select>
          <label>Interne Notiz</label>
          <textarea id="order-note" maxlength="500" placeholder="Notiz zum Statuswechsel..."></textarea>
          <button class="primary-button full-width" id="save-order">Änderung speichern</button>

          <h3>Statusverlauf</h3>
          ${(events || []).map((event) => `
            <p class="small-muted">${date(event.created_at)} · ${escapeHtml(event.status)} ${event.note ? `· ${escapeHtml(event.note)}` : ''}</p>
          `).join('')}
        </section>
      `

      document.body.appendChild(overlay)
      overlay.querySelector('#close-order')?.addEventListener('click', () => overlay.remove())

      overlay.querySelector('#save-order')?.addEventListener('click', async () => {
        const status = overlay.querySelector<HTMLSelectElement>('#order-status')!.value
        const note = overlay.querySelector<HTMLTextAreaElement>('#order-note')!.value.trim()

        const { error } = await supabase.rpc('update_craftmarket_order', {
          p_order_id: order.id,
          p_status: status,
          p_note: note,
        })

        if (error) {
          console.error(error)
          showToast('Änderung konnte nicht gespeichert werden.')
          return
        }

        overlay.remove()
        showToast('Bestellung aktualisiert.')
        if (isAdmin) {
          await renderAdmin('Administrator')
        } else {
          await renderEmployee('Mitarbeiter')
        }
      })
    })
  })
}

async function renderEmployee(displayName: string) {
  setTitle('Mitarbeiter-Portal')

  const { data: orders, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100)

  app.innerHTML = `
    ${portalHeader('Mitarbeiter-Portal', displayName)}
    <p class="muted">Hier findest du die eingegangenen Bestellungen und kannst ihren Status bearbeiten.</p>
    <section id="employee-orders"></section>
    </main>
  `

  bindLogout()

  const content = document.querySelector<HTMLDivElement>('#employee-orders')!

  function drawOrderStatus(order: Order) {
    const statusColors: Record<string, string> = {
      'Neu': 'text-blue-500',
      'In Bearbeitung': 'text-yellow-500',
      'Abgeschlossen': 'text-green-500',
      'Abgelehnt': 'text-red-500',
    }

    return `
      <div class="order-status">
        <span class="status-dot ${statusColors[order.status] || ''}"></span>
        <span class="status-text">${escapeHtml(order.status)}</span>
      </div>
    `
  }

  function drawOrderItems(items: any[] | null) {
    return `
      <h3>Bestellte Produkte</h3>
      <div class="order-items">
        ${items?.map((item) => `
          <div class="order-item">
            <div class="item-emoji">${escapeHtml(item.product_image_emoji)}</div>
            <div class="item-details">
              <div class="item-name">${escapeHtml(item.product_name)}</div>
              <div class="item-quantity">x${item.quantity}</div>
            </div>
            <div class="item-price">${money(item.unit_price * item.quantity, item.currency)}</div>
          </div>
        `).join('') || '<p class="muted">Keine Produkte gefunden.</p>'}
      </div>
    `
  }

  function drawOrder(order: Order, isAdmin: boolean) {
    return `
      <div class="order-card">
        <div class="order-header">
          <div>
            <strong>Bestellung #${escapeHtml(order.order_number)}</strong>
            <div class="order-meta">
              <span>${date(order.created_at)}</span>
              ${isAdmin ? `<span>${escapeHtml(order.first_name)}</span>` : ''}
            </div>
          </div>
          ${isAdmin ? drawOrderStatus(order) : ''}
        </div>
        ${!isAdmin ? `
          <div class="order-customer">
            <strong>Kunde:</strong> ${escapeHtml(order.first_name)}<br>
            <strong>Minecraft-Name:</strong> ${escapeHtml(order.minecraft_name)}<br>
            ${order.message ? `<strong>Nachricht:</strong> ${escapeHtml(order.message)}` : ''}
          </div>
        ` : ''}
        ${drawOrderItems([])}
        <div class="order-total">
          <strong>Gesamt:</strong> ${money(order.total, order.currency)}
        </div>
        ${isAdmin ? `
          <div class="order-actions">
            <button class="small-button" data-order="${order.id}">Öffnen</button>
          </div>
        ` : ''}
      </div>
    `
  }

  content.innerHTML = `
    <div class="section-heading">
      <h2>Bestellungen</h2>
    </div>

    <div class="order-list">
      ${orders.map((order) => drawOrder(order, false)).join('')}
    </div>
  `

  content.querySelectorAll<HTMLButtonElement>('[data-order]').forEach((button) => {
    button.addEventListener('click', async () => {
      const order = orders.find((item) => item.id === button.dataset.order)
      if (!order) return

      const [{ data: items }, { data: events }] = await Promise.all([
        supabase.from('order_items').select('*').eq('order_id', order.id),
        supabase.from('order_events').select('*').eq('order_id', order.id).order('created_at'),
      ])

      const overlay = document.createElement('div')
      overlay.className = 'modal-backdrop'
      overlay.innerHTML = `
        <section class="modal">
          <div class="modal-heading">
            <h2>Bestellung #${escapeHtml(order.order_number)}</h2>
            <button class="icon-button" id="close-order">×</button>
          </div>

          <p><strong>Kunde:</strong> ${escapeHtml(order.first_name)}</p>
          <p><strong>Minecraft-Name:</strong> ${escapeHtml(order.minecraft_name)}</p>
          <p><strong>Nachricht:</strong> ${escapeHtml(order.message || 'Keine Nachricht')}</p>
          <p><strong>Bestellt am:</strong> ${date(order.created_at)}</p>

          ${drawOrderItems(items)}

          <p><strong>Gesamt: ${money(order.total, order.currency)}</strong></p>

          <h3>Status ändern</h3>
          <select id="order-status">
            ${['Neu', 'In Bearbeitung', 'Abgeschlossen', 'Abgelehnt'].map((status) => `
              <option value="${status}" ${order.status === status ? 'selected' : ''}>${status}</option>
            `).join('')}
          </select>
          <label>Interne Notiz</label>
          <textarea id="order-note" maxlength="500" placeholder="Notiz zum Statuswechsel..."></textarea>
          <button class="primary-button full-width" id="save-order">Änderung speichern</button>

          <h3>Statusverlauf</h3>
          ${(events || []).map((event) => `
            <p class="small-muted">${date(event.created_at)} · ${escapeHtml(event.status)} ${event.note ? `· ${escapeHtml(event.note)}` : ''}</p>
          `).join('')}
        </section>
      `

      document.body.appendChild(overlay)
      overlay.querySelector('#close-order')?.addEventListener('click', () => overlay.remove())

      overlay.querySelector('#save-order')?.addEventListener('click', async () => {
        const status = overlay.querySelector<HTMLSelectElement>('#order-status')!.value
        const note = overlay.querySelector<HTMLTextAreaElement>('#order-note')!.value.trim()

        const { error } = await supabase.rpc('update_craftmarket_order', {
          p_order_id: order.id,
          p_status: status,
          p_note: note,
        })

        if (error) {
          console.error(error)
          showToast('Änderung konnte nicht gespeichert werden.')
          return
        }

        overlay.remove()
        showToast('Bestellung aktualisiert.')
        await renderEmployee(displayName)
      })
    })
  })
}

async function render() {
  const path = window.location.pathname

  if (path === '/admin') {
    await renderPortal('admin')
    return
  }

  if (path === '/mitarbeiter') {
    await renderPortal('mitarbeiter')
    return
  }

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('active', true)
    .order('name')

  if (error) {
    console.error(error)
  }

  state.products = (data || []) as Product[]
  renderShop()
}

render()

const parsePrice = (value: string) => {
  const normalized = value.trim().replace(/\s/g, '').replace(',', '.')
  const match = normalized.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))([kmbt]?)/i)

  if (!match || match[0].length !== normalized.length) return Number.NaN

  const amount = Number(match[1])
  const multipliers: Record<string, number> = {
    '': 1,
    k: 1_000,
    m: 1_000_000,
    b: 1_000_000_000,
    t: 1_000_000_000_000,
  }

  return amount * multipliers[match[2].toLowerCase()] 
}
