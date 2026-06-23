import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import '../styles/home.css';

function Home() {
    const [user, setUser] = useState(null);
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    const [alamatKirim, setAlamatKirim] = useState('');
    const [catatan, setCatatan] = useState('');
    const [jasaKirim, setJasaKirim] = useState('JNE');
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [metodePembayaran, setMetodePembayaran] = useState('MIDTRANS');
    const navigate = useNavigate();

    useEffect(() => {
        // Ambil data keranjang
        const fetchCart = async (userId) => {
            try {
                const response = await axios.get(`http://localhost:3000/keranjang/${userId}`);
                setCart(response.data.items);
            } catch (err) {
                console.error('Gagal mengambil keranjang:', err);
            }
        };

        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            const parsedUser = JSON.parse(savedUser);
            setUser(parsedUser);
            fetchCart(parsedUser.id);
        }

        // Ambil data produk dari API
        const fetchProducts = async () => {
            try {
                const response = await axios.get('http://localhost:3000/produk');
                setProducts(response.data);
            } catch (err) {
                console.error('Gagal mengambil produk:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();

        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        navigate('/login');
    };

    const fetchCart = async (userId) => {
        try {
            const response = await axios.get(`http://localhost:3000/keranjang/${userId}`);
            setCart(response.data.items);
        } catch (err) {
            console.error('Gagal mengambil keranjang:', err);
        }
    };

    const handleAddToCart = async (product) => {
        if (!user) {
            alert('Silakan login terlebih dahulu!');
            navigate('/login');
            return;
        }

        try {
            await axios.post('http://localhost:3000/keranjang/tambah', {
                pengguna_id: user.id,
                produk_id: product.id,
                jumlah: 1
            });
            fetchCart(user.id);
            // setIsCartOpen(true); // Baris ini dihapus agar tidak otomatis terbuka
        } catch (err) {
            console.error('Gagal menambah ke keranjang:', err);
        }
    };

    const deleteCartItem = async (itemId) => {
        try {
            await axios.delete(`http://localhost:3000/keranjang/${itemId}`);
            fetchCart(user.id);
        } catch (err) {
            console.error('Gagal menghapus item:', err);
        }
    };

    const updateCartQuantity = async (itemId, action) => {
        try {
            await axios.put('http://localhost:3000/keranjang/update-jumlah', {
                id: itemId,
                aksi: action
            });
            fetchCart(user.id);
        } catch (err) {
            console.error('Gagal update jumlah:', err);
        }
    };

    const openPreview = (product) => {
        setSelectedProduct(product);
        setIsPreviewOpen(true);
    };

    const handleCheckoutSubmit = async () => {
        if (!alamatKirim) {
            alert('Alamat kirim wajib diisi!');
            return;
        }
        setIsSubmitting(true);
        try {
            const res = await axios.post('http://localhost:3000/pesanan/checkout', {
                pengguna_id: user.id,
                alamat_kirim: alamatKirim,
                catatan: catatan,
                metode_pembayaran: metodePembayaran,
                jasa_kirim: jasaKirim
            });

            const { token } = res.data;

            // Tutup modal checkout
            setIsCheckoutOpen(false);
            setIsCartOpen(false);

            // Trigger Midtrans Snap (Popup mode)
            if (token && window.snap) {
                window.snap.pay(token, {
                    onSuccess: async function(result) {
                        alert('Pembayaran berhasil!');
                        finalizeCheckout();
                    },
                    onPending: async function(result) {
                        alert('Menunggu pembayaran Anda!');
                        finalizeCheckout();
                    },
                    onError: function(result) {
                        alert('Pembayaran gagal!');
                    },
                    onClose: function() {
                        alert('Anda menutup jendela pembayaran.');
                    }
                });
            } else {
                alert('Pesanan berhasil dibuat. Anda dapat melihat detailnya di Riwayat Pesanan.');
                finalizeCheckout();
            }

        } catch (err) {
            console.error('Checkout error:', err);
            const errMsg = err.response?.data?.message || 'Gagal memproses pesanan';
            alert(errMsg);
            // Sinkronisasi jika ternyata keranjang kosong di backend
            if (errMsg.includes('kosong')) {
                setCart([]);
                setIsCheckoutOpen(false);
                setIsCartOpen(false);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const finalizeCheckout = async () => {
        setCart([]);
        setAlamatKirim('');
        setCatatan('');
        setJasaKirim('JNE');
        setMetodePembayaran('MIDTRANS');
        setIsCheckoutOpen(false);
        setIsCartOpen(false);
        const prodRes = await axios.get('http://localhost:3000/produk');
        setProducts(prodRes.data);
        navigate('/');
    };

    return (
        <div className="home-container">
            {/* Navbar */}
            <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
                <div className="nav-content">
                    <div className="nav-logo" onClick={() => navigate('/')} style={{cursor: 'pointer'}}>
                        <span className="brand-name">
                            <span className="text-blue">Lobster</span> <span className="text-green">RnD</span>
                        </span>
                    </div>


                    <div className="nav-actions">
                        <div className="cart-btn" onClick={() => setIsCartOpen(true)}>
                            <i className="fas fa-shopping-cart"></i>
                            {cart.length > 0 && <span className="cart-badge">{cart.length}</span>}
                        </div>
                        {user ? (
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
                                <button 
                                    onClick={() => navigate('/riwayat')} 
                                    style={{ background: 'transparent', color: '#e2e8f0', padding: '6px 12px', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.1)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', transition: 'all 0.2s' }}
                                    className="nav-riwayat-btn"
                                >
                                    <i className="fas fa-receipt"></i> Pesanan Saya
                                </button>
                                <button onClick={handleLogout} className="logout-btn">Keluar</button>
                            </div>
                        ) : (
                            <button onClick={() => navigate('/login')} className="btn-login-nav">Masuk</button>
                        )}
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <header className="hero-section">
                <div className="hero-overlay"></div>
                <div className="hero-content">
                    <div className="badge-premium">Premium Freshwater Lobster</div>
                    <h1>Kesegaran <span className="gradient-text">Alam</span> di Meja Anda</h1>
                    <p>Penyedia lobster air tawar kualitas ekspor dengan sistem budidaya ramah lingkungan. Segar, sehat, dan berkualitas tinggi.</p>
                    <div className="hero-btns">
                        <button 
                            className="btn-primary" 
                            onClick={() => document.getElementById('katalog').scrollIntoView({ behavior: 'smooth' })}
                        >
                            Katalog Produk
                        </button>
                        <button 
                            className="btn-secondary"
                            onClick={() => document.getElementById('kontak').scrollIntoView({ behavior: 'smooth' })}
                        >
                            Hubungi Kami
                        </button>
                    </div>
                </div>
            </header>

            {/* Stats Section */}
            <section className="stats-section">
                <div className="stat-item">
                    <h3>1000+</h3>
                    <p>Pelanggan Puas</p>
                </div>
                <div className="stat-item">
                    <h3>100%</h3>
                    <p>Kualitas Ekspor</p>
                </div>
                <div className="stat-item">
                    <h3>24/7</h3>
                    <p>Pengiriman Cepat</p>
                </div>
            </section>

            {/* Product Section */}
            <main className="main-content" id="katalog">
                <div className="section-header">
                    <div>
                        <h2>Koleksi Lobster Kami</h2>
                        <p>Pilih lobster terbaik untuk kebutuhan konsumsi maupun budidaya.</p>
                    </div>
                </div>

                <div className="product-grid">
                    {loading ? (
                        <div className="loading-container">
                            <div className="spinner"></div>
                            <p>Mencari Lobster Terbaik...</p>
                        </div>
                    ) : products.length > 0 ? (
                        products.map(product => (
                            <div key={product.id} className="product-card">
                                <div className="product-image">
                                    <Link to={`/produk/${product.id}`}>
                                        <img src={product.url_gambar ? (product.url_gambar.startsWith('http') ? product.url_gambar : `http://localhost:3000${product.url_gambar}`) : ''} alt={product.nama} />
                                    </Link>
                                    <span className="product-tag">{product.kategori}</span>
                                    <div className="product-overlay">
                                        <button className="quick-view" onClick={() => openPreview(product)}>Pratinjau</button>
                                    </div>
                                </div>
                                <div className="product-info">
                                    <Link to={`/produk/${product.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                        <h3>{product.nama}</h3>
                                    </Link>
                                    <p className="product-price">Rp {Number(product.harga).toLocaleString('id-ID')}</p>
                                    <button 
                                        className="add-to-cart"
                                        onClick={() => handleAddToCart(product)}
                                    >
                                        <i className="fas fa-cart-plus" style={{marginRight: '8px'}}></i>
                                        Tambah ke Keranjang
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="no-products">Belum ada produk tersedia.</div>
                    )}
                </div>
            </main>

            {/* Kontak & Lokasi Section */}
            <section className="contact-section" id="kontak">
                <div className="contact-content">
                    <div className="contact-header">
                        <h2>Hubungi & Kunjungi Kami</h2>
                        <p>Kami siap melayani kebutuhan lobster air tawar Anda. Silakan hubungi atau kunjungi lokasi kami.</p>
                    </div>
                    <div className="contact-grid">
                        <div className="contact-info-card">
                            <h3>Detail Kontak</h3>
                            <div className="info-item">
                                <div className="info-icon">
                                    <i className="fas fa-map-marker-alt"></i>
                                </div>
                                <div className="info-text">
                                    <h4>Alamat Kami:</h4>
                                    <p>Jl. Jambu, Lenteng Timur, Kec. Lenteng, Kabupaten Sumenep, Jawa Timur 69461</p>
                                </div>
                            </div>
                            <div className="info-item">
                                <div className="info-icon">
                                    <i className="fas fa-phone-alt"></i>
                                </div>
                                <div className="info-text">
                                    <h4>WhatsApp / Telepon:</h4>
                                    <p>+62 895-4203-64433</p>
                                </div>
                            </div>
                            <div className="info-item">
                                <div className="info-icon">
                                    <i className="fas fa-envelope"></i>
                                </div>
                                <div className="info-text">
                                    <h4>Email:</h4>
                                    <p>yantov3ah@gmail.com</p>
                                </div>
                            </div>
                            <div className="info-item">
                                <div className="info-icon" style={{ background: 'rgba(74, 222, 128, 0.1)', color: '#4ade80' }}>
                                    <i className="fas fa-clock"></i>
                                </div>
                                <div className="info-text">
                                    <h4>Jam Operasional:</h4>
                                    <p>Setiap Hari: Buka 24 Jam</p>
                                </div>
                            </div>
                        </div>
                        <div className="contact-map-card">
                            <iframe 
                                title="Google Maps Lokasi Lobster RnD"
                                src="https://maps.google.com/maps?q=-7.0359444,113.7766111&t=&z=15&ie=UTF8&iwloc=&output=embed"
                                width="100%" 
                                height="100%" 
                                style={{ border: 0, borderRadius: '20px', minHeight: '350px' }} 
                                allowFullScreen="" 
                                loading="lazy" 
                                referrerpolicy="no-referrer-when-downgrade"
                            ></iframe>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="footer">
                <div className="footer-content">
                    <div className="footer-logo">
                        <img src="/logo.png" alt="Logo RnD" />
                        <div className="footer-brand">
                            <span className="footer-blue">Lobster</span> <span className="footer-green">RnD</span>
                        </div>
                    </div>
                    <div className="footer-socials">
                        <a href="https://wa.me/62895420364433" target="_blank" rel="noopener noreferrer" className="social-link wa" title="WhatsApp">
                            <i className="fa-brands fa-whatsapp"></i>
                        </a>
                        <a href="https://www.instagram.com/roygibol_/" target="_blank" rel="noopener noreferrer" className="social-link ig" title="Instagram">
                            <i className="fa-brands fa-instagram"></i>
                        </a>
                        <a href="https://www.tiktok.com/@roygibol?lang=en" target="_blank" rel="noopener noreferrer" className="social-link tiktok" title="TikTok">
                            <i className="fa-brands fa-tiktok"></i>
                        </a>
                        <a href="https://www.facebook.com/roy.gibol" target="_blank" rel="noopener noreferrer" className="social-link fb" title="Facebook">
                            <i className="fa-brands fa-facebook"></i>
                        </a>
                    </div>
                    <p>&copy; 2026 Lobster RnD - Budidaya Lobster Air Tawar Premium. Semua Hak Dilindungi.</p>
                </div>
            </footer>

            {/* Sidebar Keranjang */}
            <div className={`cart-sidebar ${isCartOpen ? 'open' : ''}`}>
                <div className="cart-header">
                    <h2>Keranjang Belanja</h2>
                    <button className="close-cart" onClick={() => setIsCartOpen(false)}>
                        <i className="fas fa-times"></i>
                    </button>
                </div>
                <div className="cart-items">
                    {cart.length > 0 ? (
                        cart.map(item => (
                            <div key={item.id} className="cart-item">
                                <img src={item.url_gambar ? (item.url_gambar.startsWith('http') ? item.url_gambar : `http://localhost:3000${item.url_gambar}`) : ''} alt={item.nama} />
                                <div className="item-details">
                                    <h4>{item.nama}</h4>
                                    <div className="qty-control">
                                        <button className="qty-btn" onClick={() => updateCartQuantity(item.id, 'kurang')}>-</button>
                                        <span className="qty-val">{item.jumlah}</span>
                                        <button className="qty-btn" onClick={() => updateCartQuantity(item.id, 'tambah')}>+</button>
                                        <span className="price-tag">x Rp {Number(item.harga).toLocaleString('id-ID')}</span>
                                    </div>
                                    <button className="delete-item-btn" onClick={() => deleteCartItem(item.id)}>Hapus</button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="empty-cart">
                            <p>Keranjang masih kosong.</p>
                        </div>
                    )}
                </div>
                {cart.length > 0 && (
                    <div className="cart-footer">
                        <div className="total-row">
                            <span>Total Estimasi:</span>
                            <span>Rp {cart.reduce((sum, item) => sum + (item.harga * item.jumlah), 0).toLocaleString('id-ID')}</span>
                        </div>
                        <button className="btn-checkout" onClick={() => setIsCheckoutOpen(true)}>Lanjut ke Pembayaran</button>
                    </div>
                )}
            </div>
            {isCartOpen && <div className="cart-overlay" onClick={() => setIsCartOpen(false)}></div>}

            {/* Modal Pratinjau */}
            {isPreviewOpen && selectedProduct && (
                <div className="preview-modal">
                    <div className="modal-content">
                        <button className="close-modal" onClick={() => setIsPreviewOpen(false)}>
                            <i className="fas fa-times"></i>
                        </button>
                        <div className="modal-body">
                            <div className="modal-image">
                                <img src={selectedProduct.url_gambar ? (selectedProduct.url_gambar.startsWith('http') ? selectedProduct.url_gambar : `http://localhost:3000${selectedProduct.url_gambar}`) : ''} alt={selectedProduct.nama} />
                            </div>
                            <div className="modal-info">
                                <span className="product-tag">{selectedProduct.kategori}</span>
                                <h2>{selectedProduct.nama}</h2>
                                <p className="modal-price">Rp {Number(selectedProduct.harga).toLocaleString('id-ID')}</p>
                                <div className="modal-desc">
                                    <h3>Deskripsi:</h3>
                                    <p>{selectedProduct.deskripsi}</p>
                                </div>
                                <button 
                                    className="add-to-cart"
                                    onClick={() => {
                                        handleAddToCart(selectedProduct);
                                        setIsPreviewOpen(false);
                                    }}
                                >
                                    Tambah ke Keranjang
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="modal-overlay" onClick={() => setIsPreviewOpen(false)}></div>
                </div>
            )}

            {/* Modal Checkout */}
            {isCheckoutOpen && (
                <div className="preview-modal checkout-modal">
                    <div className="modal-content" style={{ maxWidth: '500px' }}>
                        <button className="close-modal" onClick={() => setIsCheckoutOpen(false)}>
                            <i className="fas fa-times"></i>
                        </button>
                        <div className="modal-body" style={{ display: 'block', padding: '30px' }}>
                            <h2 style={{ color: '#4ade80', marginBottom: '20px' }}>Checkout</h2>
                            
                            <div className="checkout-form">
                                <div className="checkout-summary-items" style={{ maxHeight: '180px', overflowY: 'auto', marginBottom: '20px', background: 'rgba(0,0,0,0.15)', borderRadius: '12px', padding: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                    <h4 style={{ color: '#94a3b8', margin: '0 0 10px 0', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'left' }}>Ringkasan Belanja</h4>
                                    {cart.map((item, idx) => (
                                        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: idx === cart.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.05)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <img 
                                                    src={item.url_gambar ? (item.url_gambar.startsWith('http') ? item.url_gambar : `http://localhost:3000${item.url_gambar}`) : ''} 
                                                    alt={item.nama} 
                                                    style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px' }} 
                                                />
                                                <div style={{ textAlign: 'left' }}>
                                                    <span style={{ display: 'block', fontSize: '14px', color: 'white', fontWeight: '500' }}>{item.nama}</span>
                                                    <span style={{ fontSize: '12px', color: '#94a3b8' }}>{item.jumlah} x Rp {Number(item.harga).toLocaleString('id-ID')}</span>
                                                </div>
                                            </div>
                                            <strong style={{ fontSize: '14px', color: '#cbd5e1' }}>Rp {Number(item.harga * item.jumlah).toLocaleString('id-ID')}</strong>
                                        </div>
                                    ))}
                                </div>
                                <div className="form-group" style={{ marginBottom: '15px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', color: '#cbd5e1' }}>Alamat Kirim</label>
                                    <textarea 
                                        value={alamatKirim} 
                                        onChange={(e) => setAlamatKirim(e.target.value)}
                                        placeholder="Masukkan alamat lengkap pengiriman"
                                        rows="3"
                                        style={{ width: '100%', padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', boxSizing: 'border-box' }}
                                    ></textarea>
                                </div>
                                <div className="form-group" style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', color: '#cbd5e1', fontWeight: '500', textAlign: 'left' }}>Pilihan Jasa Kirim</label>
                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        <label style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 15px', borderRadius: '10px', background: jasaKirim === 'JNE' ? 'rgba(74, 222, 128, 0.06)' : 'rgba(255,255,255,0.02)', border: jasaKirim === 'JNE' ? '1px solid #4ade80' : '1px solid rgba(255,255,255,0.08)', cursor: 'pointer', color: 'white', boxSizing: 'border-box' }}>
                                            <input 
                                                type="radio" 
                                                name="jasa_kirim" 
                                                value="JNE" 
                                                checked={jasaKirim === 'JNE'} 
                                                onChange={() => setJasaKirim('JNE')}
                                                style={{ accentColor: '#4ade80', width: '16px', height: '16px', cursor: 'pointer' }}
                                            />
                                            <strong>JNE Express</strong>
                                        </label>
                                        <label style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 15px', borderRadius: '10px', background: jasaKirim === 'J&T' ? 'rgba(74, 222, 128, 0.06)' : 'rgba(255,255,255,0.02)', border: jasaKirim === 'J&T' ? '1px solid #4ade80' : '1px solid rgba(255,255,255,0.08)', cursor: 'pointer', color: 'white', boxSizing: 'border-box' }}>
                                            <input 
                                                type="radio" 
                                                name="jasa_kirim" 
                                                value="J&T" 
                                                checked={jasaKirim === 'J&T'} 
                                                onChange={() => setJasaKirim('J&T')}
                                                style={{ accentColor: '#4ade80', width: '16px', height: '16px', cursor: 'pointer' }}
                                            />
                                            <strong>J&T Express</strong>
                                        </label>
                                    </div>
                                </div>
                                <div className="form-group" style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', color: '#cbd5e1', textAlign: 'left' }}>Catatan (Opsional)</label>
                                    <textarea 
                                        value={catatan} 
                                        onChange={(e) => setCatatan(e.target.value)}
                                        placeholder="Catatan tambahan untuk pesanan"
                                        rows="2"
                                        style={{ width: '100%', padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', boxSizing: 'border-box' }}
                                    ></textarea>
                                </div>
                                <div className="form-group" style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', color: '#cbd5e1', fontWeight: '500' }}>Metode Pembayaran</label>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '14px 18px', borderRadius: '12px', background: metodePembayaran === 'MIDTRANS' ? 'rgba(74, 222, 128, 0.06)' : 'rgba(255,255,255,0.02)', border: metodePembayaran === 'MIDTRANS' ? '1px solid #4ade80' : '1px solid rgba(255,255,255,0.08)', cursor: 'pointer', transition: 'all 0.25s ease', color: 'white', boxSizing: 'border-box' }}>
                                            <input 
                                                type="radio" 
                                                name="payment_method" 
                                                value="MIDTRANS" 
                                                checked={metodePembayaran === 'MIDTRANS'} 
                                                onChange={() => setMetodePembayaran('MIDTRANS')}
                                                style={{ accentColor: '#4ade80', width: '18px', height: '18px', cursor: 'pointer' }}
                                            />
                                            <div style={{ flex: 1, textAlign: 'left' }}>
                                                <strong style={{ display: 'block', fontSize: '15px', fontWeight: '600', color: metodePembayaran === 'MIDTRANS' ? '#4ade80' : 'white', transition: 'color 0.2s' }}>Transfer (Midtrans)</strong>
                                                <span style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px', display: 'block' }}>Bayar mudah dengan Virtual Account, GoPay, QRIS, dll</span>
                                            </div>
                                        </label>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '14px 18px', borderRadius: '12px', background: metodePembayaran === 'COD' ? 'rgba(74, 222, 128, 0.06)' : 'rgba(255,255,255,0.02)', border: metodePembayaran === 'COD' ? '1px solid #4ade80' : '1px solid rgba(255,255,255,0.08)', cursor: 'pointer', transition: 'all 0.25s ease', color: 'white', boxSizing: 'border-box' }}>
                                            <input 
                                                type="radio" 
                                                name="payment_method" 
                                                value="COD" 
                                                checked={metodePembayaran === 'COD'} 
                                                onChange={() => setMetodePembayaran('COD')}
                                                style={{ accentColor: '#4ade80', width: '18px', height: '18px', cursor: 'pointer' }}
                                            />
                                            <div style={{ flex: 1, textAlign: 'left' }}>
                                                <strong style={{ display: 'block', fontSize: '15px', fontWeight: '600', color: metodePembayaran === 'COD' ? '#4ade80' : 'white', transition: 'color 0.2s' }}>Bayar di Tempat (COD)</strong>
                                                <span style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px', display: 'block' }}>Bayar secara tunai langsung saat lobster Anda tiba di lokasi</span>
                                            </div>
                                        </label>
                                    </div>
                                </div>
                                <div className="checkout-summary" style={{ padding: '15px', background: 'rgba(45, 212, 191, 0.1)', borderRadius: '12px', marginBottom: '20px', border: '1px solid rgba(45, 212, 191, 0.2)' }}>
                                    <p style={{ display: 'flex', justifyContent: 'space-between', margin: 0, color: 'white', fontSize: '18px' }}>
                                        Total Pembayaran: 
                                        <strong style={{ color: '#4ade80' }}>Rp {cart.reduce((sum, item) => sum + (item.harga * item.jumlah), 0).toLocaleString('id-ID')}</strong>
                                    </p>
                                </div>
                                <button 
                                    className="btn-checkout" 
                                    onClick={handleCheckoutSubmit}
                                    disabled={isSubmitting}
                                    style={{ opacity: isSubmitting ? 0.7 : 1, cursor: isSubmitting ? 'not-allowed' : 'pointer' }}
                                >
                                    {isSubmitting ? 'Memproses...' : 'Konfirmasi Pesanan'}
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="modal-overlay" onClick={() => setIsCheckoutOpen(false)}></div>
                </div>
            )}
        </div>
    );
}

export default Home;
