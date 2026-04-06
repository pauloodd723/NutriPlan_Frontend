import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function DashboardDoctor() {
  const { user } = useAuth()
  const [pacientes, setPacientes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => { fetchPacientes() }, [])

  const fetchPacientes = async () => {
    try {
      const res = await api.get('/pacientes')
      setPacientes(res.data)
    } catch {} finally { setLoading(false) }
  }

  const filtered = pacientes.filter(p =>
    p.paciente?.toLowerCase().includes(search.toLowerCase()) ||
    p.doctor?.toLowerCase().includes(search.toLowerCase())
  )

  const imc_badge = (imc) => {
    if (!imc) return null
    if (imc < 18.5) return <span className="badge badge-blue">Bajo peso</span>
    if (imc < 25) return <span className="badge badge-green">Normal</span>
    if (imc < 30) return <span className="badge badge-amber">Sobrepeso</span>
    return <span className="badge badge-red">Obesidad</span>
  }

  return (
    <div className="layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <div className="page-title">Pacientes</div>
            <div className="page-subtitle">
              {user.rol === 'directivo' ? 'Todos los pacientes de la institución' : 'Mis pacientes'}
            </div>
          </div>
          <Link to="/paciente/nuevo">
            <button className="btn btn-primary">➕ Nuevo paciente</button>
          </Link>
        </div>

        {/* Search */}
        <div style={{ marginBottom: '20px' }}>
          <input
            className="form-input"
            style={{ maxWidth: '360px' }}
            placeholder="🔍 Buscar paciente o doctor..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Stats rápidas */}
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', maxWidth: '420px', marginBottom: '24px' }}>
          <div className="stat-card green">
            <div className="stat-val">{pacientes.length}</div>
            <div className="stat-label">Total</div>
          </div>
          <div className="stat-card amber">
            <div className="stat-val">{pacientes.filter(p => p.hba1c >= 5.7 && p.hba1c <= 6.4).length}</div>
            <div className="stat-label">Prediabetes</div>
          </div>
          <div className="stat-card blue">
            <div className="stat-val">{pacientes.filter(p => p.glucosa_ayunas >= 100).length}</div>
            <div className="stat-label">Glucosa alta</div>
          </div>
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner"/><span>Cargando pacientes...</span></div>
        ) : filtered.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="icon">🧑‍⚕️</div>
              <h3>{search ? 'Sin resultados' : 'Sin pacientes'}</h3>
              <p style={{ marginBottom: 16 }}>
                {search ? 'Intenta con otro término de búsqueda' : 'Agrega tu primer paciente para comenzar'}
              </p>
              {!search && (
                <Link to="/paciente/nuevo">
                  <button className="btn btn-primary">➕ Nuevo paciente</button>
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Paciente</th>
                    <th>Edad / Sexo</th>
                    <th>IMC</th>
                    <th>Glucosa</th>
                    <th>HbA1c</th>
                    <th>Objetivo</th>
                    {user.rol !== 'doctor' && <th>Doctor</th>}
                    <th>Registrado</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(p => (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 600 }}>{p.paciente}</td>
                      <td style={{ color: 'var(--text2)' }}>{p.edad} años · {p.sexo_biologico === 'Femenino' ? '♀' : '♂'}</td>
                      <td>
                        {p.imc && (
                          <span style={{ fontFamily: 'JetBrains Mono', marginRight: 6 }}>{p.imc}</span>
                        )}
                        {imc_badge(p.imc)}
                      </td>
                      <td>
                        {p.glucosa_ayunas ? (
                          <span style={{ fontFamily: 'JetBrains Mono', color: p.glucosa_ayunas >= 100 ? 'var(--accent3)' : 'var(--text)' }}>
                            {p.glucosa_ayunas} mg/dL
                          </span>
                        ) : '—'}
                      </td>
                      <td>
                        {p.hba1c ? (
                          <span style={{ fontFamily: 'JetBrains Mono', color: p.hba1c >= 5.7 ? 'var(--accent3)' : 'var(--text)' }}>
                            {p.hba1c}%
                          </span>
                        ) : '—'}
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text2)' }}>
                        {p.objetivo_principal?.replace(/_/g, ' ')}
                      </td>
                      {user.rol !== 'doctor' && <td style={{ color: 'var(--text2)' }}>{p.doctor}</td>}
                      <td style={{ fontSize: '0.8rem', color: 'var(--text3)' }}>
                        {new Date(p.created_at).toLocaleDateString('es-CO')}
                      </td>
                      <td>
                        <Link to={`/paciente/${p.id}`}>
                          <button className="btn btn-sm btn-secondary">Ver →</button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
