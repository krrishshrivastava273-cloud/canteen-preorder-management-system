import { useEffect, useState, useCallback } from 'react';
import { UtensilsCrossed, ShoppingCart, ClipboardList, ShieldCheck, LogOut, LogIn, Eye, Plus, X } from 'lucide-react';
import api from './api/axiosClient';
import { useAuth } from './context/AuthContext';
import AuthModal from './components/AuthModal';
import CartDrawer from './components/CartDrawer';
import OrderHistory from './components/OrderHistory';
import AdminDashboard from './components/AdminDashboard';

const CATEGORIES = ['All', 'Breakfast', 'Snacks', 'Meals', 'Beverages', 'Desserts', 'Fast Food'];

export default function App() {
  const { user, logout } = useAuth();
  const [view, setView] = useState('menu');
  const [foods, setFoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFood, setSelectedFood] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [loadingFoods, setLoadingFoods] = useState(false);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [banner, setBanner] = useState(null);

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 4000);
  };

  const fetchFoods = useCallback(async () => {
    setLoadingFoods(true);
    try {
      const { data } = await api.get('/foods');
      setFoods(data.foods || []);
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Failed to load menu items');
    } finally {
      setLoadingFoods(false);
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    if (!user) {
      setOrders([]);
      return;
    }
    setLoadingOrders(true);
    try {
      const { data } = await api.get('/orders');
      setOrders(data.orders || []);
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Failed to load orders');
    } finally {
      setLoadingOrders(false);
    }
  }, [user]);

  useEffect(() => {
    fetchFoods();
  }, [fetchFoods]);

  useEffect(() => {
    fetchOrders();
    if (user?.role === 'admin' && view === 'orders') {
      setView('admin');
    } else if (!user && (view === 'orders' || view === 'admin')) {
      setView('menu');
    }
  }, [user, fetchOrders, view]);

  const handleViewFoodDetails = async (foodId) => {
    try {
      const { data } = await api.get(`/foods/${foodId}`);
      setSelectedFood(data.food);
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Failed to load food details');
    }
  };

  const addToCart = (food) => {
    if (!food.availability) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.food._id === food._id);
      if (existing) {
        return prev.map((item) =>
          item.food._id === food._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { food, quantity: 1 }];
    });
    showBanner('success', `Added ${food.name} to cart`);
  };

  const updateCartQty = (foodId, newQty) => {
    if (newQty <= 0) {
      setCart((prev) => prev.filter((item) => item.food._id !== foodId));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.food._id === foodId ? { ...item, quantity: newQty } : item))
    );
  };

  const removeFromCart = (foodId) => {
    setCart((prev) => prev.filter((item) => item.food._id !== foodId));
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    setPlacingOrder(true);
    try {
      const payload = {
        items: cart.map((item) => ({ foodId: item.food._id, quantity: item.quantity })),
      };
      const { data } = await api.post('/orders', payload);
      setCart([]);
      setIsCartOpen(false);
      await fetchOrders();
      setView('orders');
      showBanner('success', `Order placed! Total: ₹${data.order.totalPrice}`);
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      await api.delete(`/orders/${orderId}`);
      await fetchOrders();
      showBanner('success', 'Order cancelled successfully');
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Failed to cancel order');
    }
  };

  const handleAddFood = async (payload) => {
    try {
      await api.post('/foods', payload);
      await fetchFoods();
      showBanner('success', 'Food item added successfully');
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Failed to add food item');
      throw err;
    }
  };

  const handleUpdateFood = async (foodId, payload) => {
    try {
      await api.put(`/foods/${foodId}`, payload);
      await fetchFoods();
      showBanner('success', 'Food item updated successfully');
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Failed to update food item');
      throw err;
    }
  };

  const handleDeleteFood = async (foodId) => {
    try {
      await api.delete(`/foods/${foodId}`);
      await fetchFoods();
      showBanner('success', 'Food item deleted successfully');
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Failed to delete food item');
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}`, { status });
      await fetchOrders();
      showBanner('success', `Order status updated to ${status}`);
    } catch (err) {
      showBanner('error', err.response?.data?.message || 'Failed to update order status');
    }
  };

  const filteredFoods = foods.filter((food) => {
    const matchesCategory = selectedCategory === 'All' || food.category === selectedCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      food.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      food.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div>
      <header className="navbar">
        <div className="navbar-inner">
          <div className="brand" onClick={() => setView('menu')}>
            <UtensilsCrossed size={22} />
            <span>CampusBite Canteen</span>
          </div>

          <nav className="nav-links">
            <button
              className={`btn btn-ghost ${view === 'menu' ? 'active' : ''}`}
              onClick={() => setView('menu')}
            >
              Menu
            </button>

            {user?.role === 'student' && (
              <button
                className={`btn btn-ghost ${view === 'orders' ? 'active' : ''}`}
                onClick={() => setView('orders')}
              >
                <ClipboardList size={16} /> My Orders ({orders.length})
              </button>
            )}

            {user?.role === 'admin' && (
              <button
                className={`btn btn-ghost ${view === 'admin' ? 'active' : ''}`}
                onClick={() => setView('admin')}
              >
                <ShieldCheck size={16} /> Admin Dashboard
              </button>
            )}

            {(!user || user.role === 'student') && (
              <button className="btn btn-outline" onClick={() => setIsCartOpen(true)}>
                <ShoppingCart size={16} /> Cart ({cartCount})
              </button>
            )}

            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="muted" style={{ fontSize: '0.85rem' }}>
                  {user.name} ({user.role})
                </span>
                <button className="btn btn-outline" onClick={logout}>
                  <LogOut size={16} /> Logout
                </button>
              </div>
            ) : (
              <button className="btn btn-primary" onClick={() => setIsAuthOpen(true)}>
                <LogIn size={16} /> Login / Register
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="container">
        {banner && (
          <div className={`alert ${banner.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {banner.text}
          </div>
        )}

        {view === 'menu' && (
          <>
            <section className="hero">
              <div>
                <h1>Pre-Order Your Campus Meal</h1>
                <p>Skip the canteen queue — browse fresh items, pre-order online, and pick up when ready.</p>
              </div>
              {!user && (
                <button className="btn" style={{ background: '#fff', color: 'var(--primary)' }} onClick={() => setIsAuthOpen(true)}>
                  Get Started
                </button>
              )}
            </section>

            <div className="filters-bar">
              <div className="category-pills">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    className={`pill ${selectedCategory === category ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <input
                className="search-input"
                type="search"
                placeholder="Search food items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {loadingFoods ? (
              <p className="muted">Loading menu...</p>
            ) : filteredFoods.length === 0 ? (
              <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                <p className="muted">No food items match your current filter.</p>
              </div>
            ) : (
              <div className="food-grid">
                {filteredFoods.map((food) => (
                  <article key={food._id} className="card">
                    <img className="food-img" src={food.image} alt={food.name} />
                    <div className="card-body">
                      <div className="card-header-row">
                        <div>
                          <h3 style={{ fontSize: '1.05rem' }}>{food.name}</h3>
                          <span className="muted" style={{ fontSize: '0.8rem' }}>{food.category}</span>
                        </div>
                        <span className={`badge ${food.availability ? 'badge-available' : 'badge-unavailable'}`}>
                          {food.availability ? 'Available' : 'Sold Out'}
                        </span>
                      </div>

                      <p className="muted" style={{ fontSize: '0.86rem' }}>{food.description}</p>
                      <div className="price">₹{food.price}</div>

                      <div className="card-actions">
                        <button
                          className="btn btn-outline"
                          style={{ flex: 1 }}
                          onClick={() => handleViewFoodDetails(food._id)}
                        >
                          <Eye size={15} /> Details
                        </button>
                        {(!user || user.role === 'student') && (
                          <button
                            className="btn btn-primary"
                            style={{ flex: 1 }}
                            disabled={!food.availability}
                            onClick={() => addToCart(food)}
                          >
                            <Plus size={15} /> Add
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {view === 'orders' && user?.role === 'student' && (
          <OrderHistory
            orders={orders}
            loading={loadingOrders}
            onRefresh={fetchOrders}
            onCancelOrder={handleCancelOrder}
          />
        )}

        {view === 'admin' && user?.role === 'admin' && (
          <AdminDashboard
            foods={foods}
            orders={orders}
            onAddFood={handleAddFood}
            onUpdateFood={handleUpdateFood}
            onDeleteFood={handleDeleteFood}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onRefresh={() => {
              fetchFoods();
              fetchOrders();
            }}
          />
        )}
      </main>

      {selectedFood && (
        <div className="modal-backdrop" onClick={() => setSelectedFood(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h2>{selectedFood.name}</h2>
              <button className="btn btn-ghost" onClick={() => setSelectedFood(null)}>
                <X size={18} />
              </button>
            </div>
            <img
              src={selectedFood.image}
              alt={selectedFood.name}
              style={{ width: '100%', height: '210px', objectFit: 'cover', borderRadius: '10px', marginBottom: '1rem' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
              <span className="muted">Category: <strong>{selectedFood.category}</strong></span>
              <span className={`badge ${selectedFood.availability ? 'badge-available' : 'badge-unavailable'}`}>
                {selectedFood.availability ? 'Available' : 'Unavailable'}
              </span>
            </div>
            <p style={{ marginBottom: '1rem' }}>{selectedFood.description}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="price" style={{ fontSize: '1.3rem' }}>₹{selectedFood.price}</span>
              {(!user || user.role === 'student') && (
                <button
                  className="btn btn-primary"
                  disabled={!selectedFood.availability}
                  onClick={() => {
                    addToCart(selectedFood);
                    setSelectedFood(null);
                  }}
                >
                  Add to Cart
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
        onPlaceOrder={handlePlaceOrder}
        placingOrder={placingOrder}
        user={user}
        onRequireAuth={() => {
          setIsCartOpen(false);
          setIsAuthOpen(true);
        }}
      />
    </div>
  );
}
