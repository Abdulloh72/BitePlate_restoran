import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, Link } from 'react-router-dom';
import './index.css';

const API_URL = 'https://biteplate-restoran.onrender.com/api';

function Toast({ message, isError, show }) {
  return (
    <div className={`toast ${show ? 'show' : ''} ${isError ? 'error' : ''}`}>
      {message}
    </div>
  );
}

function useToast() {
  const [toast, setToast] = useState({ show: false, message: '', isError: false });
  const showToast = (message, isError = false) => {
    setToast({ show: true, message, isError });
    setTimeout(() => setToast({ show: false, message: '', isError: false }), 3000);
  };
  return { toast, showToast };
}

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { toast, showToast } = useToast();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      sessionStorage.setItem('biteplate_user', JSON.stringify(data.user));
      if (data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      showToast(err.message, true);
    }
  };

  return (
    <div className="container">
      <header>
        <h1>🍽️ BitePlate <span className="badge">PRO</span></h1>
        <p>Tizimga Kirish</p>
      </header>
      <main>
        <section className="card glass" style={{ maxWidth: 400, margin: '50px auto', textAlign: 'center' }}>
          <h2>Login</h2>
          <form onSubmit={handleLogin}>
            <div className="input-group" style={{ flexDirection: 'column', gap: '1.5rem' }}>
              <input type="text" placeholder="Username" required value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '100%' }} />
              <input type="password" placeholder="Password" required value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '100%' }} />
            </div>
            <button type="submit" className="primary-btn" style={{ marginTop: '1rem' }}>Kirish</button>
          </form>
          <Link to="/signup" style={{ display: 'block', marginTop: '1.5rem', color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Akkauntingiz yo'qmi? Ro'yxatdan o'ting</Link>
        </section>
      </main>
      <Toast {...toast} />
    </div>
  );
}

function Signup() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { toast, showToast } = useToast();

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      showToast("Ro'yxatdan o'tish muvaffaqiyatli! Tizimga kiring.");
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      showToast(err.message, true);
    }
  };

  return (
    <div className="container">
      <header>
        <h1>🍽️ BitePlate <span className="badge">PRO</span></h1>
        <p>Ro'yxatdan O'tish</p>
      </header>
      <main>
        <section className="card glass" style={{ maxWidth: 400, margin: '50px auto', textAlign: 'center' }}>
          <h2>Sign Up</h2>
          <form onSubmit={handleSignup}>
            <div className="input-group" style={{ flexDirection: 'column', gap: '1.5rem' }}>
              <input type="text" placeholder="Username" required value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '100%' }} />
              <input type="password" placeholder="Password" required value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '100%' }} />
            </div>
            <button type="submit" className="primary-btn" style={{ background: 'var(--success)', marginTop: '1rem' }}>Ro'yxatdan o'tish</button>
          </form>
          <Link to="/login" style={{ display: 'block', marginTop: '1.5rem', color: 'var(--success)', fontWeight: 600, textDecoration: 'none' }}>Akkauntingiz bormi? Tizimga kiring</Link>
        </section>
      </main>
      <Toast {...toast} />
    </div>
  );
}

