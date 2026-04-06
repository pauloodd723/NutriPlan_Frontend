import { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function DashboardDirectivo() {
  const { user } = useAuth()
  const [usuarios, setUsuarios] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ username: '', password: '', confirmar: '', rol_interno: 'doctor' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => { fetchUsuarios() }, [])

  const fetchUsuarios = async () => {
    try {
      const res = await api.get('/directivo/usuarios')
      setUsuarios(res.data)
    } catch {}
  }

  const crearUsuario = async () => {
    setError('')
    setSuccess('')
    if (form.password !== form.confirmar) { setError('Las contraseñas no coinciden'); return }
    if (form.password.length < 6) { setError('Contraseña mínima 6 caracteres'); return }
    setLoading(true)
    try {
      const res = await api.post('/directivo/crear-usuario', {
        username: form.username,
        password: form.password,
        rol_interno: form.rol_interno
      })
      setSuccess(`Usuario "${form.username}" creado como ${form.rol_interno}`)
      setForm({ username: '', password: '', confirmar: '', rol_interno: 'doctor' })
      setShowModal(false)
      fetchUsuarios()
    } catch (err) {
      setError(err.response?.data?.detail || 'Error al crear usuario')
    } finally {
      setLoading(false)
    }
  }

  const toggleEstado = async (id) => {
    try {
      await api.put(`/directivo/usuarios/${id}/estado`)
      fetchUsuarios()
    } catch {}
  }

  const rolBadge = (rol) => {
    const map = { directivo: 'badge-blue', doctor: 'badge-green' }
    return <span className={`badge ${map[rol] || 'badge-gray'}`}>{rol}</span>
  }

  const doctores = usuarios.filter(u => u.rol === 'doctor')
  const directivos = usuarios.filter(u => u.rol === 'directivo')

  return (
    <div className="layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <div className="page-title">Panel Directivo</div>
            <div className="page-subtitle">Gestión de usuarios de la institución</div>
          </div>
          <button className="btn btn-primary" onClick={() => { setShowModal(true); setError(''); setSuccess('') }}>
            ➕ Crear usuario
          </button>
        </div>

        {success && <div className="alert alert-success">{success}</div>}

        {/* Stats */}
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', maxWidth: '480px' }}>
          <div className="stat-card blue">
            <div className="stat-val">{directivos.length}</div>
            <div className="stat-label">Directivos</div>
          </div>
          <div className="stat-card green">
            <div className="stat-val">{doctores.length}</div>
            <div className="stat-label">Doctores</div>
          </div>
          <div className="stat-card amber">
            <div className="stat-val">{usuarios.filter(u => u.activo).length}</div>
            <div className="stat-label">Activos</div>
          </div>
        </div>

        {/* Doctores */}
        <div className="card" style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '16px' }}>
            🩺 Doctores / Usuarios
          </h3>
          {doctores.length === 0 ? (
            <div className="empty-state">
              <div className="icon">🩺</div>
              <h3>Sin doctores</h3>
              <p>Crea el primer doctor con el botón "Crear usuario"</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Usuario</th><th>Rol</th><th>Estado</th><th>Último login</th><th>Creado</th><th>Acción</th></tr>
                </thead>
                <tbody>
                  {doctores.map(u => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: 600 }}>{u.username}</td>
                      <td>{rolBadge(u.rol)}</td>
                      <td><span className={`badge ${u.activo ? 'badge-green' : 'badge-gray'}`}>{u.activo ? 'Activo' : 'Inactivo'}</span></td>
                      <td style={{ color: 'var(--text2)', fontSize: '0.8rem' }}>
                        {u.ultimo_login ? new Date(u.ultimo_login).toLocaleDateString('es-CO') : 'Nunca'}
                      </td>
                      <td style={{ color: 'var(--text2)', fontSize: '0.8rem' }}>
                        {new Date(u.created_at).toLocaleDateString('es-CO')}
                      </td>
                      <td>
                        <button
                          className={`btn btn-sm ${u.activo ? 'btn-danger' : 'btn-secondary'}`}
                          onClick={() => toggleEstado(u.id)}
                        >
                          {u.activo ? 'Desactivar' : 'Activar'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Directivos */}
        <div className="card">
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '16px' }}>
            👔 Directivos
          </h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Usuario</th><th>Estado</th><th>Último login</th><th>Acción</th></tr>
              </thead>
              <tbody>
                {directivos.map(u => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600 }}>
                      {u.username} {u.username === user.username && <span className="badge badge-amber" style={{ marginLeft: 6 }}>Tú</span>}
                    </td>
                    <td><span className={`badge ${u.activo ? 'badge-green' : 'badge-gray'}`}>{u.activo ? 'Activo' : 'Inactivo'}</span></td>
                    <td style={{ color: 'var(--text2)', fontSize: '0.8rem' }}>
                      {u.ultimo_login ? new Date(u.ultimo_login).toLocaleDateString('es-CO') : 'Nunca'}
                    </td>
                    <td>
                      {u.username !== user.username && (
                        <button className={`btn btn-sm ${u.activo ? 'btn-danger' : 'btn-secondary'}`} onClick={() => toggleEstado(u.id)}>
                          {u.activo ? 'Desactivar' : 'Activar'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Modal crear usuario */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">➕ Crear nuevo usuario</div>
            {error && <div className="alert alert-error">{error}</div>}

            <div className="form-group">
              <label className="form-label">Rol</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {['doctor', 'directivo'].map(r => (
                  <button
                    key={r}
                    className={`btn ${form.rol_interno === r ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setForm({ ...form, rol_interno: r })}
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    {r === 'doctor' ? '🩺 Doctor' : '👔 Directivo'}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Nombre de usuario</label>
              <input className="form-input" value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                placeholder="dr_juan_perez" autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">Contraseña</label>
              <input className="form-input" type="password" value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
            </div>
            <div className="form-group">
              <label className="form-label">Confirmar contraseña</label>
              <input className="form-input" type="password" value={form.confirmar}
                onChange={e => setForm({ ...form, confirmar: e.target.value })} placeholder="••••••••" />
            </div>

            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={crearUsuario} disabled={loading || !form.username || !form.password}>
                {loading ? 'Creando...' : 'Crear usuario'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
