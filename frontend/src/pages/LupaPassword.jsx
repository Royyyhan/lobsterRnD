import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import '../styles/auth.css';

function LupaPassword() {
    const [nama, setNama] = useState('');
    const [email, setEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Validasi password baru
        if (newPassword.length < 6) {
            setError('Password baru minimal 6 karakter');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Password baru dan konfirmasi tidak cocok');
            return;
        }

        setLoading(true);

        try {
            const response = await axios.post('http://localhost:3000/auth/reset-password', {
                email,
                nama,
                newPassword
            });

            setSuccess(response.data.message);
            
            // Redirect ke halaman login setelah 3 detik
            setTimeout(() => {
                navigate('/login');
            }, 3000);
        } catch (err) {
            if (err.response) {
                setError(err.response.data.message);
            } else {
                setError('Tidak dapat terhubung ke server');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-container">
            {/* Animated background elements */}
            <div className="register-bg-shapes">
                <div className="r-shape r-shape-1"></div>
                <div className="r-shape r-shape-2"></div>
                <div className="r-shape r-shape-3"></div>
                <div className="r-shape r-shape-4"></div>
            </div>

            <div className="register-card" style={{ maxWidth: '420px' }}>
                {/* Header */}
                <div className="register-header">
                    <div className="register-logo">
                        <img src="/logo.png" alt="Logo RnD" className="auth-logo-img" />
                    </div>
                    <h1 className="register-title" style={{ fontSize: '24px' }}>Lupa Password?</h1>
                    <p className="register-subtitle">Setel ulang password akun Anda</p>
                </div>

                {/* Error message */}
                {error && (
                    <div className="register-error">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
                            <path d="M8 5V9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                            <circle cx="8" cy="11.5" r="0.75" fill="currentColor" />
                        </svg>
                        <span>{error}</span>
                    </div>
                )}

                {/* Success message */}
                {success && (
                    <div className="register-error" style={{ background: 'rgba(45, 212, 191, 0.1)', border: '1px solid rgba(45, 212, 191, 0.2)', color: '#2dd4bf' }}>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
                            <path d="M5 8.5L7 10.5L11 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span>{success}</span>
                    </div>
                )}

                {/* Reset Form */}
                <form onSubmit={handleSubmit} className="register-form">
                    <div className="form-group">
                        <label htmlFor="reset-nama">Nama Lengkap Terdaftar</label>
                        <div className="input-wrapper">
                            <svg className="input-icon" width="18" height="18" viewBox="0 0 18 18" fill="none">
                                <circle cx="9" cy="6" r="3" stroke="currentColor" strokeWidth="1.5" />
                                <path d="M3 16C3 13.2386 5.68629 11 9 11C12.3137 11 15 13.2386 15 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                            </svg>
                            <input
                                id="reset-nama"
                                type="text"
                                placeholder="Masukkan nama lengkap Anda"
                                value={nama}
                                onChange={(e) => setNama(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="reset-email">Email Terdaftar</label>
                        <div className="input-wrapper">
                            <svg className="input-icon" width="18" height="18" viewBox="0 0 18 18" fill="none">
                                <rect x="2" y="4" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" />
                                <path d="M2 6L9 10L16 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                            </svg>
                            <input
                                id="reset-email"
                                type="email"
                                placeholder="nama@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="new-password">Password Baru</label>
                        <div className="input-wrapper">
                            <svg className="input-icon" width="18" height="18" viewBox="0 0 18 18" fill="none">
                                <rect x="3" y="8" width="12" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" />
                                <path d="M6 8V5C6 3.34315 7.34315 2 9 2C10.6569 2 12 3.34315 12 5V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                <circle cx="9" cy="12" r="1" fill="currentColor" />
                            </svg>
                            <input
                                id="new-password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Minimal 6 karakter"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                            />
                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? (
                                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                                        <path d="M2 9C2 9 5 4 9 4C13 4 16 9 16 9C16 9 13 14 9 14C5 14 2 9 2 9Z" stroke="currentColor" strokeWidth="1.5" />
                                        <circle cx="9" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.5" />
                                        <path d="M3 15L15 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                    </svg>
                                ) : (
                                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                                        <path d="M2 9C2 9 5 4 9 4C13 4 16 9 16 9C16 9 13 14 9 14C5 14 2 9 2 9Z" stroke="currentColor" strokeWidth="1.5" />
                                        <circle cx="9" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.5" />
                                    </svg>
                                )}
                            </button>
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirm-new-password">Konfirmasi Password Baru</label>
                        <div className="input-wrapper">
                            <svg className="input-icon" width="18" height="18" viewBox="0 0 18 18" fill="none">
                                <rect x="3" y="8" width="12" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" />
                                <path d="M6 8V5C6 3.34315 7.34315 2 9 2C10.6569 2 12 3.34315 12 5V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                <path d="M7 12L8.5 13.5L11 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <input
                                id="confirm-new-password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Ulangi password baru"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="register-btn"
                        style={{ background: 'linear-gradient(135deg, #0284c7 0%, #0d9488 100%)', boxShadow: '0 4px 20px rgba(13, 148, 136, 0.2)' }}
                        disabled={loading}
                    >
                        {loading ? (
                            <div className="spinner"></div>
                        ) : (
                            'Setel Ulang Password'
                        )}
                    </button>
                </form>

                {/* Footer link */}
                <div className="register-footer" style={{ marginTop: '20px' }}>
                    <p>Kembali ke <Link to="/login" className="login-link">Halaman Login</Link></p>
                </div>
            </div>
        </div>
    );
}

export default LupaPassword;
