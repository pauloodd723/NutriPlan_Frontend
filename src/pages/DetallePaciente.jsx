import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import api from '../services/api'

export default function DetallePaciente() {
  const { id } = useParams()
  const [paciente, setPaciente] = useState(null)
  const [planes, setPlanes] = useState([])
  const [planActual, setPlanActual] = useState(null)
  const [loading, setLoading] = useState(true)
  const [generando, setGenerando] = useState(false)
  const [descargando, setDescargando] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('perfil')
  const [editMode, setEditMode] = useState(false)
  const [editForm, setEditForm] = useState({})
  const [guardando, setGuardando] = useState(false)

  useEffect(() => { fetchData() }, [id])

  const fetchData = async () => {
    try {
      const [p, pl] = await Promise.all([api.get(`/pacientes/${id}`), api.get(`/pacientes/${id}/planes`)])
      setPaciente(p.data)
      setEditForm({ identificacion: p.data.identificacion || '', email: p.data.email || '', nombre: p.data.nombre, edad: p.data.edad, peso_kg: p.data.peso_kg, estatura_cm: p.data.estatura_cm })
      setPlanes(pl.data)
      if (pl.data.length > 0) {
        const lp = await api.get(`/planes/${pl.data[0].id}`)
        setPlanActual(lp.data)
      }
    } catch { setError('Error cargando datos') }
    finally { setLoading(false) }
  }

  const generarPlan = async () => {
    setGenerando(true); setError('')
    try {
      const res = await api.post(`/generar-plan/${id}`)
      setPlanActual(res.data); setActiveTab('plan'); fetchData()
    } catch (err) { setError(err.response?.data?.detail || 'Error generando plan') }
    finally { setGenerando(false) }
  }

  const verPlan = async (planId) => {
    try { const res = await api.get(`/planes/${planId}`); setPlanActual(res.data); setActiveTab('plan') }
    catch {}
  }

  const descargarPDF = async (planId) => {
    setDescargando(true)
    try {
      const res = await api.get(`/planes/${planId}/pdf`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const a = document.createElement('a')
      a.href = url
      a.download = `plan_${paciente?.nombre?.replace(/ /g, '_')}_v${planActual?.version || 1}.pdf`
      a.click()
      window.URL.revokeObjectURL(url)
    } catch (e) { setError('Error descargando PDF. Verifica que reportlab esté instalado.') }
    finally { setDescargando(false) }
  }

  const guardarEdicion = async () => {
    setGuardando(true)
    try {
      await api.put(`/pacientes/${id}`, editForm)
      setEditMode(false); fetchData()
    } catch (e) { setError('Error guardando') }
    finally { setGuardando(false) }
  }

  if (loading) return <div className="layout"><Sidebar/><main className="main-content"><div className="loading-center"><div className="spinner"/></div></main></div>

  const imc = paciente?.imc
  const imcColor = !imc ? 'var(--text)' : imc < 25 ? 'var(--accent)' : imc < 30 ? 'var(--accent3)' : 'var(--danger)'

  return (
    <div className="layout">
      <Sidebar/>
      <main className="main-content">
        <div className="page-header">
          <div style={{ display:'flex', alignItems:'center', gap:16 }}>
            <Link to="/doctor"><button className="btn btn-secondary btn-sm">←</button></Link>
            <div>
              <div className="page-title">{paciente?.nombre}</div>
              <div className="page-subtitle" style={{ display:'flex', alignItems:'center', gap:8 }}>
                {paciente?.identificacion && <span style={{ fontFamily:'JetBrains Mono', fontSize:'0.8rem' }}>CC {paciente.identificacion}</span>}
                {paciente?.identificacion && <span>·</span>}
                <span>{paciente?.edad} años · {paciente?.sexo_biologico}</span>
              </div>
            </div>
          </div>
          <div style={{ display:'flex', gap:8 }}>
            <button className="btn btn-secondary" onClick={() => setEditMode(!editMode)}>
              {editMode ? 'Cancelar' : '✎ Editar'}
            </button>
            <button className="btn btn-primary" onClick={generarPlan} disabled={generando} style={{ minWidth:200, justifyContent:'center' }}>
              {generando ? <><div className="spinner" style={{ width:18, height:18, borderWidth:2 }}/> Generando...</> : '✦ Generar plan'}
            </button>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Edit mode inline */}
        {editMode && (
          <div className="card" style={{ marginBottom:20, border:'1px solid var(--accent2)' }}>
            <div style={{ fontWeight:700, marginBottom:16, color:'var(--accent2)' }}>✎ Editar datos del paciente</div>
            <div className="grid-2" style={{ marginBottom:12 }}>
              <div className="form-group">
                <label className="form-label">Cédula / Identificación</label>
                <input className="form-input" value={editForm.identificacion} onChange={e => setEditForm({...editForm, identificacion: e.target.value})} placeholder="12345678" />
              </div>
              <div className="form-group">
                <label className="form-label">Correo electrónico</label>
                <input className="form-input" type="email" value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} placeholder="paciente@email.com" />
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Peso (kg)</label>
                <input className="form-input" type="number" step="0.1" value={editForm.peso_kg} onChange={e => setEditForm({...editForm, peso_kg: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Glucosa en ayunas</label>
                <input className="form-input" type="number" step="0.1" value={editForm.glucosa_ayunas || ''} onChange={e => setEditForm({...editForm, glucosa_ayunas: e.target.value})} />
              </div>
            </div>
            <div style={{ display:'flex', justifyContent:'flex-end', gap:8 }}>
              <button className="btn btn-secondary" onClick={() => setEditMode(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={guardarEdicion} disabled={guardando}>
                {guardando ? 'Guardando...' : '💾 Guardar cambios'}
              </button>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="stats-grid" style={{ gridTemplateColumns:'repeat(5, 1fr)', marginBottom:24 }}>
          {[
            ['IMC', imc || '—', imcColor],
            ['Glucosa', paciente?.glucosa_ayunas ? `${paciente.glucosa_ayunas}` : '—', paciente?.glucosa_ayunas >= 100 ? 'var(--accent3)' : 'var(--text)'],
            ['HbA1c', paciente?.hba1c ? `${paciente.hba1c}%` : '—', paciente?.hba1c >= 5.7 ? 'var(--accent3)' : 'var(--text)'],
            ['Peso', `${paciente?.peso_kg} kg`, 'var(--text)'],
            ['Planes', planes.length, 'var(--accent2)'],
          ].map(([label, val, color]) => (
            <div key={label} className="stat-card blue">
              <div className="stat-val" style={{ color, fontSize:'1.4rem' }}>{val}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="tabs">
          {['perfil','clinico','plan','historial'].map(t => (
            <div key={t} className={`tab${activeTab === t ? ' active' : ''}`} onClick={() => setActiveTab(t)}>
              {t === 'perfil' ? '👤 Perfil' : t === 'clinico' ? '🩺 Clínico' : t === 'plan' ? '📋 Plan actual' : '📁 Historial'}
            </div>
          ))}
        </div>

        {activeTab === 'perfil' && (
          <div className="grid-2">
            <div className="card">
              <h3 style={{ fontSize:'0.9rem', fontWeight:700, marginBottom:16 }}>Datos personales</h3>
              {[
                ['Nombre', paciente?.nombre],
                ['Cédula', paciente?.identificacion || '—'],
                ['Correo', paciente?.email || '—'],
                ['Edad', `${paciente?.edad} años`],
                ['Sexo', paciente?.sexo_biologico],
                ['Peso', `${paciente?.peso_kg} kg`],
                ['Estatura', `${paciente?.estatura_cm} cm`],
                ['Actividad', paciente?.nivel_actividad],
                ['Objetivo', paciente?.objetivo_principal?.replace(/_/g,' ')],
                ['Comidas/día', paciente?.comidas_por_dia],
              ].map(([k, v]) => (
                <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'7px 0', borderBottom:'1px solid var(--border)', fontSize:'0.875rem' }}>
                  <span style={{ color:'var(--text2)' }}>{k}</span>
                  <span style={{ fontWeight:500 }}>{v || '—'}</span>
                </div>
              ))}
            </div>
            <div className="card">
              <h3 style={{ fontSize:'0.9rem', fontWeight:700, marginBottom:16 }}>Preferencias alimentarias</h3>
              {[
                ['Tipo alimentación', paciente?.tipo_alimentacion],
                ['Presupuesto', paciente?.presupuesto],
                ['Favoritos', paciente?.alimentos_favoritos],
                ['Notas', paciente?.notas_adicionales],
              ].map(([k, v]) => (
                <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'7px 0', borderBottom:'1px solid var(--border)', fontSize:'0.875rem' }}>
                  <span style={{ color:'var(--text2)' }}>{k}</span>
                  <span style={{ fontWeight:500, textAlign:'right', maxWidth:'60%' }}>{v || '—'}</span>
                </div>
              ))}
              {paciente?.restricciones?.length > 0 && (
                <div style={{ marginTop:12 }}>
                  <div style={{ color:'var(--text2)', fontSize:'0.8rem', marginBottom:8 }}>Restricciones</div>
                  <div className="pill-group">
                    {paciente.restricciones.map(r => <div key={r} className="pill selected" style={{ cursor:'default' }}>{r}</div>)}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'clinico' && (
          <div className="card">
            <h3 style={{ fontSize:'0.9rem', fontWeight:700, marginBottom:16 }}>Datos clínicos</h3>
            <div className="grid-2" style={{ marginBottom:20 }}>
              {[
                ['Glucosa en ayunas', paciente?.glucosa_ayunas ? `${paciente.glucosa_ayunas} mg/dL` : '—'],
                ['HbA1c', paciente?.hba1c ? `${paciente.hba1c}%` : '—'],
                ['IMC', imc || '—'],
                ['Medicamentos', paciente?.medicamentos || 'Ninguno'],
              ].map(([k, v]) => (
                <div key={k} style={{ background:'var(--surface2)', borderRadius:8, padding:'14px 16px' }}>
                  <div style={{ color:'var(--text2)', fontSize:'0.75rem', marginBottom:4 }}>{k}</div>
                  <div style={{ fontWeight:600, fontFamily:'JetBrains Mono' }}>{v}</div>
                </div>
              ))}
            </div>
            {paciente?.condiciones?.length > 0 && (
              <>
                <div style={{ color:'var(--text2)', fontSize:'0.8rem', marginBottom:10 }}>Condiciones asociadas</div>
                <div className="pill-group">
                  {paciente.condiciones.map(c => <div key={c} className="pill selected" style={{ cursor:'default' }}>{c}</div>)}
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'plan' && (
          <div>
            {generando ? (
              <div className="loading-center" style={{ minHeight:300 }}>
                <div className="spinner" style={{ width:48, height:48 }}/>
                <h3>Generando plan nutricional...</h3>
                <p style={{ color:'var(--text3)' }}>Analizando perfil clínico. Puede tomar unos segundos.</p>
              </div>
            ) : planActual ? (
              <div>
                <div className="macro-row" style={{ marginBottom:20 }}>
                  {[
                    ['Calorías', planActual.calorias_estimadas, 'kcal/día', 'var(--accent)'],
                    ['Carbohidratos', planActual.carbohidratos_g, 'g/día', 'var(--accent2)'],
                    ['Proteínas', planActual.proteinas_g, 'g/día', 'var(--accent3)'],
                    ['Grasas', planActual.grasas_g, 'g/día', 'var(--danger)'],
                  ].map(([label, val, unit, color]) => (
                    <div className="macro-item" key={label}>
                      <div className="macro-val" style={{ color }}>{val || '—'}</div>
                      <div className="macro-label">{label} · {unit}</div>
                    </div>
                  ))}
                </div>
                <div className="card">
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
                    <div>
                      <span style={{ fontWeight:700 }}>Plan nutricional — v{planActual.version}</span>
                      {planActual.doctor_nombre && (
                        <span style={{ color:'var(--text2)', fontSize:'0.8rem', marginLeft:12 }}>
                          Dr/a. {planActual.doctor_nombre}
                          {planActual.doctor_email && ` · ${planActual.doctor_email}`}
                        </span>
                      )}
                    </div>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => descargarPDF(planActual.plan_id || planActual.id)}
                      disabled={descargando}
                      style={{ display:'flex', alignItems:'center', gap:6 }}
                    >
                      {descargando ? '⏳ Generando PDF...' : '📥 Descargar PDF'}
                    </button>
                  </div>
                  <div className="plan-output">{planActual.contenido_plan || planActual.contenido}</div>
                  {/* Nota del doctor al pie */}
                  {(planActual.doctor_nombre || planActual.doctor_email) && (
                    <div style={{ marginTop:16, padding:'12px 16px', background:'var(--surface2)', borderRadius:8, borderLeft:'3px solid var(--accent)', fontSize:'0.8rem', color:'var(--text2)' }}>
                      <strong style={{ color:'var(--text)' }}>Plan generado y supervisado por:</strong>{' '}
                      {planActual.doctor_nombre || planActual.doctor_username}
                      {planActual.doctor_email && <> · ✉ {planActual.doctor_email}</>}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="card">
                <div className="empty-state">
                  <div className="icon">🤖</div>
                  <h3>Sin plan generado</h3>
                  <p style={{ marginBottom:20 }}>Presiona "Generar plan" para crear el plan con el motor clínico.</p>
                  <button className="btn btn-primary" onClick={generarPlan}>✦ Generar plan ahora</button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'historial' && (
          <div className="card">
            <h3 style={{ fontSize:'0.9rem', fontWeight:700, marginBottom:16 }}>Planes anteriores</h3>
            {planes.length === 0 ? (
              <div className="empty-state"><div className="icon">📁</div><h3>Sin historial</h3></div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Versión</th><th>Calorías</th><th>Carb.</th><th>Prot.</th><th>Grasas</th><th>Fecha</th><th></th></tr></thead>
                  <tbody>
                    {planes.map(p => (
                      <tr key={p.id}>
                        <td><span className="badge badge-blue">v{p.version}</span></td>
                        <td style={{ fontFamily:'JetBrains Mono' }}>{p.calorias_estimadas} kcal</td>
                        <td style={{ fontFamily:'JetBrains Mono' }}>{p.carbohidratos_g}g</td>
                        <td style={{ fontFamily:'JetBrains Mono' }}>{p.proteinas_g}g</td>
                        <td style={{ fontFamily:'JetBrains Mono' }}>{p.grasas_g}g</td>
                        <td style={{ color:'var(--text2)', fontSize:'0.8rem' }}>{new Date(p.created_at).toLocaleDateString('es-CO')}</td>
                        <td style={{ display:'flex', gap:6 }}>
                          <button className="btn btn-sm btn-secondary" onClick={() => verPlan(p.id)}>Ver</button>
                          <button className="btn btn-sm btn-primary" onClick={() => descargarPDF(p.id)} disabled={descargando}>📥 PDF</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