const MENU_ITEMS = [
  { type: "Starter", name: "Achchiq-chuchuk (Salat)", price: 2.00 },
  { type: "Starter", name: "Suzma va Qazi", price: 5.50 },
  { type: "Starter", name: "Somsalar (1 dona)", price: 1.50 },
  { type: "Main", name: "To'y Oshi (Palov)", price: 8.00 },
  { type: "Main", name: "Qozon Kabob", price: 10.00 },
  { type: "Main", name: "Manti (1 pors)", price: 6.00 },
  { type: "Main", name: "Lag'mon", price: 5.00 },
  { type: "Main", name: "Shashlik (Qiyma)", price: 2.50 },
  { type: "Beverage", name: "Choy (Qora/Ko'k)", price: 1.00 },
  { type: "Beverage", name: "Sharbat (Olma)", price: 2.00 },
  { type: "Beverage", name: "Ayron", price: 1.50 },
  { type: "Dessert", name: "Chak-chak", price: 3.00 },
  { type: "Dessert", name: "Pahlava", price: 4.00 }
];

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const { toast, showToast } = useToast();

  const [tableId, setTableId] = useState('');
  const [kitchenOrderId, setKitchenOrderId] = useState('');
  const [billOrderId, setBillOrderId] = useState('');
  const [strategy, setStrategy] = useState('standard');
  
  // Buyurtma holatlari
  const [orderItems, setOrderItems] = useState([]);
  const [selectedMenuItemName, setSelectedMenuItemName] = useState('Achchiq-chuchuk (Salat)');
  const [itemNote, setItemNote] = useState('');
  
  // Oshxona holati
  const [activeOrdersList, setActiveOrdersList] = useState([]);

  const [tables, setTables] = useState([
    { id: 1, status: 'Free' },
    { id: 2, status: 'Free' },
    { id: 3, status: 'Free' }
  ]);

  const [activeTab, setActiveTab] = useState('tables');

  useEffect(() => {
    const u = sessionStorage.getItem('biteplate_user');
    if (!u) navigate('/login');
    else {
      const parsed = JSON.parse(u);
      if (parsed.role === 'admin') navigate('/admin');
      else setUser(parsed);
    }
  }, [navigate]);

  useEffect(() => {
    if (activeTab === 'kitchen') {
      fetchActiveOrders();
    } else if (activeTab === 'tables') {
      fetchTables();
    }
  }, [activeTab]);

  const fetchTables = async () => {
    try {
      const res = await fetch(`${API_URL}/tables`);
      const data = await res.json();
      if (res.ok) {
        setTables(data.tables);
      }
    } catch (err) {
      console.error("Stollarni yuklashda xatolik:", err);
    }
  };

  const fetchActiveOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/orders`);
      const data = await res.json();
      if (res.ok) {
        setActiveOrdersList(data.orders);
      }
    } catch (err) {
      console.error("Buyurtmalarni yuklashda xatolik:", err);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('biteplate_user');
    navigate('/login');
  };

  const seatCustomer = async (id) => {
    try {
      const res = await fetch(`${API_URL}/tables/${id}/seat`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      showToast(data.message);
      setTables(tables.map(t => t.id === id ? { ...t, status: 'Occupied' } : t));
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    const found = MENU_ITEMS.find(m => m.name === selectedMenuItemName);
    if (found) {
      setOrderItems([...orderItems, { ...found, note: itemNote }]);
      setItemNote('');
    }
  };

  const placeOrder = async () => {
    if (orderItems.length === 0) return showToast("Iltimos, kamida bitta taom tanlang!", true);
    if (!tableId) return showToast("Stol raqamini tanlang!", true);

    const autoOrderId = `ORD-${Date.now().toString().slice(-4)}`;

    try {
      // 1. Yangi bo'sh buyurtma yaratish
      const resCreate = await fetch(`${API_URL}/orders/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: autoOrderId, tableId: parseInt(tableId), staff: user?.username || "Frontend Waiter" })
      });
      const dataCreate = await resCreate.json();
      if (!resCreate.ok) throw new Error(dataCreate.error);

      // 2. Har bir taomni qo'shish va izohini sozlash
      for (const item of orderItems) {
        const itemRes = await fetch(`${API_URL}/orders/${autoOrderId}/items`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ menuItem: { type: item.type, name: item.name, price: item.price } })
        });
        if (!itemRes.ok) throw new Error((await itemRes.json()).error);

        // Agar izoh bo'lsa, customizeItem ni chaqirish
        if (item.note && item.note.trim() !== '') {
          await fetch(`${API_URL}/orders/${autoOrderId}/items/${encodeURIComponent(item.name)}/customize`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ extras: item.note })
          });
        }
      }
      
      showToast(`Buyurtma muvaffaqiyatli qabul qilindi: ${autoOrderId}`);
      setKitchenOrderId(autoOrderId);
      setBillOrderId(autoOrderId);
      setOrderItems([]); // savatchani tozalash
      setTableId('');
      setActiveTab('kitchen'); // Oshxona navbatiga o'tish
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const kitchenAction = async (action) => {
    let url = `${API_URL}/kitchen/${action}`;
    if (action !== 'undo') {
      if (!kitchenOrderId) return showToast("Order ID kiriting!", true);
      url += `/${kitchenOrderId}`;
    }

    try {
      const res = await fetch(url, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showToast(data.message);
      fetchActiveOrders(); // Ro'yxatni yangilash
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const generateBill = async () => {
    if (!billOrderId) return showToast("Order ID kiriting!", true);
    try {
      const res = await fetch(`${API_URL}/orders/${billOrderId}/bill?strategy=${strategy}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      showToast(`Hisob to'landi! Jami: $${data.total} (${data.strategy})`);
      setTables(tables.map(t => ({ ...t, status: 'Free' })));
    } catch (err) {
      showToast(err.message, true);
    }
  };

  if (!user) return null;

  return (
    <div className="container">
      <header style={{ position: 'relative' }}>
        <div style={{ position: 'absolute', right: 0, top: 0 }}>
          <span style={{ marginRight: '15px', fontWeight: 600, color: 'var(--success)' }}>Salom, {user.username}!</span>
          <button onClick={handleLogout} className="primary-btn" style={{ width: 'auto', padding: '8px 16px', background: 'var(--danger)', fontSize: '0.9rem' }}>Chiqish</button>
        </div>
        <h1>🍽️ BitePlate <span className="badge">PRO</span></h1>
        <p>Smart Restaurant Management System</p>
      </header>

      <div className="app-layout">
        {/* SIDEBAR */}
        <div className="sidebar">
          <button className={`sidebar-btn ${activeTab === 'tables' ? 'active' : ''}`} onClick={() => setActiveTab('tables')}>
            🪑 Stollarni Boshqarish
          </button>
          <button className={`sidebar-btn ${activeTab === 'order' ? 'active' : ''}`} onClick={() => setActiveTab('order')}>
            📝 Yangi Buyurtma
          </button>
          <button className={`sidebar-btn ${activeTab === 'kitchen' ? 'active' : ''}`} onClick={() => setActiveTab('kitchen')}>
            👨‍🍳 Oshxona Navbati
          </button>
          <button className={`sidebar-btn ${activeTab === 'billing' ? 'active' : ''}`} onClick={() => setActiveTab('billing')}>
            💳 Hisob-kitob (Kassa)
          </button>
        </div>

        {/* MAIN CONTENT */}
        <div className="main-content">
          {/* STOLLAR */}
          {activeTab === 'tables' && (
            <section className="card glass">
              <h2>🪑 1. Stollarni Boshqarish</h2>
              <div className="tables-grid">
                {tables.map(t => (
                  <div 
                    key={t.id} 
                    className={`table-btn ${t.status === 'Free' || t.status === 'Cleared' ? 'free' : 'occupied'}`} 
                    style={{ cursor: 'pointer' }}
                    onClick={(e) => {
                      if(e.target.tagName === 'SELECT' || e.target.tagName === 'OPTION' || e.target.tagName === 'BUTTON') return;
                      
                      if (t.status === 'Occupied') {
                        showToast("Diqqat: Bu stolda hozir mijoz o'tiribdi!", true);
                      } else if (t.status === 'Reserved') {
                        showToast("Bu stol oldindan band qilingan!", true);
                      }
                    }}
                  >
                    Stol {t.id}
                    <small style={{ marginTop: '5px', marginBottom: '10px' }}>{t.status.toUpperCase()}</small>
                    
                    {/* Holatni o'zgartirish qismi */}
                    <select 
                      style={{ width: '100%', padding: '8px', fontSize: '0.9rem', marginBottom: '10px' }}
                      value={t.status}
                      onChange={async (e) => {
                        const newStatus = e.target.value;
                        if(newStatus === 'Occupied' && (t.status === 'Free' || t.status === 'Reserved')) {
                           await seatCustomer(t.id);
                           return;
                        }
                        try {
                          // Maxsus status yangilash APIni chaqiramiz
                          const res = await fetch(`${API_URL}/tables/${t.id}/status`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ status: newStatus })
                          });
                          const data = await res.json();
                          if (!res.ok) throw new Error(data.error);
                          
                          showToast(data.message);
                          setTables(tables.map(tbl => tbl.id === t.id ? { ...tbl, status: newStatus } : tbl));
                        } catch (err) {
                          showToast(err.message, true);
                        }
                      }}
                    >
                      <option value="Free">Free (Bo'sh)</option>
                      <option value="Reserved">Reserved (Band qilingan)</option>
                      <option value="Occupied">Occupied (Mijoz o'tiribdi)</option>
                      <option value="Awaiting Bill">Awaiting Bill (Hisob kutyapti)</option>
                      <option value="Cleared">Cleared (Tozalandi)</option>
                    </select>

                    {/* Agar bo'sh bo'lsa, tezkor o'tqazish tugmasi */}
                    {(t.status === 'Free' || t.status === 'Cleared') && (
                      <button onClick={() => seatCustomer(t.id)} className="primary-btn" style={{ padding: '8px', fontSize: '0.9rem' }}>
                        Mijozni o'tqazish
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* BUYURTMA */}
          {activeTab === 'order' && (
            <section className="card glass">
              <h2>📝 2. Yangi Buyurtma (Order)</h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div className="input-group" style={{ marginBottom: 0 }}>
                  <select value={tableId} onChange={e => setTableId(e.target.value)} required>
                    <option value="">-- Stolni tanlang (Faqat bandlari) --</option>
                    {tables.filter(t => t.status === 'Occupied').map(t => (
                      <option key={t.id} value={t.id}>Stol {t.id}</option>
                    ))}
                  </select>
                </div>
                {tables.filter(t => t.status === 'Occupied').length === 0 && (
                  <small style={{ color: 'var(--warning)', marginTop: '-10px' }}>
                    ⚠️ Eslatma: Buyurtma olish uchun avval "Stollarni Boshqarish" bo'limidan biror stolga mijozni o'tqazishingiz kerak!
                  </small>
                )}

                {/* Taom qo'shish qismi */}
                <div style={{ background: 'rgba(0,0,0,0.1)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--text-muted)' }}>Taom qo'shish</h3>
                  <div className="input-group" style={{ marginBottom: '1rem' }}>
                    <select value={selectedMenuItemName} onChange={e => setSelectedMenuItemName(e.target.value)}>
                      {MENU_ITEMS.map((m, idx) => (
                        <option key={idx} value={m.name}>{m.name} - ${m.price}</option>
                      ))}
                    </select>
                    <input 
                      type="text" 
                      placeholder="Izoh (masalan: Osh tuzi kam bo'lsin)" 
                      value={itemNote} 
                      onChange={e => setItemNote(e.target.value)} 
                    />
                  </div>
                  <button onClick={handleAddItem} className="primary-btn" style={{ background: 'linear-gradient(135deg, var(--success), #059669)', padding: '12px' }}>
                    + Taomni qo'shish
                  </button>
                </div>

                {/* Savatcha */}
                {orderItems.length > 0 && (
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Tanlangan Taomlar:</h3>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '1.5rem' }}>
                      {orderItems.map((item, idx) => (
                        <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
                          <div>
                            <strong>{item.name}</strong> <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>({item.type})</span>
                            {item.note && <div style={{ fontSize: '0.85rem', color: 'var(--warning)', marginTop: '4px' }}>Izoh: {item.note}</div>}
                          </div>
                          <strong style={{ color: 'var(--success)' }}>${item.price.toFixed(2)}</strong>
                        </li>
                      ))}
                    </ul>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: '1.2rem', fontWeight: 'bold' }}>
                      Jami: <span style={{ color: 'var(--success)', marginLeft: '10px' }}>${orderItems.reduce((sum, item) => sum + item.price, 0).toFixed(2)}</span>
                    </div>
                  </div>
                )}

                {/* Savatcha bo'sh bo'lganda eslatma */}
                {orderItems.length === 0 && (
                  <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '12px', textAlign: 'center' }}>
                    ⚠️ Buyurtmani yuborish uchun yuqoridagi <strong>[+ Taomni qo'shish]</strong> tugmasi orqali kamida bitta taom tanlang!
                  </div>
                )}

                <button 
                  onClick={placeOrder} 
                  className="primary-btn" 
                  style={{ marginTop: '1rem', opacity: orderItems.length === 0 || !tableId ? 0.5 : 1 }}
                  disabled={orderItems.length === 0 || !tableId}
                >
                  🚀 Buyurtmani Yuborish
                </button>
              </div>
            </section>
          )}

          {/* OSHXONA */}
          {activeTab === 'kitchen' && (
            <section className="card glass">
              <h2>👨‍🍳 3. Oshxona Navbati (Kitchen Queue)</h2>
              
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.1rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Faol buyurtmalar:</h3>
                {activeOrdersList.length === 0 ? (
                  <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>Hozircha yangi buyurtmalar yo'q...</p>
                ) : (
                  <div style={{ display: 'grid', gap: '10px' }}>
                    {activeOrdersList.filter(o => o.status !== 'Completed').map(order => {
                      const itemCount = order.items.length;
                      const itemSummary = order.items.slice(0, 2).map(i => i.name).join(', ') + (itemCount > 2 ? '...' : '');
                      
                      let statusColor = 'var(--text-muted)';
                      if (order.status === 'Placed') statusColor = 'var(--warning)';
                      if (order.status === 'Preparing') statusColor = 'var(--primary)';
                      if (order.status === 'Cancelled') statusColor = 'var(--danger)';

                      return (
                        <div 
                          key={order.orderId}
                          onClick={() => setKitchenOrderId(order.orderId)}
                          style={{
                            padding: '1rem',
                            background: kitchenOrderId === order.orderId ? 'rgba(99, 102, 241, 0.2)' : 'rgba(0,0,0,0.2)',
                            border: `1px solid ${kitchenOrderId === order.orderId ? 'var(--primary)' : 'var(--border-color)'}`,
                            borderRadius: '12px',
                            cursor: 'pointer',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            transition: 'all 0.2s ease'
                          }}
                        >
                          <div>
                            <strong style={{ fontSize: '1.1rem' }}>Stol {order.tableId} Buyurtmasi</strong>
                            <span style={{ marginLeft: '10px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                              ({itemCount} ta taom: {itemSummary})
                            </span>
                          </div>
                          <span style={{ color: statusColor, fontWeight: 'bold' }}>
                            {order.status === 'Placed' ? 'Kutmoqda' : order.status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="kitchen-actions">
                <button className="action-btn prepare" onClick={() => kitchenAction('prepare')} disabled={!kitchenOrderId} style={{ opacity: !kitchenOrderId ? 0.5 : 1 }}>
                  👨‍🍳 Tayyorlash (Prepare)
                </button>
                <button className="action-btn cancel" onClick={() => kitchenAction('cancel')} disabled={!kitchenOrderId} style={{ opacity: !kitchenOrderId ? 0.5 : 1 }}>
                  ❌ Bekor Qilish (Cancel)
                </button>
                <button className="action-btn undo" onClick={() => kitchenAction('undo')}>
                  ↩️ Orqaga Qaytarish (Undo)
                </button>
              </div>
            </section>
          )}

          {/* HISOB KITOB */}
          {activeTab === 'billing' && (
            <section className="card glass">
              <h2>💳 4. Hisob-kitob va Chegirma</h2>
              <div className="input-group">
                <select value={billOrderId} onChange={e => setBillOrderId(e.target.value)}>
                  <option value="">-- Hisoblash uchun buyurtmani tanlang --</option>
                  {activeOrdersList.filter(o => o.status !== 'Completed').map(o => (
                    <option key={o.orderId} value={o.orderId}>
                      Stol {o.tableId} ({o.items.map(i => i.name).join(', ')})
                    </option>
                  ))}
                </select>
                <select value={strategy} onChange={e => setStrategy(e.target.value)}>
                  <option value="standard">Standard (Chegirmasiz)</option>
                  <option value="happyhour">Happy Hour (-20%)</option>
                  <option value="loyalty">Loyalty (Ichimlik bepul + -10%)</option>
                </select>
              </div>
              <button className="primary-btn checkout" onClick={generateBill}>Hisobni Chiqarish</button>
            </section>
          )}
        </div>
      </div>
      <Toast {...toast} />
    </div>
  );
}

function AdminDashboard() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [data, setData] = useState({ users: [], history: [], stats: {} });
  const { toast, showToast } = useToast();

  useEffect(() => {
    const u = sessionStorage.getItem('biteplate_user');
    if (!u) {
      navigate('/login');
      return;
    }
    const parsed = JSON.parse(u);
    if (parsed.role !== 'admin') {
      navigate('/');
      return;
    }
    setAdmin(parsed);
    fetchAdminData();
  }, [navigate]);

  const fetchAdminData = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/dashboard`);
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      setData(result);
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('biteplate_user');
    navigate('/login');
  };

  if (!admin) return null;

  return (
    <div className="container" style={{ maxWidth: 1000 }}>
      <header style={{ position: 'relative' }}>
        <div style={{ position: 'absolute', right: 0, top: 0 }}>
          <span style={{ marginRight: '15px', fontWeight: 600, color: 'var(--success)' }}>Admin: {admin.username}</span>
          <button onClick={handleLogout} className="primary-btn" style={{ width: 'auto', padding: '8px 16px', background: 'var(--danger)', fontSize: '0.9rem' }}>Chiqish</button>
        </div>
        <h1 style={{ color: 'var(--warning)' }}>🛡️ Admin Panel</h1>
        <p>Barcha foydalanuvchilar va tizim ma'lumotlari</p>
      </header>
      
      <main>
        {/* STATS */}
        <section className="card glass">
          <h2>📊 Tizim Statistikasi</h2>
          <div className="tables-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', textAlign: 'center' }}>
            <div className="table-btn free" style={{ cursor: 'default' }}>
              <h3>Foydalanuvchilar</h3>
              <p style={{ fontSize: '2rem', color: '#fff', fontWeight: 'bold' }}>{data.stats.totalUsers || 0}</p>
            </div>
            <div className="table-btn free" style={{ cursor: 'default' }}>
              <h3>Barcha Buyurtmalar</h3>
              <p style={{ fontSize: '2rem', color: '#fff', fontWeight: 'bold' }}>{data.stats.totalOrders || 0}</p>
            </div>
            <div className="table-btn free" style={{ cursor: 'default' }}>
              <h3>Umumiy Daromad</h3>
              <p style={{ fontSize: '2rem', color: 'var(--warning)', fontWeight: 'bold' }}>${parseFloat(data.stats.totalRevenue || 0).toFixed(2)}</p>
            </div>
          </div>
        </section>

        {/* FOYDALANUVCHILAR */}
        <section className="card glass">
          <h2>👥 Foydalanuvchilar Ro'yxati (Users)</h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', color: 'white', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <th style={{ padding: '10px' }}>ID</th>
                  <th style={{ padding: '10px' }}>Username</th>
                  <th style={{ padding: '10px' }}>Role (Rol)</th>
                  <th style={{ padding: '10px' }}>Qo'shilgan vaqti</th>
                </tr>
              </thead>
              <tbody>
                {data.users.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '10px' }}>{u.id}</td>
                    <td style={{ padding: '10px', color: 'var(--primary)' }}>{u.username}</td>
                    <td style={{ padding: '10px' }}>
                      <span className="badge" style={{ background: u.role === 'admin' ? 'var(--danger)' : 'var(--primary)' }}>
                        {u.role.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '10px', color: 'var(--text-muted)' }}>{new Date(u.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* TARIX */}
        <section className="card glass">
          <h2>📜 Buyurtmalar Tarixi (History Log)</h2>
          <div style={{ overflowX: 'auto', maxHeight: '400px', overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', color: 'white', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <th style={{ padding: '10px' }}>ID</th>
                  <th style={{ padding: '10px' }}>Order ID</th>
                  <th style={{ padding: '10px' }}>Stol</th>
                  <th style={{ padding: '10px' }}>Umumiy summa</th>
                  <th style={{ padding: '10px' }}>Chegirma turi</th>
                  <th style={{ padding: '10px' }}>Vaqti</th>
                </tr>
              </thead>
              <tbody>
                {data.history.map(h => (
                  <tr key={h.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '10px' }}>{h.id}</td>
                    <td style={{ padding: '10px', color: 'var(--primary)' }}>{h.order_id}</td>
                    <td style={{ padding: '10px' }}>{h.table_number}</td>
                    <td style={{ padding: '10px', color: 'var(--success)' }}>${h.total}</td>
                    <td style={{ padding: '10px', color: 'var(--warning)' }}>{h.strategy}</td>
                    <td style={{ padding: '10px', color: 'var(--text-muted)' }}>{new Date(h.logged_at).toLocaleString()}</td>
                  </tr>
                ))}
                {data.history.length === 0 && <tr><td colSpan="6" style={{ padding: '10px', textAlign: 'center', color: 'var(--text-muted)' }}>Tarix bo'sh.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <Toast {...toast} />
    </div>
  );
}

function App() {
  return (
    <Router>
      <div className="background-glow"></div>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/" element={<Dashboard />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
