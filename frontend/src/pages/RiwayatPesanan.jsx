import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import '../styles/home.css'; // Reusing home styles for navbar

function RiwayatPesanan() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [scrolled, setScrolled] = useState(false);
    
    const navigate = useNavigate();

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const fetchOrders = async () => {
            const savedUser = localStorage.getItem('user');
            if (!savedUser) {
                navigate('/login');
                return;
            }
            
            const parsedUser = JSON.parse(savedUser);
            setUser(parsedUser);

            try {
                const response = await axios.get(`http://localhost:3000/pesanan/riwayat/${parsedUser.id}`);
                setOrders(response.data);
            } catch (err) {
                console.error('Error fetching orders:', err);
                alert('Gagal memuat riwayat pesanan');
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'MENUNGGU': return { bg: 'rgba(245, 158, 11, 0.1)', color: '#fcd34d', label: 'Menunggu Konfirmasi' };
            case 'DIKONFIRMASI': return { bg: 'rgba(168, 85, 247, 0.1)', color: '#d8b4fe', label: 'Pesanan Dikonfirmasi' };
            case 'DIKIRIM': return { bg: 'rgba(56, 189, 248, 0.1)', color: '#7dd3fc', label: 'Sedang Dikirim' };
            case 'SELESAI': return { bg: 'rgba(45, 212, 191, 0.1)', color: '#5eead4', label: 'Selesai' };
            case 'DIBATALKAN': return { bg: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5', label: 'Dibatalkan' };
            default: return { bg: 'rgba(255, 255, 255, 0.1)', color: '#fff', label: status };
        }
    };

    const handlePayNow = (token) => {
        if (window.snap) {
            window.snap.pay(token, {
                onSuccess: function(result) {
                    alert('Pembayaran berhasil! Status pesanan akan segera diperbarui.');
                    navigate('/');
                },
                onPending: function(result) {
                    alert('Menunggu pembayaran Anda!');
                    navigate('/');
                },
                onError: function(result) {
                    alert('Pembayaran gagal!');
                },
                onClose: function() {
                    console.log('Popup ditutup pengguna');
                }
            });
        } else {
            alert('Sistem pembayaran Midtrans belum siap. Coba muat ulang halaman.');
        }
    };

    return (
        <div className="home-container">
            {/* Navbar Reuse */}
            <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} style={{ background: '#0f172a' }}>
                <div className="nav-content">
                    <div className="nav-logo" onClick={() => navigate('/')} style={{cursor: 'pointer'}}>
                        <span className="brand-name">
                            <span className="text-blue">Lobster</span> <span className="text-green">RnD</span>
                        </span>
                    </div>


                    <div className="nav-actions">
                        {user && (
                            <div className="user-profile" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <span className="user-name" style={{ color: '#cbd5e1' }}>Hai, {user.nama}</span>
                                {user.peran === 'ADMIN' && (
                                    <button 
                                        onClick={() => navigate('/admin/products')} 
                                        style={{ background: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', padding: '6px 12px', borderRadius: '6px', border: '1px solid rgba(56, 189, 248, 0.3)', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}
                                    >
                                        <i className="fas fa-shield-alt"></i> Panel Admin
                                    </button>
                                )}
                                <button onClick={handleLogout} className="logout-btn">Keluar</button>
                            </div>
                        )}
                    </div>
                </div>
            </nav>

            {/* Content */}
            <div className="riwayat-wrapper" style={{ paddingTop: '100px', paddingBottom: '50px', minHeight: '100vh', background: '#0f172a' }}>
                <div className="container" style={{ maxWidth: '800px', margin: '0 auto', padding: '0 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '30px', gap: '15px' }}>
                        <Link to="/" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '20px' }}>
                            <i className="fas fa-arrow-left"></i>
                        </Link>
                        <h2 style={{ color: 'white', margin: 0 }}>Riwayat Pesanan Saya</h2>
                    </div>

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '50px', color: '#38bdf8' }}>
                            <div className="spinner"></div>
                            <p style={{ marginTop: '15px' }}>Memuat pesanan...</p>
                        </div>
                    ) : orders.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px dashed rgba(255,255,255,0.1)' }}>
                            <i className="fas fa-receipt" style={{ fontSize: '48px', color: '#475569', marginBottom: '20px' }}></i>
                            <h3 style={{ color: '#cbd5e1', marginBottom: '10px' }}>Belum Ada Pesanan</h3>
                            <p style={{ color: '#94a3b8', marginBottom: '20px' }}>Anda belum pernah melakukan pemesanan di toko kami.</p>
                            <button onClick={() => navigate('/')} style={{ background: '#38bdf8', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                                Mulai Belanja
                            </button>
                        </div>
                    ) : (
                        <div className="orders-list" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {orders.map(order => {
                                const statusStyle = getStatusStyle(order.status);
                                return (
                                    <div key={order.id} className="order-card" style={{ 
                                        background: 'rgba(255,255,255,0.03)', 
                                        borderRadius: '16px', 
                                        border: '1px solid rgba(255,255,255,0.05)',
                                        overflow: 'hidden'
                                    }}>
                                        <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.2)' }}>
                                            <div>
                                                <div style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '4px' }}>
                                                    {new Date(order.dipesan_pada).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                                </div>
                                                <div style={{ color: 'white', fontWeight: 'bold' }}>Order #{order.id}</div>
                                            </div>
                                            <div style={{ 
                                                background: statusStyle.bg, 
                                                color: statusStyle.color, 
                                                padding: '6px 14px', 
                                                borderRadius: '20px', 
                                                fontSize: '13px', 
                                                fontWeight: 'bold',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '6px'
                                            }}>
                                                {order.status === 'SELESAI' && <i className="fas fa-check-circle"></i>}
                                                {order.status === 'DIKIRIM' && <i className="fas fa-truck"></i>}
                                                {order.status === 'MENUNGGU' && <i className="fas fa-clock"></i>}
                                                {statusStyle.label}
                                            </div>
                                        </div>
                                        <div style={{ padding: '20px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                                                <div style={{ color: '#cbd5e1', textAlign: 'left' }}>
                                                    <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '4px' }}>Alamat Pengiriman</div>
                                                    <div style={{ lineHeight: '1.5' }}>{order.alamat_kirim}</div>
                                                    {order.catatan && (
                                                        <div style={{ marginTop: '8px', fontSize: '13px', fontStyle: 'italic', color: '#64748b' }}>
                                                            Catatan: "{order.catatan}"
                                                        </div>
                                                    )}
                                                </div>
                                                <div style={{ textAlign: 'right' }}>
                                                    <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '4px' }}>Total Belanja</div>
                                                    <div style={{ color: '#4ade80', fontWeight: 'bold', fontSize: '18px' }}>
                                                        Rp {Number(order.total_harga).toLocaleString('id-ID')}
                                                    </div>
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '12px 16px', borderRadius: '10px', marginTop: '15px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                                <div style={{ display: 'flex', gap: '20px', textAlign: 'left' }}>
                                                    <div>
                                                        <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Jasa Kirim</div>
                                                        <strong style={{ fontSize: '14px', color: 'white' }}>{order.jasa_kirim || 'Kurir Toko'}</strong>
                                                    </div>
                                                    <div>
                                                        <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Nomor Resi</div>
                                                        {order.no_resi ? (
                                                            <strong style={{ fontSize: '14px', color: '#2dd4bf', fontFamily: 'monospace' }}>{order.no_resi}</strong>
                                                        ) : (
                                                            <span style={{ fontSize: '13px', color: '#94a3b8', fontStyle: 'italic' }}>Belum diinput admin</span>
                                                        )}
                                                    </div>
                                                </div>
                                                <div style={{ textAlign: 'right' }}>
                                                    <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Metode Bayar</div>
                                                    <strong style={{ fontSize: '13px', color: '#cbd5e1', textTransform: 'uppercase' }}>{order.metode_pembayaran}</strong>
                                                </div>
                                            </div>
                                            
                                            {order.status === 'MENUNGGU' && order.snap_token && (
                                                <div style={{ marginTop: '15px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '15px', textAlign: 'right' }}>
                                                    <button 
                                                        onClick={() => handlePayNow(order.snap_token)}
                                                        style={{ 
                                                            background: '#38bdf8', 
                                                            color: 'white', 
                                                            border: 'none', 
                                                            padding: '10px 20px', 
                                                            borderRadius: '8px', 
                                                            cursor: 'pointer', 
                                                            fontWeight: 'bold',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '8px',
                                                            marginLeft: 'auto',
                                                            transition: 'all 0.2s'
                                                        }}
                                                        onMouseOver={(e) => e.currentTarget.style.background = '#0ea5e9'}
                                                        onMouseOut={(e) => e.currentTarget.style.background = '#38bdf8'}
                                                    >
                                                        <i className="fas fa-credit-card"></i> Bayar Sekarang
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default RiwayatPesanan;
