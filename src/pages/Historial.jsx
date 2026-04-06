import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import api from '../services/api'

export default function Historial() {
  const [planes, setPlanes] = useState([])
  const [loading, setLoading] = useState(true)
  const [filtros, setFiltros] = useState({ identificacion: '', doctor_email: '', nombre: '' })
  const [descargando, setDescargando] = useState(null)

  useEffect(() => { fetchHistorial() }, [])

  const fetchHistorial = async (f = filtros) => {
    setLoading(true)
    try {
      const params = {}
      if (f.identificacion) params.identificacion = f.identificacion
      if (f.doctor_email)   params.doctor_email = f.doctor_email
      const res = await api.get('/historial/planes', { params })
      setPlanes(res.data)
    } catch {}
    finally { setLoading(false) }
  }

  const buscar = () => fetchHistorial(filtros)

  const limpiar = () => {
    const f = { identificacion:'', doctor_email:'', nombre:'' }
    setFiltros(f); fetchHistorial(f)
  }

  const descargarPDF = async (planId, pacienteNombre, version) => {
    setDescargando(planId)
    try {
      const res = await api.get(`/planes/${planId}/pdf`, { responseType:'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data], { type:'application/pdf' }))
      const a = document.createElement('a')
      a.href = url
      a.download = `plan_${pacienteNombre?.replace(/ /g,'_')}_v${version}.pdf`
      a.click()
      window.URL.revokeObjectURL(url)
    } catch { alert('Error descargando PDF') }
    finally { setDescargando(null) }
  }

  const filtrados = filtros.nombre
    ? planes.filter(p => p.paciente?.toLowerCase().includes(filtros.nombre.toLowerCase()))
    : planes

  return (
    <div className="layout">
      <Sidebar/>
      <main className="main-content">
        <div className="page-header">
          <div>
            <div className="page-title">Historial de planes</div>
            <div className="page-subtitle">Todos los planes nutricionales generados</div>
          </div>
        </div>

        {/* Filtros */}
        <div className="card" style={{ marginBottom:20, padding:16 }}>
          <div style={{ display:'flex', gap:12, flexWrap:'wrap', alignItems:'flex-end' }}>
            <div style={{ flex:1, minWidth:180 }}>
              <label className="form-label">Cédula del paciente</label>
              <input className="form-input" placeholder="Ej: 12345678"
                value={filtros.identificacion}
                onChange={e => setFiltros({...filtros, identificacion: e.target.value})}
                onKeyDown={e => e.key === 'Enter' && buscar()} />
            </div>
            <div style={{ flex:1, minWidth:180 }}>
              <label className="form-label">Nombre del paciente</label>
              <input className="form-input" placeholder="Buscar nombre..."
                value={filtros.nombre}
                onChange={e => setFiltros({...filtros, nombre: e.target.value})} />
            </div>
            <div style={{ flex:1, minWidth:200 }}>
              <label className="form-label">Correo del doctor</label>
              <input className="form-input" placeholder="doctor@email.com"
                value={filtros.doctor_email}
                onChange={e => setFiltros({...filtros, doctor_email: e.target.value})}
                onKeyDown={e => e.key === 'Enter' && buscar()} />
            </div>
            <div style={{ display:'flex', gap:8 }}>
              <button className="btn btn-primary" onClick={buscar}>🔍 Buscar</button>
              <button className="btn btn-secondary" onClick={limpiar}>✕ Limpiar</button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner"/><span>Cargando...</span></div>
        ) : filtrados.length === 0 ? (
          <div className="card"><div className="empty-state"><div className="icon">📋</div><h3>Sin planes</h3><p>No hay resultados para los filtros aplicados.</p></div></div>
        ) : (
          <div className="card">
            <div style={{ color:'var(--text2)', fontSize:'0.8rem', marginBottom:12 }}>
              {filtrados.length} plan{filtrados.length !== 1 ? 'es' : ''} encontrado{filtrados.length !== 1 ? 's' : ''}
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Paciente</th>
                    <th>Cédula</th>
                    <th>Doctor</th>
                    <th>Correo doctor</th>
                    <th>Calorías</th>
                    <th>Macros</th>
                    <th>Ver.</th>
                    <th>Fecha</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((p, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight:600 }}>{p.paciente}</td>
                      <td style={{ fontFamily:'JetBrains Mono', fontSize:'0.8rem', color:'var(--text2)' }}>
                        {p.identificacion_paciente || '—'}
                      </td>
                      <td style={{ color:'var(--text2)' }}>{p.doctor_nombre || p.doctor}</td>
                      <td style={{ color:'var(--accent2)', fontSize:'0.8rem' }}>{p.doctor_email || '—'}</td>
                      <td style={{ fontFamily:'JetBrains Mono' }}>{p.calorias_estimadas} kcal</td>
                      <td style={{ fontFamily:'JetBrains Mono', fontSize:'0.78rem', color:'var(--text2)' }}>
                        C:{p.carbohidratos_g}g P:{p.proteinas_g}g G:{p.grasas_g}g
                      </td>
                      <td><span className="badge badge-blue">v{p.version}</span></td>
                      <td style={{ color:'var(--text3)', fontSize:'0.8rem' }}>
                        {new Date(p.fecha_plan).toLocaleDateString('es-CO')}
                      </td>
                      <td>
                        <div style={{ display:'flex', gap:6 }}>
                          <Link to={`/paciente/${p.plan_id}`}>
                            <button className="btn btn-sm btn-secondary">Ver</button>
                          </Link>
                          <button className="btn btn-sm btn-primary"
                            onClick={() => descargarPDF(p.plan_id, p.paciente, p.version)}
                            disabled={descargando === p.plan_id}>
                            {descargando === p.plan_id ? '⏳' : '📥'} PDF
                          </button>
                        </div>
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
