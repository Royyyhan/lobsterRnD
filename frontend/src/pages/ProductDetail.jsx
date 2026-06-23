import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import '../styles/home.css';

function ProductDetail() {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        if (savedUser) setUser(JSON.parse(savedUser));

        const fetchProduct = async () => {
            try {
                const response = await axios.get(`http://localhost:3000/produk/${id}`);
                setProduct(response.data);
            } catch (err) {
                console.error('Gagal mengambil detail produk:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    const handleAddToCart = async () => {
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
            alert('Berhasil ditambah ke keranjang');
        } catch (err) {
            alert('Gagal menambah ke keranjang');
        }
    };

    if (loading) return (
        <div className="loading-container">
            <div className="spinner"></div>
            <p>Memuat detail lobster...</p>
        </div>
    );

    if (!product) return <div className="no-products">Produk tidak ditemukan.</div>;

    return (
        <div className="home-container">
            <nav className="navbar scrolled">
                <div className="nav-content">
                    <div className="nav-logo" onClick={() => navigate('/')} style={{cursor: 'pointer'}}>
                        <span className="brand-name">
                            <span className="text-blue">Lobster</span> <span className="text-green">RnD</span>
                        </span>
                    </div>


                    <div className="nav-links">
                        <Link to="/" className="nav-link">
                            <i className="fas fa-arrow-left" style={{ marginRight: '8px' }}></i>
                            Kembali ke Beranda
                        </Link>
                    </div>
                </div>
            </nav>

            <main style={{ padding: '120px 5%', maxWidth: '100%', margin: '0' }}>
                <div className="detail-layout">
                    <div className="detail-image">
                        <img src={product.url_gambar ? (product.url_gambar.startsWith('http') ? product.url_gambar : `http://localhost:3000${product.url_gambar}`) : ''} alt={product.nama} />
                    </div>
                    <div className="detail-info">
                        <span className="product-tag">{product.kategori}</span>
                        <h1>{product.nama}</h1>
                        <p className="detail-price">Rp {Number(product.harga).toLocaleString('id-ID')}</p>
                        
                        <div className="description-box">
                            <h3><i className="fas fa-info-circle" style={{ marginRight: '8px' }}></i> Deskripsi Produk</h3>
                            <p>{product.deskripsi}</p>
                        </div>

                        <div className="action-buttons">
                            <button 
                                className="add-to-cart" 
                                onClick={handleAddToCart}
                            >
                                <i className="fas fa-cart-plus" style={{ marginRight: '10px' }}></i>
                                Tambah ke Keranjang
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default ProductDetail;
