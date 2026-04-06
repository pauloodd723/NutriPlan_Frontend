import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './pages/Login'
import RegistroToken from './pages/RegistroToken'
import DashboardAdmin from './pages/DashboardAdmin'
import DashboardDirectivo from './pages/DashboardDirectivo'
import DashboardDoctor from './pages/DashboardDoctor'
import NuevoPaciente from './pages/NuevoPaciente'
import DetallePaciente from './pages/DetallePaciente'
import Historial from './pages/Historial'
import './styles/global.css'

function PrivateRoute({ children, roles }) {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }
  if (roles && !roles.includes(user.rol)) {
    return <Navigate to="/login" replace />
  }
  return children
}

function RoleRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.rol === 'admin') return <Navigate to="/admin" replace />
  if (user.rol === 'directivo') return <Navigate to="/directivo" replace />
  return <Navigate to="/doctor" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/registro-token" element={<RegistroToken />} />
          <Route path="/" element={<RoleRedirect />} />
          <Route path="/admin" element={
            <PrivateRoute roles={['admin']}><DashboardAdmin /></PrivateRoute>
          } />
          <Route path="/directivo" element={
            <PrivateRoute roles={['directivo']}><DashboardDirectivo /></PrivateRoute>
          } />
          <Route path="/doctor" element={
            <PrivateRoute roles={['doctor', 'directivo']}><DashboardDoctor /></PrivateRoute>
          } />
          <Route path="/paciente/nuevo" element={
            <PrivateRoute roles={['doctor', 'directivo']}><NuevoPaciente /></PrivateRoute>
          } />
          <Route path="/paciente/:id" element={
            <PrivateRoute roles={['doctor', 'directivo', 'admin']}><DetallePaciente /></PrivateRoute>
          } />
          <Route path="/historial" element={
            <PrivateRoute roles={['doctor', 'directivo', 'admin']}><Historial /></PrivateRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}