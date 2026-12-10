import { RefreshCw, XCircle } from 'lucide-react';

export default function OrderHistory({ orders, loading, onRefresh, onCancelOrder }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2>My Order History</h2>
        <button className="btn btn-outline" onClick={onRefresh} disabled={loading}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
          <p className="muted">You have not placed any orders yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {orders.map((order) => {
            const canCancel = ['Pending', 'Accepted'].includes(order.status);
            return (
              <div key={order._id} className="card" style={{ padding: '1rem 1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <div>
                    <span style={{ fontWeight: 700 }}>Order #{order._id.slice(-6).toUpperCase()}</span>
                    <span className="muted" style={{ marginLeft: '0.75rem' }}>
                      {new Date(order.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <span className={`badge badge-${order.status}`}>{order.status}</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginBottom: '0.75rem' }}>
                  {order.items.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem' }}>
                      <span>{item.name} × {item.quantity}</span>
                      <span>₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                  <div style={{ fontWeight: 700 }}>
                    Total ({order.quantity} items): <span style={{ color: 'var(--primary)' }}>₹{order.totalPrice}</span>
                  </div>

                  {canCancel && (
                    <button className="btn btn-danger" onClick={() => onCancelOrder(order._id)}>
                      <XCircle size={16} /> Cancel Order
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
