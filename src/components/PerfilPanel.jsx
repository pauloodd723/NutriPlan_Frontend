import { useState, useRef, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

const TERMINOS_FIRMA = `Al registrar su firma digital en NutriPlan, usted declara:

1. Que es profesional de la salud habilitado para supervisar planes nutricionales.
2. Que autoriza el uso de su firma en los documentos PDF generados por el sistema.
3. Que asume responsabilidad profesional por los planes que avale con esta firma.
4. Que la firma registrada tiene validez dentro del sistema NutriPlan para los efectos de identificación del profesional supervisor.

Esta firma NO tiene valor de firma electrónica certificada según la Ley 527 de 1999. Para efectos legales, consulte con un profesional jurídico.`

export default function PerfilPanel({ onClose }) {
  const { user } = useAuth()
  const canvasRef = useRef(null)
  const [dibujando, setDibujando] = useState(false)
  const [perfil, setPerfil] = useState({ nombre_display: '', email: '', identificacion: '' })
  const [tieneFirma, setTieneFirma] = useState(false)
  const [firmaGuardada, setFirmaGuardada] = useState(null)
  const [terminosFirma, setTerminosFirma] = useState(false)
  const [showTerminosFirma, setShowTerminosFirma] = useState(false)
  const [tab, setTab] = useState('perfil')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [canvasVacio, setCanvasVacio] = useState(true)

  useEffect(() => {
    fetchPerfil()
  }, [])

  useEffect(() => {
    if (tab === 'firma') initCanvas()
  }, [tab])

  const fetchPerfil = async () => {
    try {
      const res = await api.get('/auth/perfil')
      setPerfil({
        nombre_display: res.data.nombre_display || '',
        email: res.data.email || '',
        identificacion: res.data.identificacion || '',
      })
      setTieneFirma(res.data.tiene_firma || false)
    } catch {}
  }

  const guardarPerfil = async () => {
    setLoading(true); setMsg(''); setError('')
    try {
      await api.put('/auth/perfil', perfil)
      setMsg('✅ Perfil actualizado')
      // Actualizar localStorage
      const saved = JSON.parse(localStorage.getItem('nutriplan_user') || '{}')
      localStorage.setItem('nutriplan_user', JSON.stringify({ ...saved, nombre_display: perfil.nombre_display, email: perfil.email }))
    } catch (e) {
      setError('Error guardando perfil')
    } finally { setLoading(false) }
  }

  // ── Canvas para firma ──────────────────────────────────
  const initCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.strokeStyle = '#1e293b'
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    setCanvasVacio(true)
  }

  const getPos = (e, canvas) => {
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    if (e.touches) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      }
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    }
  }

  const startDraw = (e) => {
    e.preventDefault()
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const pos = getPos(e, canvas)
    ctx.beginPath()
    ctx.moveTo(pos.x, pos.y)
    setDibujando(true)
    setCanvasVacio(false)
  }

  const draw = (e) => {
    e.preventDefault()
    if (!dibujando) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const pos = getPos(e, canvas)
    ctx.lineTo(pos.x, pos.y)
    ctx.stroke()
  }

  const endDraw = (e) => {
    e.preventDefault()
    setDibujando(false)
  }

  const limpiarCanvas = () => initCanvas()

  const guardarFirma = async () => {
    if (!terminosFirma) { setShowTerminosFirma(true); return }
    if (canvasVacio) { setError('Dibuja tu firma antes de guardar'); return }
    const canvas = canvasRef.current
    const dataUrl = canvas.toDataURL('image/png')
    setLoading(true); setMsg(''); setError('')
    try {
      await api.put('/auth/firma', { firma_imagen: dataUrl, terminos_aceptados: true })
      setTieneFirma(true)
      setFirmaGuardada(dataUrl)
      setMsg('✅ Firma guardada correctamente')
    } catch (e) {
      setError(e.response?.data?.detail || 'Error guardando firma')
    } finally { setLoading(false) }
  }

  const verFirma = async () => {
    try {
      const res = await api.get('/auth/firma')
      setFirmaGuardada(res.data.firma_imagen)
    } catch {}
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()} style={{ maxWidth: 560 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
          <div className="modal-title" style={{ margin:0 }}>
            <div style={{
              width:36, height:36, borderRadius:'50%', background:'var(--accent)',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontWeight:800, fontSize:'0.9rem', color:'#000', marginRight:10
            }}>
              {(user?.username?.[0] || '?').toUpperCase()}
            </div>
            {user?.username}
            <span className="badge badge-blue" style={{ marginLeft:8 }}>{user?.rol}</span>
          </div>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text2)', fontSize:20 }}>✕</button>
        </div>

        {/* Tabs */}
        <div className="tabs" style={{ marginBottom:20 }}>
          {['perfil', 'firma'].map(t => (
            <div key={t} className={`tab${tab === t ? ' active' : ''}`} onClick={() => { setTab(t); setMsg(''); setError('') }}>
              {t === 'perfil' ? '👤 Perfil' : '✍️ Firma digital'}
            </div>
          ))}
        </div>

        {msg && <div className="alert alert-success">{msg}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        {/* Tab: Perfil */}
        {tab === 'perfil' && (
          <div>
            <p style={{ color:'var(--text2)', fontSize:'0.85rem', marginBottom:16 }}>
              Este nombre aparecerá en los PDFs generados y en tu perfil.
            </p>
            <div className="form-group">
              <label className="form-label">Nombre para mostrar (aparece en PDF)</label>
              <input className="form-input" placeholder="Dr. Juan Pérez García"
                value={perfil.nombre_display}
                onChange={e => setPerfil({...perfil, nombre_display: e.target.value})} />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Correo electrónico</label>
                <input className="form-input" type="email" placeholder="doctor@hospital.com"
                  value={perfil.email}
                  onChange={e => setPerfil({...perfil, email: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Cédula / Identificación</label>
                <input className="form-input" placeholder="12345678"
                  value={perfil.identificacion}
                  onChange={e => setPerfil({...perfil, identificacion: e.target.value})} />
              </div>
            </div>
            <div style={{ display:'flex', justifyContent:'flex-end', gap:8, marginTop:8 }}>
              <button className="btn btn-secondary" onClick={onClose}>Cancelar</button>
              <button className="btn btn-primary" onClick={guardarPerfil} disabled={loading}>
                {loading ? 'Guardando...' : '💾 Guardar perfil'}
              </button>
            </div>
          </div>
        )}

        {/* Tab: Firma */}
        {tab === 'firma' && (
          <div>
            {tieneFirma && (
              <div className="alert alert-success" style={{ marginBottom:12 }}>
                ✅ Ya tienes una firma registrada.
                <button className="btn btn-sm btn-secondary" style={{ marginLeft:10 }} onClick={verFirma}>
                  Ver firma actual
                </button>
              </div>
            )}

            {firmaGuardada && (
              <div style={{ marginBottom:16, textAlign:'center' }}>
                <p style={{ color:'var(--text2)', fontSize:'0.8rem', marginBottom:8 }}>Firma registrada:</p>
                <img src={firmaGuardada} alt="Firma"
                  style={{ maxWidth:'100%', maxHeight:100, border:'1px solid var(--border)', borderRadius:8, background:'#fff' }} />
              </div>
            )}

            <p style={{ color:'var(--text2)', fontSize:'0.85rem', marginBottom:12 }}>
              Dibuja tu firma con el mouse o dedo. Esta firma aparecerá en todos los PDFs que generes.
            </p>

            {/* Canvas de firma */}
            <div style={{ border:'2px solid var(--border)', borderRadius:8, background:'#fff', marginBottom:12, overflow:'hidden', cursor:'crosshair' }}>
              <canvas
                ref={canvasRef}
                width={480} height={160}
                style={{ width:'100%', height:160, display:'block', touchAction:'none' }}
                onMouseDown={startDraw}
                onMouseMove={draw}
                onMouseUp={endDraw}
                onMouseLeave={endDraw}
                onTouchStart={startDraw}
                onTouchMove={draw}
                onTouchEnd={endDraw}
              />
            </div>

            <div style={{ display:'flex', gap:8, marginBottom:16 }}>
              <button className="btn btn-secondary btn-sm" onClick={limpiarCanvas}>🗑️ Limpiar</button>
            </div>

            {/* Términos para firma */}
            {!terminosFirma ? (
              <div style={{
                background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:8,
                padding:12, marginBottom:12
              }}>
                <p style={{ fontSize:'0.8rem', color:'var(--text2)', marginBottom:10 }}>
                  Para guardar tu firma debes aceptar los siguientes términos:
                </p>
                <div style={{ maxHeight:120, overflowY:'auto', fontSize:'0.78rem', color:'var(--text2)', lineHeight:1.5, marginBottom:10, whiteSpace:'pre-line' }}>
                  {TERMINOS_FIRMA}
                </div>
                <label style={{ display:'flex', alignItems:'flex-start', gap:8, cursor:'pointer' }}>
                  <input type="checkbox" onChange={e => setTerminosFirma(e.target.checked)}
                    style={{ marginTop:2, accentColor:'var(--accent)' }} />
                  <span style={{ fontSize:'0.8rem', color:'var(--text)' }}>
                    Acepto los términos para el uso de mi firma digital en NutriPlan.
                  </span>
                </label>
              </div>
            ) : (
              <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:12 }}>
                <span style={{ color:'var(--accent)', fontSize:'0.85rem' }}>✅ Términos aceptados</span>
              </div>
            )}

            <div style={{ display:'flex', justifyContent:'flex-end', gap:8 }}>
              <button className="btn btn-secondary" onClick={onClose}>Cancelar</button>
              <button className="btn btn-primary" onClick={guardarFirma} disabled={loading || !terminosFirma}>
                {loading ? 'Guardando...' : '✍️ Guardar firma'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
