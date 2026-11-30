import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import burger1 from '../assets/order-1.png';
import burger2 from '../assets/order-2.png';
import burger3 from '../assets/order-3.png';
import './Menu.css';
import { getAuthConfig, getToken } from '../utils/auth';
import { formatDateTime } from '../utils/dateTime';
import { buildApiUrl } from '../utils/api';
import { showAlert } from '../utils/alerts';

const MENU_ITEMS = [
  {
    name: 'Classic Burger',
    price: 8.99,
    description: 'A juicy beef patty with lettuce, tomato, and cheese.',
    image: burger1,
    accent: 'Crowd Favorite'
  },
  {
    name: 'Spicy Burger',
    price: 9.99,
    description: 'A spicy twist with jalapenos and hot sauce vegetables and hummus.',
    image: burger2,
    accent: 'Bold Heat'
  },
  {
    name: 'Veggie Burger',
    price: 7.99,
    description: 'A healthy choice with grilled vegetables and hummus.',
    image: burger3,
    accent: 'Lighter Pick'
  }
];

function Menu() {
  const [orderItems, setOrderItems] = useState([]);
  const [notes, setNotes] = useState('');
  const [orders, setOrders] = useState([]);
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [editNotes, setEditNotes] = useState('');
  const [editItems, setEditItems] = useState([]);
  const navigate = useNavigate();

  const totalItems = orderItems.reduce((sum, order) => sum + order.quantity, 0);
  const totalPrice = orderItems.reduce((total, order) => total + (order.price * order.quantity), 0);

  const loadOrders = async () => {
    try {
      const res = await axios.get(buildApiUrl('/order/mine'), getAuthConfig());
      setOrders(res.data);
    } catch (err) {
      showAlert('We could not load your previous orders right now.');
    }
  };

  useEffect(() => {
    if (getToken()) {
      loadOrders();
    }
  }, []);

  const handleOrder = (item, price) => {
    const existingItem = orderItems.find((order) => order.item === item);

    if (existingItem) {
      setOrderItems(
        orderItems.map((order) =>
          order.item === item ? { ...order, quantity: order.quantity + 1 } : order
        )
      );
    } else {
      setOrderItems([...orderItems, { item, price, quantity: 1 }]);
    }
  };

  const removeItem = (itemToRemove) => {
    setOrderItems(orderItems.filter((order) => order.item !== itemToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (orderItems.length === 0) {
      showAlert('Please add at least one item to your order.');
      return;
    }

    const token = getToken();
    if (!token) {
      showAlert('You must be logged in to place an order.');
      return;
    }

    const items = orderItems.map((order) => ({
      name: order.item,
      quantity: order.quantity,
      price: order.price
    }));

    try {
      await axios.post(
        buildApiUrl('/order/new'),
        { items, total: totalPrice, notes },
        getAuthConfig()
      );

      showAlert('Order placed successfully!');
      setOrderItems([]);
      setNotes('');
      loadOrders();
      navigate('/success');
    } catch (err) {
      showAlert(err.response?.data?.error || 'Failed to place order. Please try again.');
    }
  };

  const startEditing = (order) => {
    setEditingOrderId(order._id);
    setEditNotes(order.notes || '');
    setEditItems(order.items.map((item) => ({ ...item })));
  };

  const addEditItem = (menuItem) => {
    setEditItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.name === menuItem.name);

      if (existingItem) {
        return currentItems.map((item) =>
          item.name === menuItem.name
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentItems, { name: menuItem.name, price: menuItem.price, quantity: 1 }];
    });
  };

  const updateEditQuantity = (itemName, delta) => {
    setEditItems((currentItems) =>
      currentItems.map((item) =>
        item.name === itemName
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    );
  };

  const removeEditItem = (itemName) => {
    setEditItems((currentItems) => currentItems.filter((item) => item.name !== itemName));
  };

  const editTotal = editItems.reduce(
    (sum, item) => sum + (Number(item.price) * Number(item.quantity)),
    0
  );

  const saveOrder = async (orderId) => {
    try {
      if (editItems.length === 0) {
        showAlert('An order must include at least one item.');
        return;
      }

      await axios.put(
        buildApiUrl(`/order/${orderId}`),
        { notes: editNotes, items: editItems, total: editTotal },
        getAuthConfig()
      );
      setEditingOrderId(null);
      setEditNotes('');
      setEditItems([]);
      showAlert('Your order was updated successfully.');
      loadOrders();
    } catch (err) {
      showAlert(err.response?.data?.error || 'We could not update that order.');
    }
  };

  const deleteOrder = async (orderId) => {
    try {
      await axios.delete(buildApiUrl(`/order/${orderId}`), getAuthConfig());
      showAlert('The order was removed successfully.');
      loadOrders();
    } catch (err) {
      showAlert(err.response?.data?.error || 'We could not delete that order.');
    }
  };

  const cancelEdit = () => {
    setEditingOrderId(null);
    setEditNotes('');
    setEditItems([]);
  };

  return (
    <section className="menu-modern">
      <div className="menu-modern__hero">
        <div className="menu-modern__hero-copy">
          <p className="menu-modern__eyebrow">Burger House Menu</p>
          <h2>Pick your burger, shape your order, and keep everything in one place.</h2>
          <p className="menu-modern__lead">
            Built for quick cravings, custom notes, and easy reordering whenever you are hungry.
          </p>
        </div>

        <div className="menu-modern__hero-stats">
          <div className="menu-modern__stat">
            <span className="menu-modern__stat-value">{MENU_ITEMS.length}</span>
            <span className="menu-modern__stat-label">Signature Picks</span>
          </div>
          <div className="menu-modern__stat">
            <span className="menu-modern__stat-value">{totalItems}</span>
            <span className="menu-modern__stat-label">Items In Cart</span>
          </div>
          <div className="menu-modern__stat">
            <span className="menu-modern__stat-value">${totalPrice.toFixed(2)}</span>
            <span className="menu-modern__stat-label">Current Total</span>
          </div>
        </div>
      </div>

      <div className="menu-modern__layout">
        <div className="menu-modern__menu-panel">
          <div className="menu-modern__section-head">
            <p className="menu-modern__eyebrow">Order Now</p>
            <h3>Our menu</h3>
          </div>

          <div className="menu-modern__grid">
            {MENU_ITEMS.map((menuItem) => (
              <article className="menu-modern__card" key={menuItem.name}>
                <div className="menu-modern__image-wrap">
                  <img src={menuItem.image} className="menu-modern__image" alt={menuItem.name} />
                  <span className="menu-modern__badge">{menuItem.accent}</span>
                </div>
                <div className="menu-modern__card-body">
                  <div className="menu-modern__card-top">
                    <h4>{menuItem.name}</h4>
                    <span className="menu-modern__price">${menuItem.price.toFixed(2)}</span>
                  </div>
                  <p>{menuItem.description}</p>
                  <button
                    onClick={() => handleOrder(menuItem.name, menuItem.price)}
                    className="btn btn-primary"
                    type="button"
                  >
                    Add to Order
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="menu-modern__summary-panel">
          <div className="menu-modern__section-head">
            <p className="menu-modern__eyebrow">Cart Summary</p>
            <h3>Your order</h3>
          </div>

          {orderItems.length > 0 ? (
            <form className="order-summary" onSubmit={handleSubmit}>
              <div className="menu-modern__cart-list">
                {orderItems.map((order, index) => (
                  <div key={index} className="menu-modern__cart-item">
                    <div>
                      <strong>{order.item}</strong>
                      <p>Quantity: {order.quantity}</p>
                    </div>
                    <div className="menu-modern__cart-item-side">
                      <span>${(order.price * order.quantity).toFixed(2)}</span>
                      <button onClick={() => removeItem(order.item)} className="btn btn-danger btn-sm" type="button">
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="menu-modern__total-card">
                <span>Total Price</span>
                <strong>${totalPrice.toFixed(2)}</strong>
              </div>

              <div className="form-group">
                <label htmlFor="notes" className="text-warning">Special Notes</label>
                <textarea
                  id="notes"
                  className="form-control"
                  rows="4"
                  placeholder="Any special instructions..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                ></textarea>
              </div>

              <button className="btn btn-success mt-3" type="submit">
                Proceed to Checkout
              </button>
            </form>
          ) : (
            <div className="menu-modern__empty">
              <div className="menu-modern__empty-icon">BH</div>
              <h4>Your cart is empty</h4>
              <p>Add a burger from the menu and your order summary will appear here.</p>
            </div>
          )}
        </aside>
      </div>

      <div className="menu-modern__orders-panel">
        <div className="menu-modern__section-head">
          <p className="menu-modern__eyebrow">Order History</p>
          <h3>My orders</h3>
        </div>

        {orders.length === 0 ? (
          <div className="menu-modern__empty">
            <div className="menu-modern__empty-icon">0</div>
            <h4>No saved orders yet</h4>
            <p>Your recent orders will appear here after checkout.</p>
          </div>
        ) : (
          <div className="menu-modern__history">
            {orders.map((order) => (
              <article className="menu-modern__history-card" key={order._id}>
                <div className="menu-modern__history-top">
                  <div>
                    <h4>Order Total: ${order.total?.toFixed(2)}</h4>
                    <p className="menu-modern__status">Status: {order.status}</p>
                  </div>
                  <small>{formatDateTime(order.createdAt)}</small>
                </div>

                {editingOrderId === order._id ? (
                  <>
                    <div className="menu-modern__edit-block">
                      <h5>Edit Items</h5>
                      {editItems.map((item) => (
                        <div
                          key={`${order._id}-${item.name}`}
                          className="menu-modern__edit-item"
                        >
                          <span>{item.name} - ${Number(item.price).toFixed(2)}</span>
                          <div className="menu-modern__edit-actions">
                            <button
                              className="btn btn-sm btn-outline-light"
                              onClick={() => updateEditQuantity(item.name, -1)}
                              type="button"
                            >
                              -
                            </button>
                            <span>{item.quantity}</span>
                            <button
                              className="btn btn-sm btn-outline-light"
                              onClick={() => updateEditQuantity(item.name, 1)}
                              type="button"
                            >
                              +
                            </button>
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => removeEditItem(item.name)}
                              type="button"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}

                      <p className="menu-modern__updated-total">Updated Total: ${editTotal.toFixed(2)}</p>

                      <div className="menu-modern__quick-add">
                        {MENU_ITEMS.map((menuItem) => (
                          <button
                            key={`edit-${menuItem.name}`}
                            className="btn btn-sm btn-warning"
                            onClick={() => addEditItem(menuItem)}
                            type="button"
                          >
                            Add {menuItem.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <textarea
                      className="form-control mb-3"
                      rows="3"
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="Update your special notes"
                    />
                    <div className="menu-modern__history-actions">
                      <button className="btn btn-success" onClick={() => saveOrder(order._id)} type="button">
                        Save
                      </button>
                      <button className="btn btn-outline-light" onClick={cancelEdit} type="button">
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="menu-modern__order-items">
                      {order.items.map((item, index) => (
                        <div className="menu-modern__order-item" key={`${order._id}-${index}`}>
                          <span>{item.name} x {item.quantity}</span>
                          <strong>${Number(item.price * item.quantity).toFixed(2)}</strong>
                        </div>
                      ))}
                    </div>
                    <p className="menu-modern__notes"><strong>Notes:</strong> {order.notes || 'No notes added.'}</p>
                    <div className="menu-modern__history-actions">
                      <button className="btn btn-warning" onClick={() => startEditing(order)} type="button">
                        Edit Order
                      </button>
                      <button className="btn btn-danger" onClick={() => deleteOrder(order._id)} type="button">
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Menu;
