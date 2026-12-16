import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ShoppingBag, Search, User, Menu, Heart, ArrowRight, Minus, Plus, Trash2, Package, LayoutDashboard, Boxes, Users, DollarSign, LogOut, ChevronDown } from 'lucide-react'
import './App.css'
import './modern.css'

const API = 'http://localhost:5000/api'
const demoProducts = [
  { _id:'1', name:'Nova Wireless Headphones', description:'Immersive wireless sound with active noise cancellation.', price:149.99, compareAtPrice:189.99, category:'Audio', image:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800', stock:32, rating:4.8 },
  { _id:'2', name:'Arc Smart Watch', description:'A refined fitness companion with a vivid always-on display.', price:229, compareAtPrice:279, category:'Wearables', image:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800', stock:18, rating:4.7 },
  { _id:'3', name:'Aura Sunglasses', description:'Polarized lenses in a lightweight everyday frame.', price:89, category:'Accessories', image:'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800', stock:24, rating:4.6 },
  { _id:'4', name:'Studio Speaker', description:'Room-filling sound with crisp detail and warm bass.', price:199, compareAtPrice:249, category:'Audio', image:'https://images.unsplash.com/photo-1608156639585-b3a032ef9689?w=800', stock:12, rating:4.9 },
  { _id:'5', name:'Minimal Desk Lamp', description:'Adjustable task lighting with a modern brushed finish.', price:79, category:'Home', image:'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800', stock:41, rating:4.5 },
  { _id:'6', name:'Everyday Backpack', description:'A durable, weather-resistant bag for work and weekends.', price:119, category:'Bags', image:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800', stock:27, rating:4.8 }
]

const money = n => new Intl.NumberFormat('en-US', { style:'currency', currency:'USD' }).format(n)

function Header({ cartCount, user, setUser, searchQuery, onSearch }) {
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState(searchQuery)
  const navigate = useNavigate()
  const submitSearch = event => {
    event.preventDefault()
    onSearch(query.trim())
    navigate('/shop')
    setSearchOpen(false)
  }
  return <>
    <div className="announcement">Free shipping on orders over $100 <span>•</span> 30-day returns</div>
    <header><Link className="brand" to="/"><span className="brand-mark">S</span> SHOP EASY</Link>
      <nav><Link to="/">Home</Link><Link to="/shop">Shop</Link>{user?.role === 'admin' && <Link to="/admin">Admin Panel</Link>}</nav>
      <div className="header-actions"><button aria-label="Search" aria-expanded={searchOpen} onClick={() => { setQuery(searchQuery); setSearchOpen(value => !value) }}><Search size={20}/></button>
        {user ? <button className="account" onClick={()=>setOpen(!open)}><User size={19}/><span>{user.name}</span><ChevronDown size={14}/></button> : <Link aria-label="Account" to="/login"><User size={20}/></Link>}
        <Link className="cart-link" to="/cart"><ShoppingBag size={20}/>{cartCount>0&&<b>{cartCount}</b>}</Link>
        <button className="menu"><Menu size={22}/></button>
      </div>
    </header>
    {searchOpen && <form className="search-panel" role="search" onSubmit={submitSearch}>
      <input autoFocus aria-label="Search products" placeholder="Search products..." value={query} onChange={event => setQuery(event.target.value)} />
      <button className="primary" type="submit">Search</button>
      {searchQuery && <button type="button" onClick={() => { setQuery(''); onSearch(''); navigate('/shop'); setSearchOpen(false) }}>Clear</button>}
    </form>}
    {open&&<div className="account-menu"><Link to="/orders">My orders</Link>{user.role==='admin'&&<Link to="/admin">Admin panel</Link>}<button onClick={()=>{setUser(null); localStorage.removeItem('shopeasy-token'); setOpen(false)}}><LogOut size={15}/> Sign out</button></div>}
  </>
}

function ProductCard({ product, addToCart }) {
  return <article className="product-card"><Link to={`/product/${product._id}`} className="product-image"><img src={product.image} alt={product.name}/>{product.compareAtPrice&&<span className="sale">Sale</span>}<button type="button" className="heart" aria-label="Favorite"><Heart size={17}/></button></Link>
    <div className="product-meta"><span>{product.category}</span><span>★ {product.rating || 4.5}</span></div>
    <Link to={`/product/${product._id}`} className="product-name">{product.name}</Link>
    <div className="product-bottom"><div><strong>{money(product.price)}</strong>{product.compareAtPrice&&<del>{money(product.compareAtPrice)}</del>}</div><button onClick={()=>addToCart(product)}><Plus size={17}/></button></div>
  </article>
}

function Home({ products, addToCart }) {
  return <main><section className="hero"><div className="hero-copy"><span className="eyebrow">THE NEW COLLECTION</span><h1>Everyday objects,<br/><em>exceptional design.</em></h1><p>Thoughtfully selected essentials for modern life. Made with care, chosen for quality.</p><Link className="primary" to="/shop">Explore collection <ArrowRight size={18}/></Link></div><div className="hero-image"><img src="https://images.unsplash.com/photo-1496180470114-6aefe56f9d8c?w=1100" alt="Modern furniture and decor"/><div className="hero-badge"><strong>Free</strong><span>delivery</span></div></div></section>
    <section className="section"><div className="section-heading"><div><span class="eyebrow">CURATED FOR YOU</span><h2>Best sellers</h2></div><Link to="/shop">View all <ArrowRight size={16}/></Link></div><div className="product-grid">{products.slice(0,4).map(p=><ProductCard key={p._id} product={p} addToCart={addToCart}/>)}</div></section>
  </main>
}

function Shop({ products, addToCart, searchQuery, setSearchQuery }) {
  const [category,setCategory] = useState('All')
  const categories = ['All', ...new Set(products.map(p => p.category))]
  const normalizedSearch = searchQuery.trim().toLowerCase()
  const shown = products.filter(product => {
    const matchesCategory = category === 'All' || product.category === category
    const searchableText = `${product.name} ${product.description} ${product.category}`.toLowerCase()
    return matchesCategory && (!normalizedSearch || searchableText.includes(normalizedSearch))
  })
  return (
    <main className="shop-page">
      <div className="page-title">
        <span className="eyebrow">{searchQuery ? 'SEARCH RESULTS' : 'DISCOVER'}</span>
        <h1>{searchQuery ? `Results for "${searchQuery}"` : 'Shop collection'}</h1>
      </div>
      <div className="shop-toolbar">
        <div>
          {categories.map(c =>
            <button className={category === c ? 'active' : ''} key={c} onClick={() => setCategory(c)}>
              {c}
            </button>
          )}
        </div>
        <span>{shown.length} products</span>
      </div>
      {shown.length
        ? <div className="product-grid shop-grid">
          {shown.map(p => <ProductCard key={p._id} product={p} addToCart={addToCart} />)}
        </div>
        : <div className="empty search-empty"><h2>No products found</h2><p>Try another search or clear your filters.</p><button className="primary" onClick={() => { setSearchQuery(''); setCategory('All') }}>Clear search</button></div>}
    </main>
  )
}

function ProductPage({ products, addToCart }) {
  const { id } = useParams();
  const p = products.find(x => x._id === id) || products[0];
  const [qty, setQty] = useState(1)
  if (!p) return null
  return (
    <main className="detail">
      <div className="detail-image">
        <img src={p.image} alt={p.name} />
      </div>
      <div className="detail-copy">
        <span className="eyebrow">{p.category}</span>
        <h1>{p.name}</h1>
        <div className="detail-rating">★★★★★ <span>{p.rating} reviews</span></div>
        <div className="detail-price">{money(p.price)} {p.compareAtPrice && <del>{money(p.compareAtPrice)}</del>}</div>
        <p>{p.description}</p>
        <div className="stock"><i /> In stock · {p.stock} available</div>
        <div className="buy-row">
          <div className="qty">
            <button onClick={() => setQty(Math.max(1, qty - 1))}><Minus size={16} /></button>
            <span>{qty}</span>
            <button onClick={() => setQty(qty + 1)}><Plus size={16} /></button>
          </div>
          <button className="primary" onClick={() => addToCart(p, qty)}>Add to bag <ShoppingBag size={18} /></button>
        </div>
      </div>
    </main>
  )
}

function Cart({ cart, setCart }) {
  const navigate = useNavigate();
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping = subtotal > 100 ? 0 : 9.99
  const change = (id, d) => setCart(cart.map(i => i._id === id ? { ...i, quantity: Math.max(1, i.quantity + d) } : i))
  return (
    <main className="cart-page">
      <div className="cart-heading">
        <span className="eyebrow">YOUR SELECTION</span>
        <h1>Shopping bag <small>{cart.reduce((n, i) => n + i.quantity, 0)} items</small></h1>
      </div>
      {cart.length
        ? <div className="cart-layout">
          <div className="cart-items">
            {cart.map(i =>
              <div className="cart-item" key={i._id}>
                <img src={i.image} alt={i.name} />
                <div className="cart-info">
                  <span>{i.category}</span>
                  <h3>{i.name}</h3>
                  <strong>{money(i.price)}</strong>
                </div>
                <div className="qty">
                  <button onClick={() => change(i._id, -1)}><Minus size={15} /></button>
                  <span>{i.quantity}</span>
                  <button onClick={() => change(i._id, 1)}><Plus size={15} /></button>
                </div>
                <button className="remove" onClick={() => setCart(cart.filter(x => x._id !== i._id))}><Trash2 size={18} /></button>
              </div>
            )}
          </div>
          <aside className="summary">
            <h2>Order summary</h2>
            <div>
              <span>Subtotal</span>
              <strong>{money(subtotal)}</strong>
            </div>
            <div>
              <span>Shipping</span>
              <strong>{shipping ? money(shipping) : 'Free'}</strong>
            </div>
            <div>
              <span>Estimated tax</span>
              <strong>{money(subtotal * .08)}</strong>
            </div>
            <hr />
            <div className="total">
              <span>Total</span>
              <strong>{money(subtotal + shipping + subtotal * .08)}</strong>
            </div>
            <button className="primary" onClick={() => navigate('/checkout')}>Proceed to checkout <ArrowRight size={18} /></button>
          </aside>
        </div>
        : <div className="empty">
          <ShoppingBag size={48} />
          <h2>Your bag is empty</h2>
          <Link className="primary" to="/shop">Continue shopping</Link>
        </div>}
    </main>
  )
}

function Auth({ mode, setUser }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer' });
  const [error, setError] = useState('')
  const submit = async e => {
    e.preventDefault();
    setError('');
    try {
      const { role, ...account } = form;
      const res = await fetch(`${API}/auth/${mode === 'login' ? 'login' : 'register'}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(mode === 'login' ? account : { ...account, role }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      localStorage.setItem('shopeasy-token', data.token);
      setUser(data.user);
      navigate(data.user.role === 'admin' ? '/admin' : '/shop')
    } catch (err) {
      setError(err.message)
    }
  }
  return (
    <main className="auth">
      <form onSubmit={submit}>
        <span className="eyebrow">{mode === 'login' ? 'WELCOME BACK' : 'JOIN SHOP EASY'}</span>
        <h1>{mode === 'login' ? 'Sign in' : 'Create account'}</h1>
        {mode === 'register' && <label>Full name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>}
        {mode === 'register' && <label>Account type<select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}><option value="customer">Customer</option><option value="admin">Admin</option></select></label>}
        <label>Email address<input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password<input type="password" required minLength="6" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></label>
        {error && <p className="form-error">{error}</p>}
        <button className="primary" type="submit">{mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={18} /></button>
        <p>{mode === 'login' ? "New here? " : 'Already have an account? '}<Link to={mode === 'login' ? '/register' : '/login'}>{mode === 'login' ? 'Create an account' : 'Sign in'}</Link></p>
      </form>
    </main>
  )
}

function Checkout({ cart, setCart, user }) {
  const navigate = useNavigate();
  const [done, setDone] = useState(false)
  const place = async e => {
    e.preventDefault();
    const token = localStorage.getItem('shopeasy-token');
    if (!token) { navigate('/login'); return };
    const fd = new FormData(e.currentTarget);
    const items = cart.map(i => ({ product: i._id, name: i.name, price: i.price, quantity: i.quantity, image: i.image }));
    try {
      await fetch(`${API}/orders`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ items, shippingAddress: { fullName: fd.get('fullName'), address: fd.get('address'), city: fd.get('city'), postalCode: fd.get('postalCode'), country: fd.get('country') }, paymentMethod: 'Cash on delivery' }) });
      setDone(true);
      setCart([])
    } catch { setDone(true); setCart([]) }
  }
  if (done) return <main className="empty"><Package size={52} /><h1>Order confirmed</h1><p>Thank you! Your order is being prepared.</p><Link className="primary" to="/orders">View orders</Link></main>
  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0)
  return (
    <main className="checkout">
      <form onSubmit={place}>
        <div className="checkout-title">
          <span className="eyebrow">CHECKOUT</span>
          <h1>Delivery details</h1>
        </div>
        <div className="form-grid">
          <label>Full name<input name="fullName" required defaultValue={user?.name} /></label>
          <label>Country<input name="country" required defaultValue="United States" /></label>
          <label className="wide">Address<input name="address" required /></label>
          <label>City<input name="city" required /></label>
          <label>Postal code<input name="postalCode" required /></label>
        </div>
        <h2>Payment</h2>
        <label className="payment"><input type="radio" checked readOnly /> <b>Cash on delivery</b><span>Pay when your order arrives</span></label>
        <button className="primary" type="submit">Place order · {money(subtotal + (subtotal > 100 ? 0 : 9.99) + subtotal * .08)}</button>
      </form>
    </main>
  )
}

function Orders() {
  const [orders, setOrders] = useState([])
  useEffect(() => { const token = localStorage.getItem('shopeasy-token'); if (token) fetch(`${API}/orders/my`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()).then(d => Array.isArray(d) && setOrders(d)).catch(() => {}) }, [])
  return (
    <main className="orders">
      <div className="page-title">
        <span className="eyebrow">ACCOUNT</span>
        <h1>My orders</h1>
      </div>
      {orders.length
        ? orders.map(o =>
          <div className="order-row" key={o._id}>
            <div>
              <span>Order #{o._id.slice(-6)}</span>
              <strong>{money(o.totalPrice)}</strong>
            </div>
            <b>{o.status}</b>
            <small>{new Date(o.createdAt).toLocaleDateString()}</small>
          </div>
        )
        : <div className="empty">
          <Package size={48} />
          <h2>No orders yet</h2>
          <Link className="primary" to="/shop">Start shopping</Link>
        </div>}
    </main>
  )
}

function Admin({ products, setProducts }) {
  const [tab, setTab] = useState('Dashboard');
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ products: 6, orders: 0, users: 1, revenue: 0 })
  const [productError, setProductError] = useState('')
  const [savingProduct, setSavingProduct] = useState(false)
  useEffect(() => {
    const token = localStorage.getItem('shopeasy-token');
    if (!token) return;
    fetch(`${API}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()).then(d => d.products && setStats(d)).catch(() => {});
    fetch(`${API}/orders`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()).then(d => Array.isArray(d) && setOrders(d)).catch(() => {});
  }, [])
  const addProduct = async event => {
    event.preventDefault()
    setProductError('')
    setSavingProduct(true)
    const form = event.currentTarget
    const formData = new FormData(form)
    const product = {
      name: formData.get('name'),
      description: formData.get('description'),
      price: Number(formData.get('price')),
      compareAtPrice: Number(formData.get('compareAtPrice')) || 0,
      category: formData.get('category'),
      image: formData.get('image'),
      stock: Number(formData.get('stock')) || 0
    }
    try {
      const response = await fetch(`${API}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('shopeasy-token')}` },
        body: JSON.stringify(product)
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to add product.')
      setProducts(current => [data, ...current])
      setStats(current => ({ ...current, products: current.products + 1 }))
      form.reset()
    } catch (error) {
      setProductError(error.message)
    } finally {
      setSavingProduct(false)
    }
  }
  return (
    <main className="admin">
      <aside>
        <div className="brand admin-brand"><span className="brand-mark">S</span> SHOP EASY</div>
        <nav>
          {[['Dashboard', LayoutDashboard], ['Products', Boxes], ['Orders', Package], ['Customers', Users]].map(([name, Icon]) =>
            <button key={name} className={tab === name ? 'active' : ''} onClick={() => setTab(name)}>
              <Icon size={18} />{name}
            </button>
          )}
        </nav>
        <Link className="back-store" to="/">← Back to store</Link>
      </aside>
      <section className="admin-content">
        <header>
          <div>
            <span>Administration</span>
            <h1>{tab}</h1>
          </div>
          <div className="admin-avatar">A</div>
        </header>
        {tab === 'Dashboard'
          ? <>
            <div className="stats">
              <div>
                <span><DollarSign size={18} /> Revenue</span>
                <strong>{money(stats.revenue)}</strong>
                <small>All-time sales</small>
              </div>
              <div>
                <span><Package size={18} /> Orders</span>
                <strong>{stats.orders}</strong>
                <small>Active orders</small>
              </div>
              <div>
                <span><Boxes size={18} /> Products</span>
                <strong>{stats.products}</strong>
                <small>In catalog</small>
              </div>
              <div>
                <span><Users size={18} /> Customers</span>
                <strong>{stats.users}</strong>
                <small>Registered</small>
              </div>
            </div>
            <h2>Recent orders</h2>
            <div className="admin-table">
              {orders.length
                ? orders.map(o =>
                  <div className="table-row" key={o._id}>
                    <b>#{o._id.slice(-6)}</b>
                    <span>{o.user?.name || 'Customer'}</span>
                    <strong>{money(o.totalPrice)}</strong>
                    <em>{o.status}</em>
                  </div>
                )
                : <p className="muted">No orders received yet.</p>}
            </div>
          </>
          : <>
            <h2>{tab}</h2>
            {tab === 'Products' && <form className="admin-product-form" onSubmit={addProduct}>
              <label>Product name<input name="name" required /></label>
              <label>Description<textarea name="description" /></label>
              <div className="admin-product-fields">
                <label>Price<input name="price" type="number" min="0" step="0.01" required /></label>
                <label>Compare-at price<input name="compareAtPrice" type="number" min="0" step="0.01" /></label>
                <label>Category<input name="category" required /></label>
                <label>Stock<input name="stock" type="number" min="0" step="1" defaultValue="0" /></label>
              </div>
              <label>Image URL<input name="image" type="url" required /></label>
              {productError && <p className="form-error" role="alert">{productError}</p>}
              <button className="primary" type="submit" disabled={savingProduct}>{savingProduct ? 'Adding…' : 'Add product'}</button>
            </form>}
            <div className="admin-table">
              {tab === 'Products'
                ? products.map(p =>
                  <div className="table-row" key={p._id}>
                    <img src={p.image} alt="" />
                    <b>{p.name}</b>
                    <span>{p.category}</span>
                    <strong>{money(p.price)}</strong>
                    <em>{p.stock || 0} in stock</em>
                  </div>
                )
                : <p className="muted">Manage {tab.toLowerCase()} from this section.</p>}
            </div>
          </>}
      </section>
    </main>
  )
}

function AdminRoute({ user, authReady, children }) {
  if (!authReady) return <main className="empty">Loading account…</main>
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Navigate to="/shop" replace />
  return children
}

export default function App() {
  const [products, setProducts] = useState(demoProducts);
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('shopeasy-cart') || '[]'));
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(() => !localStorage.getItem('shopeasy-token'))
  const [searchQuery, setSearchQuery] = useState('')
  useEffect(() => localStorage.setItem('shopeasy-cart', JSON.stringify(cart)), [cart])
  useEffect(() => { fetch(`${API}/products`).then(r => r.json()).then(d => Array.isArray(d) && d.length && setProducts(d)).catch(() => {}) }, [])
  useEffect(() => {
    const token = localStorage.getItem('shopeasy-token')
    if (!token) return
    fetch(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(response => response.ok ? response.json() : Promise.reject())
      .then(setUser)
      .catch(() => localStorage.removeItem('shopeasy-token'))
      .finally(() => setAuthReady(true))
  }, [])
  const cartCount = useMemo(() => cart.reduce((n, i) => n + i.quantity, 0), [cart])
  const addToCart = (product, quantity = 1) => setCart(prev => { const found = prev.find(i => i._id === product._id); return found ? prev.map(i => i._id === product._id ? { ...i, quantity: i.quantity + quantity } : i) : [...prev, { ...product, quantity }] })
  return (
    <BrowserRouter>
      <Header cartCount={cartCount} user={user} setUser={setUser} searchQuery={searchQuery} onSearch={setSearchQuery} />
      <Routes>
        <Route path="/" element={<Home products={products} addToCart={addToCart} />} />
        <Route path="/shop" element={<Shop products={products} addToCart={addToCart} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />} />
        <Route path="/product/:id" element={<ProductPage products={products} addToCart={addToCart} />} />
        <Route path="/cart" element={<Cart cart={cart} setCart={setCart} />} />
        <Route path="/login" element={<Auth mode="login" setUser={setUser} />} />
        <Route path="/register" element={<Auth mode="register" setUser={setUser} />} />
        <Route path="/checkout" element={<Checkout cart={cart} setCart={setCart} user={user} />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/admin" element={<AdminRoute user={user} authReady={authReady}><Admin products={products} setProducts={setProducts} /></AdminRoute>} />
      </Routes>
    </BrowserRouter>
  )
}
