import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import '../styles/admin.css';

function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('products'); // 'products', 'categories', or 'orders'
    
    // Data states
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('add');
    const [formData, setFormData] = useState({
        id: '', nama: '', kategori_id: '', harga: '', stok: '', deskripsi: '', url_gambar: ''
    });

    // Category modal states
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [categoryModalMode, setCategoryModalMode] = useState('add');
    const [categoryFormData, setCategoryFormData] = useState({ id: '', nama: '' });

    // File upload states
    const [uploading, setUploading] = useState(false);

    // Modal state for order details
    const [isOrderDetailModalOpen, setIsOrderDetailModalOpen] = useState(false);
    const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);
    const [isOrderLoading, setIsOrderLoading] = useState(false);

    const navigate = useNavigate();

    const api = axios.create({
        baseURL: 'http://localhost:3000',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            const [prodRes, catRes, ordRes] = await Promise.all([
                axios.get('http://localhost:3000/produk'),
                axios.get('http://localhost:3000/kategori'),
                api.get('/pesanan/admin/semua')
            ]);
            setProducts(prodRes.data);
            setCategories(catRes.data);
            setOrders(ordRes.data);
        } catch (err) {
            console.error('Error fetching data:', err);
            if (err.response?.status === 401 || err.response?.status === 403) {
                navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    // --- Product Logic ---
    const handleOpenModal = (mode, product = null) => {
        setModalMode(mode);
        if (mode === 'edit' && product) {
            setFormData({ ...product, deskripsi: product.deskripsi || '', url_gambar: product.url_gambar || '' });
        } else {
            setFormData({ id: '', nama: '', kategori_id: categories.length > 0 ? categories[0].id : '', harga: '', stok: '', deskripsi: '', url_gambar: '' });
        }
        setIsModalOpen(true);
    };

    const handleSubmitProduct = async (e) => {
        e.preventDefault();
        try {
            if (modalMode === 'add') {
                await api.post('/produk', formData);
                alert('Produk berhasil ditambahkan');
            } else {
                await api.put(`/produk/${formData.id}`, formData);
                alert('Produk berhasil diupdate');
            }
            setIsModalOpen(false);
            fetchData();
        } catch (err) {
            alert(err.response?.data?.message || 'Gagal menyimpan data');
        }
    };

    const handleDeleteProduct = async (id) => {
        if (window.confirm('Hapus produk ini?')) {
            try {
                await api.delete(`/produk/${id}`);
                fetchData();
            } catch (err) {
                alert('Gagal menghapus produk');
            }
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const uploadFormData = new FormData();
        uploadFormData.append('gambar', file);

        try {
            setUploading(true);
            const response = await api.post('/produk/upload', uploadFormData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            setFormData({ ...formData, url_gambar: response.data.url_gambar });
        } catch (err) {
            alert(err.response?.data?.message || 'Gagal mengunggah gambar');
        } finally {
            setUploading(false);
        }
    };

    // --- Category Logic ---
    const handleOpenCategoryModal = (mode, category = null) => {
        setCategoryModalMode(mode);
        if (mode === 'edit' && category) {
            setCategoryFormData({ id: category.id, nama: category.nama });
        } else {
            setCategoryFormData({ id: '', nama: '' });
        }
        setIsCategoryModalOpen(true);
    };

    const handleSubmitCategory = async (e) => {
        e.preventDefault();
        try {
            if (categoryModalMode === 'add') {
                await api.post('/kategori', categoryFormData);
                alert('Kategori berhasil ditambahkan');
            } else {
                await api.put(`/kategori/${categoryFormData.id}`, categoryFormData);
                alert('Kategori berhasil diupdate');
            }
            setIsCategoryModalOpen(false);
            fetchData();
        } catch (err) {
            alert(err.response?.data?.message || 'Gagal menyimpan kategori');
        }
    };

    const handleDeleteCategory = async (id) => {
        if (window.confirm('Hapus kategori ini?')) {
            try {
                await api.delete(`/kategori/${id}`);
                fetchData();
            } catch (err) {
                alert(err.response?.data?.message || 'Gagal menghapus kategori');
            }
        }
    };

    // --- Order Logic ---
    const handleUpdateOrderStatus = async (id, newStatus) => {
        try {
            await api.put(`/pesanan/admin/status/${id}`, { status: newStatus });
            // Update local state without full refetch for better UX
            setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o));
        } catch (err) {
            alert('Gagal memperbarui status pesanan');
        }
    };

    const handleViewOrderDetails = async (order) => {
        setSelectedOrderDetails({ 
            ...order, 
            no_resi: order.no_resi || order.nama_pemesan || '',
            items: [] 
        });
        setIsOrderDetailModalOpen(true);
        setIsOrderLoading(true);
        try {
            const res = await api.get(`/pesanan/detail/${order.id}`);
            setSelectedOrderDetails({
                ...res.data,
                nama_pemesan: order.nama_pemesan,
                email_pemesan: order.email_pemesan,
                no_resi: res.data.no_resi || order.nama_pemesan || ''
            });
        } catch (err) {
            alert('Gagal mengambil detail pesanan');
        } finally {
            setIsOrderLoading(false);
        }
    };

    if (loading) return <div className="admin-loading"><div className="spinner"></div></div>;

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <div className="admin-brand">
                    <span className="text-blue">Lobster</span> <span className="text-green">RnD</span>
                    <div className="admin-badge">Admin Panel</div>
                </div>
                <nav className="admin-nav">
                    <button 
                        className={`admin-nav-item ${activeTab === 'products' ? 'active' : ''}`} 
                        onClick={() => setActiveTab('products')}
                        style={{width: '100%', background: 'transparent', border: 'none', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', fontSize: '15px'}}
                    >
                        <i className="fas fa-box"></i> Kelola Produk
                    </button>
                    <button 
                        className={`admin-nav-item ${activeTab === 'categories' ? 'active' : ''}`} 
                        onClick={() => setActiveTab('categories')}
                        style={{width: '100%', background: 'transparent', border: 'none', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', fontSize: '15px'}}
                    >
                        <i className="fas fa-tags"></i> Kelola Kategori
                    </button>
                    <button 
                        className={`admin-nav-item ${activeTab === 'orders' ? 'active' : ''}`} 
                        onClick={() => setActiveTab('orders')}
                        style={{width: '100%', background: 'transparent', border: 'none', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', fontSize: '15px'}}
                    >
                        <i className="fas fa-shopping-bag"></i> Daftar Pesanan
                    </button>
                    <Link to="/" className="admin-nav-item">
                        <i className="fas fa-store"></i> Lihat Toko
                    </Link>
                </nav>
                <div className="admin-sidebar-footer">
                    <button onClick={handleLogout} className="btn-logout"><i className="fas fa-sign-out-alt"></i> Logout</button>
                </div>
            </aside>

            <main className="admin-main">
                {activeTab === 'products' && (
                    <>
                        <header className="admin-header">
                            <h1>Daftar Produk</h1>
                            <button className="btn-add-product" onClick={() => handleOpenModal('add')}>
                                <i className="fas fa-plus"></i> Tambah Produk
                            </button>
                        </header>
                        <div className="table-container">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Gambar</th>
                                        <th>Nama Produk</th>
                                        <th>Kategori</th>
                                        <th>Harga</th>
                                        <th>Stok</th>
                                        <th>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map(p => (
                                        <tr key={p.id}>
                                            <td><img src={p.url_gambar ? (p.url_gambar.startsWith('http') ? p.url_gambar : `http://localhost:3000${p.url_gambar}`) : ''} alt="" className="table-img" /></td>
                                            <td>{p.nama}</td>
                                            <td><span className="badge-kategori">{p.kategori}</span></td>
                                            <td>Rp {Number(p.harga).toLocaleString('id-ID')}</td>
                                            <td><span className={`badge-stok ${p.stok < 5 ? 'low' : ''}`}>{p.stok}</span></td>
                                            <td>
                                                <div className="action-buttons-table">
                                                    <button className="btn-edit" onClick={() => handleOpenModal('edit', p)}>Edit</button>
                                                    <button className="btn-delete" onClick={() => handleDeleteProduct(p.id)}>Hapus</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {activeTab === 'categories' && (
                    <>
                        <header className="admin-header">
                            <h1>Daftar Kategori</h1>
                            <button className="btn-add-product" onClick={() => handleOpenCategoryModal('add')}>
                                <i className="fas fa-plus"></i> Tambah Kategori
                            </button>
                        </header>
                        <div className="table-container">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>ID Kategori</th>
                                        <th>Nama Kategori</th>
                                        <th>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {categories.map(c => (
                                        <tr key={c.id}>
                                            <td>#{c.id}</td>
                                            <td><span className="badge-kategori" style={{fontSize: '14px', padding: '6px 12px'}}>{c.nama}</span></td>
                                            <td>
                                                <div className="action-buttons-table">
                                                    <button className="btn-edit" onClick={() => handleOpenCategoryModal('edit', c)}>Edit</button>
                                                    <button className="btn-delete" onClick={() => handleDeleteCategory(c.id)}>Hapus</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {categories.length === 0 && (
                                        <tr><td colSpan="3" className="text-center">Belum ada kategori.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {activeTab === 'orders' && (
                    <>
                        <header className="admin-header">
                            <h1>Daftar Pesanan</h1>
                        </header>
                        <div className="table-container">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Tanggal</th>
                                        <th>Pemesan</th>
                                        <th>Total</th>
                                        <th>Status & Pembayaran</th>
                                        <th>Aksi / Ubah Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map(o => (
                                        <tr key={o.id}>
                                            <td>#{o.id}</td>
                                            <td>{new Date(o.dipesan_pada).toLocaleDateString('id-ID')}</td>
                                            <td>
                                                <div><strong>{o.nama_pemesan}</strong></div>
                                                <div style={{fontSize: '12px', color: '#94a3b8'}}>{o.email_pemesan}</div>
                                                <div style={{ marginTop: '8px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                                    {o.jasa_kirim && (
                                                        <span style={{ fontSize: '11px', background: '#1e3a8a', color: '#93c5fd', padding: '3px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
                                                            {o.jasa_kirim}
                                                        </span>
                                                    )}
                                                    {o.no_resi ? (
                                                        <span style={{ fontSize: '11px', background: '#312e81', color: '#c7d2fe', padding: '3px 6px', borderRadius: '4px', fontFamily: 'monospace' }}>
                                                            Resi: {o.no_resi}
                                                        </span>
                                                    ) : (
                                                        <span style={{ fontSize: '11px', color: '#64748b', fontStyle: 'italic' }}>
                                                            Belum ada resi
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td style={{color: '#4ade80', fontWeight: 'bold'}}>
                                                Rp {Number(o.total_harga).toLocaleString('id-ID')}
                                            </td>
                                            <td>
                                                <div style={{ marginBottom: '8px' }}>
                                                    <span className={`badge-status ${o.status.toLowerCase()}`} style={{
                                                        padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: '800',
                                                        background: o.status === 'MENUNGGU' ? '#f59e0b' : 
                                                                   o.status === 'DIKIRIM' ? '#0ea5e9' : 
                                                                   o.status === 'SELESAI' ? '#10b981' : 
                                                                   o.status === 'DIBATALKAN' ? '#ef4444' : '#475569',
                                                        color: 'white',
                                                        display: 'inline-block',
                                                        textTransform: 'uppercase',
                                                        letterSpacing: '0.5px'
                                                    }}>
                                                        {o.status}
                                                    </span>
                                                </div>
                                                <div>
                                                    {o.status !== 'MENUNGGU' && o.status !== 'DIBATALKAN' ? (
                                                        <span style={{ fontSize: '11px', background: '#065f46', color: '#34d399', padding: '3px 8px', borderRadius: '4px', fontWeight: 'bold', border: '1px solid #059669' }}><i className="fas fa-check-circle"></i> Sudah Dibayar</span>
                                                    ) : o.status === 'DIBATALKAN' ? (
                                                        <span style={{ fontSize: '11px', background: '#7f1d1d', color: '#f87171', padding: '3px 8px', borderRadius: '4px', fontWeight: 'bold', border: '1px solid #b91c1c' }}><i className="fas fa-times-circle"></i> Gagal/Batal</span>
                                                    ) : (
                                                        <span style={{ fontSize: '11px', background: '#78350f', color: '#fbbf24', padding: '3px 8px', borderRadius: '4px', fontWeight: 'bold', border: '1px solid #b45309' }}><i className="fas fa-clock"></i> Belum Dibayar</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td style={{ display: 'flex', gap: '8px', alignItems: 'center', height: '100%' }}>
                                                <button 
                                                    onClick={() => handleViewOrderDetails(o)}
                                                    style={{ 
                                                        background: '#0ea5e9', 
                                                        color: '#ffffff', 
                                                        border: 'none', 
                                                        padding: '6px 14px', 
                                                        fontSize: '12px', 
                                                        borderRadius: '6px', 
                                                        cursor: 'pointer', 
                                                        fontWeight: 'bold',
                                                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                                                    }}
                                                >
                                                    DETAIL
                                                </button>
                                                <select 
                                                    value={o.status} 
                                                    onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                                                    style={{
                                                        background: '#1e293b', 
                                                        color: '#ffffff', 
                                                        border: '1px solid #475569', 
                                                        padding: '6px 10px', 
                                                        borderRadius: '6px',
                                                        cursor: 'pointer',
                                                        fontSize: '13px',
                                                        outline: 'none'
                                                    }}
                                                >
                                                    <option value="MENUNGGU" style={{ background: '#1e293b', color: 'white' }}>Menunggu</option>
                                                    <option value="DIKONFIRMASI" style={{ background: '#1e293b', color: 'white' }}>Dikonfirmasi</option>
                                                    <option value="DIKIRIM" style={{ background: '#1e293b', color: 'white' }}>Dikirim</option>
                                                    <option value="SELESAI" style={{ background: '#1e293b', color: 'white' }}>Selesai</option>
                                                    <option value="DIBATALKAN" style={{ background: '#1e293b', color: 'white' }}>Dibatalkan</option>
                                                </select>
                                            </td>
                                        </tr>
                                    ))}
                                    {orders.length === 0 && (
                                        <tr><td colSpan="6" className="text-center">Belum ada pesanan.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </main>

            {/* Modal Tambah/Edit Produk */}
            {isModalOpen && (
                <div className="admin-modal-overlay">
                    <div className="admin-modal">
                        <div className="modal-header">
                            <h2>{modalMode === 'add' ? 'Tambah Produk' : 'Edit Produk'}</h2>
                            <button className="btn-close" onClick={() => setIsModalOpen(false)}><i className="fas fa-times"></i></button>
                        </div>
                        <form onSubmit={handleSubmitProduct} className="admin-form">
                            {/* ... Form fields sama ... */}
                            <div className="form-row">
                                <div className="form-group"><label>Nama</label><input type="text" name="nama" value={formData.nama} onChange={(e) => setFormData({...formData, nama: e.target.value})} required /></div>
                                <div className="form-group">
                                    <label>Kategori</label>
                                    <select name="kategori_id" value={formData.kategori_id} onChange={(e) => setFormData({...formData, kategori_id: e.target.value})} required>
                                        <option value="">Pilih...</option>
                                        {categories.map(c => <option key={c.id} value={c.id}>{c.nama}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group"><label>Harga</label><input type="number" name="harga" value={formData.harga} onChange={(e) => setFormData({...formData, harga: e.target.value})} required /></div>
                                <div className="form-group"><label>Stok</label><input type="number" name="stok" value={formData.stok} onChange={(e) => setFormData({...formData, stok: e.target.value})} required /></div>
                            </div>
                            <div className="form-group" style={{ marginBottom: '20px' }}>
                                <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>Pilih Gambar Produk (Upload)</label>
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    onChange={handleImageUpload} 
                                    style={{ 
                                        padding: '10px', 
                                        background: 'rgba(0, 0, 0, 0.2)', 
                                        border: '1px solid rgba(255, 255, 255, 0.1)', 
                                        borderRadius: '8px', 
                                        width: '100%',
                                        color: '#cbd5e1',
                                        cursor: 'pointer'
                                    }} 
                                />
                                {uploading && <div style={{ fontSize: '13px', color: '#38bdf8', marginTop: '6px', fontWeight: 'bold' }}><i className="fas fa-spinner fa-spin" style={{ marginRight: '6px' }}></i>Mengunggah gambar ke server...</div>}
                                {formData.url_gambar && (
                                    <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '15px', background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                        <img 
                                            src={formData.url_gambar.startsWith('/images') ? `http://localhost:3000${formData.url_gambar}` : formData.url_gambar} 
                                            alt="Pratinjau Gambar" 
                                            style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}
                                        />
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                            <span style={{ fontSize: '12px', color: '#2dd4bf', fontWeight: 'bold' }}><i className="fas fa-check-circle" style={{ marginRight: '4px' }}></i>Gambar Siap Digunakan</span>
                                            <span style={{ fontSize: '11px', color: '#94a3b8', wordBreak: 'break-all' }}>{formData.url_gambar}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="form-group"><label>Deskripsi</label><textarea name="deskripsi" value={formData.deskripsi} onChange={(e) => setFormData({...formData, deskripsi: e.target.value})} rows="3"></textarea></div>
                            <div className="modal-footer">
                                <button type="button" className="btn-cancel" onClick={() => setIsModalOpen(false)}>Batal</button>
                                <button type="submit" className="btn-save">Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Tambah/Edit Kategori */}
            {isCategoryModalOpen && (
                <div className="admin-modal-overlay">
                    <div className="admin-modal" style={{ maxWidth: '450px' }}>
                        <div className="modal-header">
                            <h2>{categoryModalMode === 'add' ? 'Tambah Kategori' : 'Edit Kategori'}</h2>
                            <button className="btn-close" onClick={() => setIsCategoryModalOpen(false)}><i className="fas fa-times"></i></button>
                        </div>
                        <form onSubmit={handleSubmitCategory} className="admin-form">
                            <div className="form-group">
                                <label>Nama Kategori</label>
                                <input 
                                    type="text" 
                                    name="nama" 
                                    value={categoryFormData.nama} 
                                    onChange={(e) => setCategoryFormData({...categoryFormData, nama: e.target.value})} 
                                    required 
                                    placeholder="Contoh: Lobster Konsumsi"
                                />
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn-cancel" onClick={() => setIsCategoryModalOpen(false)}>Batal</button>
                                <button type="submit" className="btn-save">Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Detail Pesanan */}
            {isOrderDetailModalOpen && selectedOrderDetails && (
                <div className="admin-modal-overlay">
                    <div className="admin-modal" style={{ maxWidth: '600px', background: '#1e293b' }}>
                        <div className="modal-header">
                            <h2>Detail Pesanan #{selectedOrderDetails.id}</h2>
                            <button className="btn-close" onClick={() => setIsOrderDetailModalOpen(false)}><i className="fas fa-times"></i></button>
                        </div>
                        <div className="modal-body" style={{ padding: '20px', color: '#cbd5e1' }}>
                            <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
                                <span style={{ padding: '6px 12px', borderRadius: '6px', fontSize: '13px', fontWeight: 'bold', background: '#334155', color: 'white', border: '1px solid #475569' }}>
                                    Status: {selectedOrderDetails.status}
                                </span>
                                {selectedOrderDetails.status !== 'MENUNGGU' && selectedOrderDetails.status !== 'DIBATALKAN' ? (
                                    <span style={{ padding: '6px 12px', borderRadius: '6px', fontSize: '13px', fontWeight: 'bold', background: '#059669', color: 'white' }}>
                                        <i className="fas fa-check-circle"></i> Sudah Dibayar
                                    </span>
                                ) : selectedOrderDetails.status === 'DIBATALKAN' ? (
                                    <span style={{ padding: '6px 12px', borderRadius: '6px', fontSize: '13px', fontWeight: 'bold', background: '#dc2626', color: 'white' }}>
                                        <i className="fas fa-times-circle"></i> Gagal/Batal
                                    </span>
                                ) : (
                                    <span style={{ padding: '6px 12px', borderRadius: '6px', fontSize: '13px', fontWeight: 'bold', background: '#d97706', color: 'white' }}>
                                        <i className="fas fa-clock"></i> Belum Dibayar
                                    </span>
                                )}
                            </div>
                            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
                                <h4 style={{ color: 'white', marginBottom: '10px' }}>Informasi Pengiriman</h4>
                                <p style={{ margin: '0 0 8px 0', fontSize: '14px' }}><strong>Nama:</strong> {selectedOrderDetails.nama_pemesan || 'N/A'}</p>
                                <p style={{ margin: '0 0 8px 0', fontSize: '14px' }}><strong>Alamat:</strong> {selectedOrderDetails.alamat_kirim}</p>
                                <p style={{ margin: '0 0 8px 0', fontSize: '14px' }}><strong>Metode Pembayaran:</strong> <span style={{ background: '#334155', color: '#cbd5e1', padding: '3px 8px', fontSize: '11px', borderRadius: '4px', fontWeight: 'bold', textTransform: 'uppercase' }}>{selectedOrderDetails.metode_pembayaran}</span></p>
                                <p style={{ margin: '0 0 8px 0', fontSize: '14px' }}><strong>Jasa Kirim:</strong> {selectedOrderDetails.jasa_kirim ? <span style={{ background: '#1e3a8a', color: '#93c5fd', padding: '3px 8px', fontSize: '11px', borderRadius: '4px', fontWeight: 'bold' }}>{selectedOrderDetails.jasa_kirim}</span> : 'N/A'}</p>
                                <p style={{ margin: '0 0 12px 0', fontSize: '14px' }}><strong>Catatan:</strong> {selectedOrderDetails.catatan || '-'}</p>
                                
                                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '12px', marginTop: '12px' }}>
                                    <label style={{ display: 'block', fontSize: '13px', color: '#94a3b8', marginBottom: '6px', fontWeight: 'bold' }}>Input / Edit Nomor Resi Pengiriman:</label>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <input 
                                            type="text" 
                                            placeholder="Contoh: JNE123456789" 
                                            value={selectedOrderDetails.no_resi || ''} 
                                            onChange={(e) => setSelectedOrderDetails({ ...selectedOrderDetails, no_resi: e.target.value })}
                                            style={{ 
                                                flex: 1, 
                                                background: 'rgba(0,0,0,0.3)', 
                                                border: '1px solid rgba(255,255,255,0.1)', 
                                                borderRadius: '6px', 
                                                color: 'white', 
                                                padding: '8px 12px',
                                                fontSize: '13px'
                                            }}
                                        />
                                        <button 
                                            onClick={async () => {
                                                try {
                                                    await api.put(`/pesanan/admin/status/${selectedOrderDetails.id}`, { 
                                                        status: selectedOrderDetails.status, 
                                                        no_resi: selectedOrderDetails.no_resi 
                                                    });
                                                    alert('Nomor Resi berhasil disimpan!');
                                                    fetchData();
                                                } catch (err) {
                                                    alert('Gagal menyimpan Nomor Resi');
                                                }
                                            }}
                                            style={{
                                                background: '#2dd4bf',
                                                color: '#0f172a',
                                                border: 'none',
                                                padding: '8px 16px',
                                                borderRadius: '6px',
                                                cursor: 'pointer',
                                                fontWeight: 'bold',
                                                fontSize: '13px'
                                            }}
                                        >
                                            Simpan Resi
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <h4 style={{ color: 'white', marginBottom: '10px' }}>Daftar Produk</h4>
                            {isOrderLoading ? (
                                <div style={{ textAlign: 'center', padding: '20px' }}><div className="spinner"></div></div>
                            ) : (
                                <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '8px', overflow: 'hidden' }}>
                                    {selectedOrderDetails.items && selectedOrderDetails.items.map((item, idx) => (
                                        <div key={idx} style={{ display: 'flex', alignItems: 'center', padding: '15px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                             <img src={item.url_gambar ? (item.url_gambar.startsWith('http') ? item.url_gambar : `http://localhost:3000${item.url_gambar}`) : ''} alt={item.nama} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '6px', marginRight: '15px' }} />
                                            <div style={{ flex: 1 }}>
                                                <h5 style={{ margin: '0 0 5px 0', color: 'white', fontSize: '15px' }}>{item.nama}</h5>
                                                <div style={{ fontSize: '13px', color: '#94a3b8' }}>
                                                    {item.jumlah} x Rp {Number(item.harga_saat_beli).toLocaleString('id-ID')}
                                                </div>
                                            </div>
                                            <div style={{ fontWeight: 'bold', color: '#4ade80' }}>
                                                Rp {Number(item.subtotal).toLocaleString('id-ID')}
                                            </div>
                                        </div>
                                    ))}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', background: 'rgba(255,255,255,0.02)', fontWeight: 'bold', color: 'white' }}>
                                        <span>Total Keseluruhan:</span>
                                        <span style={{ color: '#4ade80', fontSize: '18px' }}>Rp {Number(selectedOrderDetails.total_harga).toLocaleString('id-ID')}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminDashboard;
