import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onRemove,
  onPlaceOrder,
  placingOrder,
  user,
  onRequireAuth,
}) {
  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.food.price * item.quantity, 0);

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShoppingBag size={20} /> Your Pre-Order Cart
          </h2>
          <button className="btn btn-ghost" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {cart.length === 0 ? (
            <p className="muted" style={{ textAlign: 'center', marginTop: '3rem' }}>
              Your cart is empty. Add delicious items from the canteen menu!
            </p>
          ) : (
            cart.map(({ food, quantity }) => (
              <div
                key={food._id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  padding: '0.75rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{food.name}</div>
                  <div className="muted">₹{food.price} × {quantity} = ₹{food.price * quantity}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <button className="btn btn-outline" style={{ padding: '0.3rem' }} onClick={() => onUpdateQty(food._id, quantity - 1)}>
                    <Minus size={14} />
                  </button>
                  <span style={{ minWidth: '22px', textAlign: 'center', fontWeight: 600 }}>{quantity}</span>
                  <button className="btn btn-outline" style={{ padding: '0.3rem' }} onClick={() => onUpdateQty(food._id, quantity + 1)}>
                    <Plus size={14} />
                  </button>
                  <button className="btn btn-danger" style={{ padding: '0.3rem' }} onClick={() => onRemove(food._id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.85rem', fontWeight: 700, fontSize: '1.05rem' }}>
            <span>Estimated Total</span>
            <span>₹{subtotal}</span>
          </div>

          {!user ? (
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={onRequireAuth}>
              Login as Student to Place Order
            </button>
          ) : user.role !== 'student' ? (
            <p className="muted" style={{ textAlign: 'center' }}>
              Only student accounts can place food orders.
            </p>
          ) : (
            <button
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={cart.length === 0 || placingOrder}
              onClick={onPlaceOrder}
            >
              {placingOrder ? 'Placing Order...' : 'Place Pre-Order'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
