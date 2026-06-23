import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import LupaPassword from './pages/LupaPassword'
import ProductDetail from './pages/ProductDetail'
import AdminDashboard from './pages/AdminDashboard'
import RiwayatPesanan from './pages/RiwayatPesanan'
import './App.css'

// Komponen untuk memproteksi halaman
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token')
  if (!token) {
    return <Navigate to="/login" replace />
  }
  return children
}

const AdminRoute = ({ children }) => {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  
  if (!token || user.peran !== 'ADMIN') {
    return <Navigate to="/" replace />
  }
  return children
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/lupa-password" element={<LupaPassword />} />
        <Route path="/" element={<Home />} />
        <Route path="/produk/:id" element={<ProductDetail />} />
        <Route path="/admin/products" element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        } />
        <Route path="/riwayat" element={
          <ProtectedRoute>
            <RiwayatPesanan />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  )
}

export default App


