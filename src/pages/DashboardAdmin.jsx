import { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import api from '../services/api'

export default function DashboardAdmin() {
  const [stats, setStats] = useState(null)
  const [tokens, setTokens] = useState([])
  const [instituciones, setInstituciones] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [activeTab, setActiveTab] = useState('overview')
  const [showTokenModal, setShowTokenModal] = useState(false)
  const [showInstModal, setShowInstModal] = useState(false)
  const [tokenGenerado, setTokenGenerado] = useState(null)
  const [tokenForm, setTokenForm] = useState({ institucion_id: '', dias_expiracion: 30 })
  const [instForm, setInstForm] = useState({ nombre: '', nit: '', ciudad: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    try {
      const [s, t, i, u] = await Promise.all([
        api.get('/admin/estadisticas'),
        api.get('/admin/tokens'),
        api.get('/admin/instituciones'),
        api.get('/admin/usuarios')
      ])
      setStats(s.data)
      setTokens(t.data)
      setInstituciones(i.data)
      setUsuarios(u.data)
    } catch {}
  }

  const generarToken = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/admin/tokens/generar', {
        institucion_id: tokenForm.institucion_id || null,
        dias_expiracion: parseInt(tokenForm.dias_expiracion)
      })
      setTokenGenerado(res.data.token)
      fetchAll()
    } catch (err) {
      setError(err.response?.data?.detail || 'Error generando token')
    } finally {
      setLoading(false)
    }
  }

  const crearInstitucion = async () => {
    setLoading(true)
    setError('')
    try {
      await api.post('/admin/instituciones', instForm)
      setShowInstModal(false)
      setInstForm({ nombre: '', nit: '', ciudad: '' })
      fetchAll()
    } catch (err) {
      setError(err.response?.data?.detail || 'Error')
    } finally {
      setLoading(false)
    }
  }

  const copyToken = (t) => navigator.clipboard.writeText(t)

  const rolBadge = (rol) => {
    const map = { admin: 'badge-red', directivo: 'badge-blue', doctor: 'badge-green' }
    return <span className={`badge ${map[rol] || 'badge-gray'}`}>{rol}</span>
  }

  return (
    <div className="layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <div className="page-title">Panel Administrador</div>
            <div className="page-subtitle">Control total del sistema NutriPlan</div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn btn-secondary" onClick={() => { setShowInstModal(true); setTokenGenerado(null); setError('') }}>
              🏥 Nueva institución
            </button>
            <button className="btn btn-primary" onClick={() => { setShowTokenModal(true); setTokenGenerado(null); setError('') }}>
              🔑 Generar token
            </button>
          </div>
        </div>

        {/* Stats */}
        {stats && (
          <div className="stats-grid">
            <div className="stat-card green">
              <div className="stat-val">{stats.total_usuarios}</div>
              <div className="stat-label">Usuarios activos</div>
            </div>
            <div className="stat-card blue">
              <div className="stat-val">{stats.total_directivos}</div>
              <div className="stat-label">Directivos</div>
            </div>
            <div className="stat-card green">
              <div className="stat-val">{stats.total_doctores}</div>
              <div className="stat-label">Doctores</div>
            </div>
            <div className="stat-card amber">
              <div className="stat-val">{stats.total_pacientes}</div>
              <div className="stat-label">Pacientes</div>
            </div>
            <div className="stat-card blue">
              <div className="stat-val">{stats.total_planes}</div>
              <div className="stat-label">Planes generados</div>
            </div>
            <div className="stat-card amber">
              <div className="stat-val">{stats.tokens_activos}</div>
              <div className="stat-label">Tokens activos</div>
            </div>
            <div className="stat-card red">
              <div className="stat-val">{stats.instituciones}</div>
              <div className="stat-label">Instituciones</div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="tabs">
          {['overview', 'tokens', 'usuarios', 'instituciones'].map(t => (
            <div key={t} className={`tab${activeTab === t ? ' active' : ''}`} onClick={() => setActiveTab(t)}>
              {t === 'overview' ? 'Resumen' : t.charAt(0).toUpperCase() + t.slice(1)}
            </div>
          ))}
        </div>

        {activeTab === 'tokens' && (
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Token</th>
                    <th>Estado</th>
                    <th>Generado por</th>
                    <th>Institución</th>
                    <th>Usado por</th>
                    <th>Expira</th>
                  </tr>
                </thead>
                <tbody>
                  {tokens.map((t, i) => (
                    <tr key={i}>
                      <td>
                        <span style={{ fontFamily: 'JetBrains Mono', fontSize: '0.78rem', color: 'var(--accent)' }}>
                          {t.token?.slice(0, 16)}…
                        </span>
                        <button className="btn btn-sm btn-secondary" style={{ marginLeft: 8 }} onClick={() => copyToken(t.token)}>
                          📋
                        </button>
                      </td>
                      <td>
                        <span className={`badge ${t.usado ? 'badge-gray' : 'badge-green'}`}>
                          {t.usado ? 'Usado' : 'Disponible'}
                        </span>
                      </td>
                      <td>{t.generado_por || '—'}</td>
                      <td>{t.institucion || '—'}</td>
                      <td>{t.usado_por || '—'}</td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text2)' }}>
                        {t.fecha_expiracion ? new Date(t.fecha_expiracion).toLocaleDateString('es-CO') : '—'}
                      </td>
                    </tr>
                  ))}
                  {tokens.length === 0 && (
                    <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text3)', padding: '32px' }}>No hay tokens</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'usuarios' && (
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Usuario</th><th>Rol</th><th>Institución</th><th>Estado</th><th>Último login</th><th>Creado</th></tr>
                </thead>
                <tbody>
                  {usuarios.map(u => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: 600 }}>{u.username}</td>
                      <td>{rolBadge(u.rol)}</td>
                      <td style={{ color: 'var(--text2)' }}>{u.institucion || '—'}</td>
                      <td>
                        <span className={`badge ${u.activo ? 'badge-green' : 'badge-gray'}`}>
                          {u.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text2)' }}>
                        {u.ultimo_login ? new Date(u.ultimo_login).toLocaleDateString('es-CO') : 'Nunca'}
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text2)' }}>
                        {new Date(u.created_at).toLocaleDateString('es-CO')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'instituciones' && (
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Nombre</th><th>NIT</th><th>Ciudad</th><th>Estado</th></tr>
                </thead>
                <tbody>
                  {instituciones.map(i => (
                    <tr key={i.id}>
                      <td style={{ fontWeight: 600 }}>{i.nombre}</td>
                      <td style={{ fontFamily: 'JetBrains Mono', fontSize: '0.85rem' }}>{i.nit || '—'}</td>
                      <td>{i.ciudad || '—'}</td>
                      <td><span className="badge badge-green">Activa</span></td>
                    </tr>
                  ))}
                  {instituciones.length === 0 && (
                    <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text3)', padding: '32px' }}>No hay instituciones</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'overview' && (
          <div className="card">
            <h3 style={{ marginBottom: '16px', fontSize: '0.95rem', fontWeight: 700 }}>Últimos usuarios</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Usuario</th><th>Rol</th><th>Institución</th><th>Estado</th></tr>
                </thead>
                <tbody>
                  {usuarios.slice(0, 8).map(u => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: 600 }}>{u.username}</td>
                      <td>{rolBadge(u.rol)}</td>
                      <td style={{ color: 'var(--text2)' }}>{u.institucion || '—'}</td>
                      <td><span className={`badge ${u.activo ? 'badge-green' : 'badge-gray'}`}>{u.activo ? 'Activo' : 'Inactivo'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Modal generar token */}
      {showTokenModal && (
        <div className="modal-overlay" onClick={() => { setShowTokenModal(false); setTokenGenerado(null) }}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">🔑 Generar token de acceso</div>
            {error && <div className="alert alert-error">{error}</div>}

            {tokenGenerado ? (
              <div>
                <div className="alert alert-success">✅ Token generado correctamente</div>
                <p style={{ color: 'var(--text2)', fontSize: '0.875rem', marginBottom: '12px' }}>
                  Copia y entrega este token al directivo. Solo se puede usar una vez.
                </p>
                <div className="token-box">{tokenGenerado}</div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                  <button className="btn btn-secondary" onClick={() => copyToken(tokenGenerado)}>📋 Copiar</button>
                  <button className="btn btn-secondary" onClick={() => { setShowTokenModal(false); setTokenGenerado(null) }}>Cerrar</button>
                </div>
              </div>
            ) : (
              <>
                <div className="form-group">
                  <label className="form-label">Institución (opcional)</label>
                  <select className="form-select" value={tokenForm.institucion_id} onChange={e => setTokenForm({ ...tokenForm, institucion_id: e.target.value })}>
                    <option value="">Sin institución</option>
                    {instituciones.map(i => <option key={i.id} value={i.id}>{i.nombre}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Días de expiración</label>
                  <input className="form-input" type="number" min="1" max="365" value={tokenForm.dias_expiracion}
                    onChange={e => setTokenForm({ ...tokenForm, dias_expiracion: e.target.value })} />
                </div>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                  <button className="btn btn-secondary" onClick={() => setShowTokenModal(false)}>Cancelar</button>
                  <button className="btn btn-primary" onClick={generarToken} disabled={loading}>
                    {loading ? 'Generando...' : 'Generar'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Modal nueva institución */}
      {showInstModal && (
        <div className="modal-overlay" onClick={() => setShowInstModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">🏥 Nueva institución</div>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group">
              <label className="form-label">Nombre *</label>
              <input className="form-input" value={instForm.nombre} onChange={e => setInstForm({ ...instForm, nombre: e.target.value })} placeholder="Hospital Central..." />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">NIT</label>
                <input className="form-input" value={instForm.nit} onChange={e => setInstForm({ ...instForm, nit: e.target.value })} placeholder="900123456-7" />
              </div>
              <div className="form-group">
                <label className="form-label">Ciudad</label>
                <input className="form-input" value={instForm.ciudad} onChange={e => setInstForm({ ...instForm, ciudad: e.target.value })} placeholder="Pasto" />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowInstModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={crearInstitucion} disabled={loading || !instForm.nombre}>
                {loading ? 'Guardando...' : 'Crear institución'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
