import { useState } from 'react';
import { Plus, Trash2, Edit3, RefreshCw } from 'lucide-react';

const CATEGORIES = ['Breakfast', 'Snacks', 'Meals', 'Beverages', 'Desserts', 'Fast Food'];
const ORDER_STATUSES = ['Pending', 'Accepted', 'Preparing', 'Ready', 'Completed', 'Cancelled'];

const emptyForm = {
  name: '',
  description: '',
  price: '',
  category: 'Snacks',
  image: '',
  availability: true,
};

export default function AdminDashboard({
  foods,
  orders,
  onAddFood,
  onUpdateFood,
  onDeleteFood,
  onUpdateOrderStatus,
  onRefresh,
}) {
  const [tab, setTab] = useState('foods');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const startEdit = (food) => {
    setEditingId(food._id);
    setForm({
      name: food.name,
      description: food.description,
      price: String(food.price),
      category: food.category,
      image: food.image || '',
      availability: food.availability,
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmitFood = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        category: form.category,
        availability: Boolean(form.availability),
      };
      if (form.image.trim()) {
        payload.image = form.image.trim();
      }
      if (editingId) {
        await onUpdateFood(editingId, payload);
      } else {
        await onAddFood(payload);
      }
      resetForm();
    } finally {
      setSubmitting(false);
    }
  };

  const pendingCount = orders.filter((o) => ['Pending', 'Accepted', 'Preparing'].includes(o.status)).length;
  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalPrice, 0);

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="muted">Menu Items</div>
          <div className="stat-value">{foods.length}</div>
        </div>
        <div className="stat-card">
          <div className="muted">Total Orders</div>
          <div className="stat-value">{orders.length}</div>
        </div>
        <div className="stat-card">
          <div className="muted">Active Queue</div>
          <div className="stat-value">{pendingCount}</div>
        </div>
        <div className="stat-card">
          <div className="muted">Revenue (Non-Cancelled)</div>
          <div className="stat-value">₹{totalRevenue}</div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className={`btn ${tab === 'foods' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('foods')}>
            Food Management
          </button>
          <button className={`btn ${tab === 'orders' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('orders')}>
            Order Management ({orders.length})
          </button>
        </div>

        <button className="btn btn-outline" onClick={onRefresh}>
          <RefreshCw size={16} /> Refresh Data
        </button>
      </div>

      {tab === 'foods' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 360px) 1fr', gap: '1.25rem', alignItems: 'start' }}>
          <form className="card" style={{ padding: '1.25rem' }} onSubmit={handleSubmitFood}>
            <h3 style={{ marginBottom: '1rem' }}>{editingId ? 'Edit Food Item' : 'Add New Food Item'}</h3>

            <div className="form-group">
              <label>Food Name</label>
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Veg Puff"
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <input
                className="input"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Flaky baked puff pastry"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group">
                <label>Price (₹)</label>
                <input
                  className="input"
                  type="number"
                  min="1"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  className="select"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Image URL (optional)</label>
              <input
                className="input"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="https://..."
              />
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '0.9rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.availability}
                onChange={(e) => setForm({ ...form, availability: e.target.checked })}
              />
              Available for Pre-Order
            </label>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-primary" type="submit" style={{ flex: 1 }} disabled={submitting}>
                <Plus size={16} /> {editingId ? 'Update Food' : 'Add Food'}
              </button>
              {editingId && (
                <button className="btn btn-outline" type="button" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {foods.map((food) => (
                  <tr key={food._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{food.name}</div>
                      <div className="muted" style={{ fontSize: '0.8rem' }}>{food.description}</div>
                    </td>
                    <td>{food.category}</td>
                    <td>₹{food.price}</td>
                    <td>
                      <button
                        className={`badge ${food.availability ? 'badge-available' : 'badge-unavailable'}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                        onClick={() => onUpdateFood(food._id, { availability: !food.availability })}
                        title="Click to toggle availability"
                      >
                        {food.availability ? 'Available' : 'Unavailable'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button className="btn btn-outline" style={{ padding: '0.35rem 0.6rem' }} onClick={() => startEdit(food)}>
                          <Edit3 size={14} />
                        </button>
                        <button className="btn btn-danger" style={{ padding: '0.35rem 0.6rem' }} onClick={() => onDeleteFood(food._id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Student</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>#{order._id.slice(-6).toUpperCase()}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{order.userId?.name || 'Student'}</div>
                    <div className="muted" style={{ fontSize: '0.8rem' }}>{order.userId?.email}</div>
                  </td>
                  <td>
                    {order.items.map((item, idx) => (
                      <div key={idx} style={{ fontSize: '0.85rem' }}>
                        {item.name} × {item.quantity}
                      </div>
                    ))}
                  </td>
                  <td style={{ fontWeight: 700 }}>₹{order.totalPrice}</td>
                  <td>
                    <span className={`badge badge-${order.status}`}>{order.status}</span>
                  </td>
                  <td>
                    <select
                      className="select"
                      style={{ width: 'auto', padding: '0.35rem 0.6rem' }}
                      value={order.status}
                      onChange={(e) => onUpdateOrderStatus(order._id, e.target.value)}
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
