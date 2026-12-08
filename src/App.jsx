
import React, { useEffect, useState } from 'react';

const API = 'http://localhost:5000/api';

const initialFood = {
  name: '',
  price: '',
  category: 'Snacks',
  image: '',
  available: true
};

const pickupSlots = [
  '10:30 AM - 10:45 AM',
  '11:00 AM - 11:15 AM',
  '12:30 PM - 12:45 PM',
  '01:00 PM - 01:15 PM',
  '03:00 PM - 03:15 PM'
];

export default function App() {
  const [page, setPage] = useState('home');
  const [foods, setFoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);

  const [student, setStudent] = useState({
    studentName: '',
    rollNumber: '',
    pickupTime: ''
  });

  const [foodForm, setFoodForm] = useState(initialFood);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const money = (value) =>
    `₹${Number(value || 0).toFixed(2)}`;

  const request = async (url, options = {}) => {
    const response = await fetch(`${API}${url}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      const [foodData, orderData] = await Promise.all([
        request('/foods'),
        request('/orders')
      ]);

      setFoods(foodData);
      setOrders(orderData);
    } catch (err) {
      setError(err.message + '. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addToCart = (food) => {
    setCart((current) => {
      const existing = current.find(
        (item) => item._id === food._id
      );

      if (existing) {
        return current.map((item) =>
          item._id === food._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...current, { ...food, quantity: 1 }];
    });

    setSuccess(`${food.name} added to cart!`);
    setTimeout(() => setSuccess(''), 2000);
  };

  const changeQuantity = (id, amount) => {
    setCart((current) =>
      current
        .map((item) =>
          item._id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id) => {
    setCart((current) =>
      current.filter((item) => item._id !== id)
    );
  };

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const placeOrder = async (event) => {
    event.preventDefault();

    if (cart.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    try {
      setError('');

      const orderData = {
        ...student,
        items: cart.map((item) => ({
          foodId: item._id,
          quantity: item.quantity
        }))
      };

      const result = await request('/orders', {
        method: 'POST',
        body: JSON.stringify(orderData)
      });

      setSelectedOrder(result.order);
      setCart([]);

      setStudent({
        studentName: '',
        rollNumber: '',
        pickupTime: ''
      });

      await loadData();
      setPage('success');
    } catch (err) {
      setError(err.message);
    }
  };

  const saveFood = async (event) => {
    event.preventDefault();

    try {
      const payload = {
        ...foodForm,
        price: Number(foodForm.price)
      };

      if (editingId) {
        await request(`/foods/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload)
        });

        setSuccess('Food item updated successfully!');
      } else {
        await request('/foods', {
          method: 'POST',
          body: JSON.stringify(payload)
        });

        setSuccess('Food item added successfully!');
      }

      setFoodForm(initialFood);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const editFood = (food) => {
    setEditingId(food._id);

    setFoodForm({
      name: food.name,
      price: food.price,
      category: food.category || 'Snacks',
      image: food.image || '',
      available: food.available
    });

    setPage('admin');
  };

  const deleteFood = async (id) => {
    if (!window.confirm('Delete this food item?')) return;

    try {
      await request(`/foods/${id}`, {
        method: 'DELETE'
      });

      await loadData();
      setSuccess('Food item deleted successfully!');
    } catch (err) {
      setError(err.message);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await request(`/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });

      await loadData();
      setSuccess('Order status updated!');
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleAvailability = async (food) => {
    try {
      await request(`/foods/${food._id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          available: !food.available
        })
      });

      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredFoods = foods.filter((food) => {
    const matchesSearch = food.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === 'All' || food.category === category;

    return matchesSearch && matchesCategory;
  });

  const categories = [
    'All',
    ...new Set(foods.map((food) => food.category).filter(Boolean))
  ];

  const totalSales = orders
    .filter((order) => order.status === 'Collected')
    .reduce((sum, order) => sum + order.totalAmount, 0);

  const pendingOrders = orders.filter(
    (order) => order.status === 'Pending'
  ).length;

  const preparingOrders = orders.filter(
    (order) => order.status === 'Preparing'
  ).length;

  const styles = {
    app: {
      minHeight: '100vh',
      background: '#f8fafc',
      color: '#172033',
      fontFamily: 'Arial, sans-serif'
    },
    header: {
      background: '#ffffff',
      padding: '16px 6%',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 15,
      boxShadow: '0 2px 10px #00000010',
      position: 'sticky',
      top: 0,
      zIndex: 10
    },
    logo: {
      color: '#16845b',
      fontSize: 25,
      fontWeight: 800,
      cursor: 'pointer'
    },
    nav: {
      display: 'flex',
      gap: 10,
      flexWrap: 'wrap'
    },
    navButton: {
      border: 'none',
      background: '#f1f5f9',
      padding: '10px 15px',
      borderRadius: 8,
      cursor: 'pointer',
      fontWeight: 600
    },
    activeButton: {
      background: '#16845b',
      color: 'white'
    },
    container: {
      width: '88%',
      maxWidth: 1250,
      margin: 'auto',
      padding: '35px 0'
    },
    hero: {
      background: 'linear-gradient(120deg, #dff7eb, #effcf5)',
      borderRadius: 20,
      padding: '55px 35px',
      marginBottom: 35
    },
    title: {
      fontSize: 32,
      marginBottom: 12
    },
    subtitle: {
      color: '#64748b',
      lineHeight: 1.6
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
      gap: 22
    },
    card: {
      background: 'white',
      borderRadius: 15,
      overflow: 'hidden',
      boxShadow: '0 3px 15px #0000000d',
      border: '1px solid #e5e7eb'
    },
    cardImage: {
      width: '100%',
      height: 175,
      objectFit: 'cover',
      background: '#e2e8f0'
    },
    cardBody: {
      padding: 18
    },
    button: {
      border: 'none',
      background: '#16845b',
      color: 'white',
      padding: '11px 17px',
      borderRadius: 8,
      cursor: 'pointer',
      fontWeight: 700
    },
    secondaryButton: {
      border: 'none',
      background: '#e2e8f0',
      color: '#172033',
      padding: '10px 15px',
      borderRadius: 8,
      cursor: 'pointer'
    },
    input: {
      width: '100%',
      padding: 12,
      border: '1px solid #cbd5e1',
      borderRadius: 8,
      boxSizing: 'border-box',
      marginTop: 7,
      marginBottom: 15,
      fontSize: 15
    },
    panel: {
      background: 'white',
      borderRadius: 14,
      padding: 22,
      marginBottom: 22,
      border: '1px solid #e5e7eb'
    },
    stats: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: 16,
      marginBottom: 25
    },
    stat: {
      background: 'white',
      borderRadius: 13,
      padding: 22,
      border: '1px solid #e5e7eb'
    },
    tableWrap: {
      overflowX: 'auto'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      minWidth: 650
    },
    cell: {
      padding: 13,
      borderBottom: '1px solid #e5e7eb',
      textAlign: 'left'
    },
    footer: {
      background: '#172033',
      color: 'white',
      textAlign: 'center',
      padding: 25,
      marginTop: 45
    }
  };

  const navItems = [
    ['home', 'Home'],
    ['menu', 'Menu'],
    ['cart', `🛒 Cart (${cartCount})`],
    ['myorders', 'My Orders'],
    ['admin', 'Admin']
  ];

  const FoodCard = ({ food }) => (
    <div style={styles.card}>
      {food.image ? (
        <img
          src={food.image}
          alt={food.name}
          style={styles.cardImage}
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
      ) : (
        <div style={{
          ...styles.cardImage,
          display: 'grid',
          placeItems: 'center',
          fontSize: 55
        }}>
          🍽️
        </div>
      )}

      <div style={styles.cardBody}>
        <small style={{ color: '#16845b', fontWeight: 700 }}>
          {food.category}
        </small>

        <h3>{food.name}</h3>

        <h2 style={{ color: '#16845b' }}>
          {money(food.price)}
        </h2>

        <p style={{ color: food.available ? '#16845b' : '#dc2626' }}>
          {food.available ? 'Available' : 'Currently unavailable'}
        </p>

        <button
          style={{
            ...styles.button,
            width: '100%',
            opacity: food.available ? 1 : 0.5
          }}
          disabled={!food.available}
          onClick={() => addToCart(food)}
        >
          Add to Cart
        </button>
      </div>
    </div>
  );

  return (
    <div style={styles.app}>
      <header style={styles.header}>
        <div
          style={styles.logo}
          onClick={() => setPage('home')}
        >
          🍴 CanteenGo
        </div>

        <nav style={styles.nav}>
          {navItems.map(([id, label]) => (
            <button
              key={id}
              style={{
                ...styles.navButton,
                ...(page === id ? styles.activeButton : {})
              }}
              onClick={() => {
                setPage(id);
                setError('');
                setSuccess('');
              }}
            >
              {label}
              {id === 'myorders' ? ` (${orders.length})` : ''}
            </button>
          ))}
        </nav>
      </header>

      <main style={styles.container}>
        {error && (
          <div style={{
            ...styles.panel,
            color: '#b91c1c',
            background: '#fef2f2'
          }}>
            {error}
            <button
              style={{ ...styles.secondaryButton, float: 'right' }}
              onClick={() => setError('')}
            >
              Close
            </button>
          </div>
        )}

        {success && (
          <div style={{
            ...styles.panel,
            color: '#166534',
            background: '#f0fdf4'
          }}>
            {success}
          </div>
        )}

        {loading ? (
          <div style={styles.panel}>
            Loading CanteenGo data...
          </div>
        ) : (
          <>
            {page === 'home' && (
              <>
                <section style={styles.hero}>
                  <h1 style={{ ...styles.title, color: '#126b4a' }}>
                    Fresh Food. Easy Ordering.
                  </h1>

                  <p style={styles.subtitle}>
                    Welcome to CanteenGo! Browse your favourite
                    canteen food, order online and collect it
                    at your preferred time.
                  </p>

                  <button
                    style={styles.button}
                    onClick={() => setPage('menu')}
                  >
                    Explore Menu →
                  </button>
                </section>

                <h2>Popular Food Items</h2>

                {foods.filter((food) => food.available).length === 0 ? (
                  <div style={styles.panel}>
                    No food items have been added yet.
                  </div>
                ) : (
                  <div style={styles.grid}>
                    {foods.filter((food) => food.available)
                      .slice(0, 3)
                      .map((food) => (
                        <FoodCard key={food._id} food={food} />
                      ))}
                  </div>
                )}

                <div style={{
                  ...styles.panel,
                  marginTop: 35,
                  background: '#effcf5'
                }}>
                  <h2>Why CanteenGo?</h2>
                  <div style={styles.grid}>
                    <div>
                      <h3>🛒 Easy Ordering</h3>
                      <p>Order your favourite food online.</p>
                    </div>
                    <div>
                      <h3>⏰ Save Time</h3>
                      <p>Choose a convenient pickup time.</p>
                    </div>
                    <div>
                      <h3>📦 Order Tracking</h3>
                      <p>Follow your order status.</p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {page === 'menu' && (
              <>
                <h1 style={styles.title}>Our Food Menu</h1>

                <input
                  style={styles.input}
                  placeholder="Search food items..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <div style={{
                  display: 'flex',
                  gap: 8,
                  flexWrap: 'wrap',
                  marginBottom: 25
                }}>
                  {categories.map((item) => (
                    <button
                      key={item}
                      style={{
                        ...styles.navButton,
                        ...(category === item ? styles.activeButton : {})
                      }}
                      onClick={() => setCategory(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                {filteredFoods.length === 0 ? (
                  <div style={styles.panel}>
                    No food items found.
                  </div>
                ) : (
                  <div style={styles.grid}>
                    {filteredFoods.map((food) => (
                      <FoodCard key={food._id} food={food} />
                    ))}
                  </div>
                )}
              </>
            )}

            {page === 'cart' && (
              <>
                <h1 style={styles.title}>🛒 Your Cart</h1>
                <p style={styles.subtitle}>
                  Review your selected food items before checkout.
                </p>

                {cart.length === 0 ? (
                  <section style={{
                    ...styles.panel,
                    textAlign: 'center',
                    padding: 45
                  }}>
                    <div style={{ fontSize: 55 }}>🛒</div>
                    <h2>Your cart is empty!</h2>
                    <p>Explore our menu and add your favourite food.</p>
                    <button
                      style={styles.button}
                      onClick={() => setPage('menu')}
                    >
                      Explore Menu
                    </button>
                  </section>
                ) : (
                  <section style={styles.panel}>
                    {cart.map((item) => (
                      <div
                        key={item._id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 15,
                          borderBottom: '1px solid #eee',
                          padding: '18px 0',
                          flexWrap: 'wrap'
                        }}
                      >
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 15
                        }}>
                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.name}
                              style={{
                                width: 85,
                                height: 75,
                                objectFit: 'cover',
                                borderRadius: 10
                              }}
                            />
                          )}

                          <div>
                            <h3 style={{ margin: '0 0 6px' }}>
                              {item.name}
                            </h3>
                            <p style={{ margin: 0, color: '#64748b' }}>
                              {money(item.price)} each
                            </p>
                          </div>
                        </div>

                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12
                        }}>
                          <button
                            style={styles.secondaryButton}
                            onClick={() => changeQuantity(item._id, -1)}
                          >
                            −
                          </button>

                          <strong>{item.quantity}</strong>

                          <button
                            style={styles.secondaryButton}
                            onClick={() => changeQuantity(item._id, 1)}
                          >
                            +
                          </button>
                        </div>

                        <div>
                          <strong>
                            {money(item.price * item.quantity)}
                          </strong>

                          <button
                            style={{
                              ...styles.secondaryButton,
                              marginLeft: 12,
                              color: '#b91c1c'
                            }}
                            onClick={() => removeFromCart(item._id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}

                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 15,
                      marginTop: 25
                    }}>
                      <h2>Total: {money(cartTotal)}</h2>

                      <button
                        style={styles.button}
                        onClick={() => setPage('checkout')}
                      >
                        Proceed to Checkout →
                      </button>
                    </div>
                  </section>
                )}

                <button
                  style={styles.secondaryButton}
                  onClick={() => setPage('menu')}
                >
                  ← Continue Shopping
                </button>
              </>
            )}

            {page === 'checkout' && (
              <>
                <h1 style={styles.title}>Checkout</h1>

                {cart.length === 0 ? (
                  <section style={styles.panel}>
                    <h2>Your cart is empty.</h2>
                    <button
                      style={styles.button}
                      onClick={() => setPage('menu')}
                    >
                      Explore Menu
                    </button>
                  </section>
                ) : (
                  <>
                    <section style={styles.panel}>
                      <h2>Order Summary</h2>

                      {cart.map((item) => (
                        <p key={item._id}>
                          {item.name} × {item.quantity}
                          {' — '}
                          {money(item.price * item.quantity)}
                        </p>
                      ))}

                      <h2>Total: {money(cartTotal)}</h2>
                    </section>

                    <form
                      style={styles.panel}
                      onSubmit={placeOrder}
                    >
                      <h2>Student Details</h2>

                      <label>Student Name</label>
                      <input
                        style={styles.input}
                        required
                        placeholder="Enter your name"
                        value={student.studentName}
                        onChange={(e) =>
                          setStudent({
                            ...student,
                            studentName: e.target.value
                          })
                        }
                      />

                      <label>Roll Number</label>
                      <input
                        style={styles.input}
                        required
                        placeholder="Enter your roll number"
                        value={student.rollNumber}
                        onChange={(e) =>
                          setStudent({
                            ...student,
                            rollNumber: e.target.value
                          })
                        }
                      />

                      <label>Choose Pickup Time</label>
                      <select
                        style={styles.input}
                        required
                        value={student.pickupTime}
                        onChange={(e) =>
                          setStudent({
                            ...student,
                            pickupTime: e.target.value
                          })
                        }
                      >
                        <option value="">Select a pickup time</option>
                        {pickupSlots.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>

                      <button
                        style={styles.button}
                        disabled={cart.length === 0}
                      >
                        Confirm and Place Order
                      </button>

                      <button
                        type="button"
                        style={{
                          ...styles.secondaryButton,
                          marginLeft: 10
                        }}
                        onClick={() => setPage('cart')}
                      >
                        Back to Cart
                      </button>
                    </form>
                  </>
                )}
              </>
            )}

            {page === 'success' && (
              <section style={{
                ...styles.panel,
                textAlign: 'center',
                padding: 45
              }}>
                <div style={{ fontSize: 60 }}>✅</div>

                <h1 style={{ color: '#16845b' }}>
                  Order Placed Successfully!
                </h1>

                <p>Your order has been saved.</p>

                {selectedOrder && (
                  <>
                    <h3>Order ID</h3>
                    <p>{selectedOrder._id}</p>
                    <h2>{money(selectedOrder.totalAmount)}</h2>
                    <p>Pickup: {selectedOrder.pickupTime}</p>
                    <p>Status: {selectedOrder.status}</p>
                  </>
                )}

                <button
                  style={styles.button}
                  onClick={() => setPage('myorders')}
                >
                  View My Orders
                </button>
              </section>
            )}

            {page === 'myorders' && (
              <>
                <h1 style={styles.title}>My Orders</h1>

                <p style={styles.subtitle}>
                  Orders are currently shown from the shared database.
                  This prototype does not yet have student login or
                  private order filtering.
                </p>

                {orders.length === 0 ? (
                  <div style={styles.panel}>
                    No orders found.
                  </div>
                ) : (
                  orders.map((order) => (
                    <section
                      key={order._id}
                      style={styles.panel}
                    >
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 12
                      }}>
                        <div>
                          <h3>Order #{order._id.slice(-6)}</h3>
                          <p>{order.studentName}</p>
                          <p>Roll No: {order.rollNumber}</p>
                          <p>Pickup: {order.pickupTime}</p>
                        </div>

                        <div>
                          <h2>{money(order.totalAmount)}</h2>
                          <strong style={{ color: '#16845b' }}>
                            {order.status}
                          </strong>
                        </div>
                      </div>

                      {order.items.map((item, index) => (
                        <p key={index}>
                          {item.name} × {item.quantity}
                        </p>
                      ))}
                    </section>
                  ))
                )}
              </>
            )}

            {page === 'admin' && (
              <>
                <h1 style={styles.title}>Admin Dashboard</h1>

                <div style={styles.stats}>
                  <div style={styles.stat}>
                    <p>Total Orders</p>
                    <h2>{orders.length}</h2>
                  </div>

                  <div style={styles.stat}>
                    <p>Pending Orders</p>
                    <h2>{pendingOrders}</h2>
                  </div>

                  <div style={styles.stat}>
                    <p>Preparing Orders</p>
                    <h2>{preparingOrders}</h2>
                  </div>

                  <div style={styles.stat}>
                    <p>Menu Items</p>
                    <h2>{foods.length}</h2>
                  </div>

                  <div style={styles.stat}>
                    <p>Collected Sales</p>
                    <h2>{money(totalSales)}</h2>
                  </div>
                </div>

                <section style={styles.panel}>
                  <h2>
                    {editingId ? 'Edit Food Item' : 'Add New Food'}
                  </h2>

                  <form onSubmit={saveFood}>
                    <label>Food Name</label>
                    <input
                      style={styles.input}
                      required
                      value={foodForm.name}
                      onChange={(e) =>
                        setFoodForm({
                          ...foodForm,
                          name: e.target.value
                        })
                      }
                    />

                    <label>Price (₹)</label>
                    <input
                      style={styles.input}
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={foodForm.price}
                      onChange={(e) =>
                        setFoodForm({
                          ...foodForm,
                          price: e.target.value
                        })
                      }
                    />

                    <label>Category</label>
                    <select
                      style={styles.input}
                      value={foodForm.category}
                      onChange={(e) =>
                        setFoodForm({
                          ...foodForm,
                          category: e.target.value
                        })
                      }
                    >
                      <option>Snacks</option>
                      <option>Meals</option>
                      <option>Beverages</option>
                      <option>Breakfast</option>
                      <option>Desserts</option>
                    </select>

                    <label>Image URL (optional)</label>
                    <input
                      style={styles.input}
                      type="url"
                      value={foodForm.image}
                      onChange={(e) =>
                        setFoodForm({
                          ...foodForm,
                          image: e.target.value
                        })
                      }
                    />

                    <label>
                      <input
                        type="checkbox"
                        checked={foodForm.available}
                        onChange={(e) =>
                          setFoodForm({
                            ...foodForm,
                            available: e.target.checked
                          })
                        }
                      />
                      {' '}Available
                    </label>

                    <br /><br />

                    <button style={styles.button}>
                      {editingId ? 'Update Food' : 'Add Food'}
                    </button>

                    {editingId && (
                      <button
                        type="button"
                        style={{
                          ...styles.secondaryButton,
                          marginLeft: 10
                        }}
                        onClick={() => {
                          setEditingId(null);
                          setFoodForm(initialFood);
                        }}
                      >
                        Cancel Edit
                      </button>
                    )}
                  </form>
                </section>

                <section style={styles.panel}>
                  <h2>Manage Food Items</h2>

                  {foods.length === 0 ? (
                    <p>No food items added yet.</p>
                  ) : (
                    <div style={styles.tableWrap}>
                      <table style={styles.table}>
                        <thead>
                          <tr>
                            <th style={styles.cell}>Food</th>
                            <th style={styles.cell}>Price</th>
                            <th style={styles.cell}>Availability</th>
                            <th style={styles.cell}>Actions</th>
                          </tr>
                        </thead>

                        <tbody>
                          {foods.map((food) => (
                            <tr key={food._id}>
                              <td style={styles.cell}>
                                {food.name}
                              </td>

                              <td style={styles.cell}>
                                {money(food.price)}
                              </td>

                              <td style={styles.cell}>
                                {food.available
                                  ? 'Available'
                                  : 'Unavailable'}
                              </td>

                              <td style={styles.cell}>
                                <button
                                  style={styles.secondaryButton}
                                  onClick={() => editFood(food)}
                                >
                                  Edit
                                </button>

                                <button
                                  style={{
                                    ...styles.secondaryButton,
                                    margin: 5
                                  }}
                                  onClick={() =>
                                    toggleAvailability(food)
                                  }
                                >
                                  Toggle
                                </button>

                                <button
                                  style={{
                                    ...styles.secondaryButton,
                                    color: '#b91c1c'
                                  }}
                                  onClick={() =>
                                    deleteFood(food._id)
                                  }
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>

                <section style={styles.panel}>
                  <h2>Manage Orders</h2>

                  {orders.length === 0 ? (
                    <p>No orders received yet.</p>
                  ) : (
                    <div style={styles.tableWrap}>
                      <table style={styles.table}>
                        <thead>
                          <tr>
                            <th style={styles.cell}>Order</th>
                            <th style={styles.cell}>Student</th>
                            <th style={styles.cell}>Total</th>
                            <th style={styles.cell}>Status</th>
                          </tr>
                        </thead>

                        <tbody>
                          {orders.map((order) => (
                            <tr key={order._id}>
                              <td style={styles.cell}>
                                #{order._id.slice(-6)}
                              </td>

                              <td style={styles.cell}>
                                {order.studentName}
                                <br />
                                {order.rollNumber}
                              </td>

                              <td style={styles.cell}>
                                {money(order.totalAmount)}
                              </td>

                              <td style={styles.cell}>
                                <select
                                  style={{
                                    ...styles.input,
                                    margin: 0,
                                    minWidth: 130
                                  }}
                                  value={order.status}
                                  onChange={(e) =>
                                    updateStatus(
                                      order._id,
                                      e.target.value
                                    )
                                  }
                                >
                                  <option>Pending</option>
                                  <option>Preparing</option>
                                  <option>Ready</option>
                                  <option>Collected</option>
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </>
            )}
          </>
        )}

        <button
          style={{
            ...styles.secondaryButton,
            marginTop: 10
          }}
          onClick={loadData}
        >
          ↻ Refresh Data
        </button>
      </main>

      <footer style={styles.footer}>
        <h2>CanteenGo 🍴</h2>
        <p>Smart Canteen Management System</p>
        <p>Fresh Food • Easy Ordering • Better Experience</p>
        <small>© 2026 CanteenGo. All rights reserved.</small>
      </footer>
    </div>
  );
}
