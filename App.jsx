import React, { useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  addToCart,
  clearCart,
  decreaseQuantity,
  increaseQuantity,
  removeFromCart,
} from './cartSlice.js';

const products = [
  { id: 1, name: 'Canvas Backpack', price: 999, category: 'Accessories', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80' },
  { id: 2, name: 'Classic Watch', price: 1399, category: 'Accessories', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80' },
  { id: 3, name: 'Wireless Headphones', price: 1899, category: 'Electronics', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80' },
  { id: 4, name: 'Sunglasses', price: 699, category: 'Accessories', image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80' },
  { id: 5, name: 'Coffee Mug', price: 399, category: 'Home', image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=600&q=80' },
  { id: 6, name: 'Running Shoes', price: 1599, category: 'Clothing', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80' },
  { id: 7, name: 'Desk Plant', price: 499, category: 'Home', image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=600&q=80' },
  { id: 8, name: 'Notebook', price: 250, category: 'Home', image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=600&q=80' },
];

function Navbar() {
  const itemCount = useSelector((state) =>
    state.cart.items.reduce((total, item) => total + item.quantity, 0),
  );

  return (
    <nav className="navbar">
      <Link className="brand" to="/">My Little Shop</Link>
      <div className="nav-links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/products">Products</NavLink>
        <NavLink to="/about">About</NavLink>
        <NavLink to="/cart">Cart ({itemCount})</NavLink>
      </div>
    </nav>
  );
}

function Home() {
  const navigate = useNavigate();
  return (
    <main className="container welcome">
      <h1>Welcome to My Little Shop</h1>
      <p>Created by Brhamjyot to provide a delightful shopping experience to everyone around the world.</p>
      <button onClick={() => navigate('/products')}>Browse products</button>{' '}
      <button className="secondary" onClick={() => navigate('/cart')}>Go to cart</button>
    </main>
  );
}

function Products() {
  const dispatch = useDispatch();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [message, setMessage] = useState('');
  const categories = ['All', ...new Set(products.map((product) => product.category))];
  const shownProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase()) &&
    (category === 'All' || product.category === category),
  );

  function addProduct(product) {
    dispatch(addToCart(product));
    setMessage(`${product.name} added to your cart!`);
    window.clearTimeout(window.addToCartMessageTimer);
    window.addToCartMessageTimer = window.setTimeout(() => setMessage(''), 2500);
  }

  return (
    <main className="container">
      <h1>Products</h1>
      <div className="filters">
        <input
          aria-label="Search products"
          placeholder="Search products..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)}>
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      {message && <p className="notice" role="status">{message}</p>}
      <div className="product-grid">
        {shownProducts.map((product) => (
          <article className="product-card" key={product.id}>
            <img src={product.image} alt={product.name} />
            <h2>{product.name}</h2>
            <p className="muted">{product.category}</p>
            <p>₹{product.price.toFixed(2)}</p>
            <button onClick={() => addProduct(product)}>Add to Cart</button>
          </article>
        ))}
      </div>
      {shownProducts.length === 0 && <p>No products found.</p>}
    </main>
  );
}

function Cart() {
  const items = useSelector((state) => state.cart.items);
  const dispatch = useDispatch();
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const navigate = useNavigate();

  if (items.length === 0) {
    return <main className="container"><h1>Your Cart</h1><p>Your cart is empty.</p><Link to="/products">Browse products</Link></main>;
  }

  return (
    <main className="container">
      <h1>Your Cart</h1>
      {items.map((item) => (
        <div className="cart-item" key={item.id}>
          <img src={item.image} alt={item.name} />
          <div className="cart-details">
            <h2>{item.name}</h2>
            <p>₹{item.price.toFixed(2)} each</p>
            <div className="quantity">
              <button className="secondary" aria-label={`Decrease ₹{item.name}`} onClick={() => dispatch(decreaseQuantity(item.id))}>−</button>
              <span>{item.quantity}</span>
              <button className="secondary" aria-label={`Increase ₹{item.name}`} onClick={() => dispatch(increaseQuantity(item.id))}>+</button>
              <button className="text-button" onClick={() => dispatch(removeFromCart(item.id))}>Remove</button>
            </div>
          </div>
          <strong>₹{(item.price * item.quantity).toFixed(2)}</strong>
        </div>
      ))}
      <div className="cart-total">
        <strong>Total: ₹{total.toFixed(2)}</strong>
        <div>
          <button className="secondary" onClick={() => dispatch(clearCart())}>Clear cart</button>{' '}
          <button onClick={() => navigate('/checkout')}>Checkout</button>
        </div>
      </div>
    </main>
  );
}

function About() {
  return (
    <main className="container">
      <h1>About My Little Shop</h1>
      <p>We are a small shop for useful, cheerful things. We carefully pick simple products that make everyday life a little better.</p>
      <Link to="/">Back to Home</Link>
    </main>
  );
}

function Checkout() {
  const items = useSelector((state) => state.cart.items);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (items.length === 0) {
    return <main className="container"><h1>Checkout</h1><p>Your cart is empty.</p><Link to="/products">Browse products</Link></main>;
  }

  function placeOrder() {
    dispatch(clearCart());
    navigate('/order-complete');
  }

  return (
    <main className="container">
      <h1>Checkout</h1>
      <p>Order summary</p>
      {items.map((item) => <p key={item.id}>{item.name} × {item.quantity} — ₹{(item.price * item.quantity).toFixed(2)}</p>)}
      <h2>Total: ₹{total.toFixed(2)}</h2>
      <button onClick={placeOrder}>Place order</button>
    </main>
  );
}

function OrderComplete() {
  return <main className="container"><h1>Thank you!</h1><p>Your order has been placed.</p><Link to="/">Back to Home</Link></main>;
}

function NotFound() {
  return <main className="container"><h1>404 — Page not found</h1><Link to="/">Back to Home</Link></main>;
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/about" element={<About />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-complete" element={<OrderComplete />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
