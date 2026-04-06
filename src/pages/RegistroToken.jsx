import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../services/api'

export default function RegistroToken() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [token, setToken] = useState('')
  const [form, setForm] = useState({ username: '', password: '', confirmar: '' })
  const [terminos, setTerminos] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const validarToken = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await api.post('/auth/validar-token', { token })
      setStep(2)
    } catch (err) {
      setError(err.response?.data?.detail || 'Token inválido')
    } finally { setLoading(false) }
  }

  const crearCuenta = async (e) => {
    e.preventDefault()
    setError('')
    if (!terminos) { setError('Debe aceptar los términos y condiciones para continuar'); return }
    if (form.password !== form.confirmar) { setError('Las contraseñas no coinciden'); return }
    if (form.password.length < 6) { setError('Mínimo 6 caracteres'); return }
    setLoading(true)
    try {
      await api.post('/auth/registro-con-token', {
        token, username: form.username,
        password: form.password, terminos_aceptados: true
      })
      setSuccess(true)
    } catch (err) {
      setError(err.response?.data?.detail || 'Error al crear cuenta')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)', padding:24 }}>
      <div style={{ width:'100%', maxWidth:480 }}>
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{ fontSize:'2.5rem', marginBottom:12 }}>🌿</div>
          <h1 style={{ fontSize:'1.5rem', fontWeight:800 }}>Nutri<span style={{ color:'var(--accent)' }}>Plan</span></h1>
        </div>

        <div className="card">
          <div className="steps" style={{ marginBottom:24 }}>
            {['Token','Términos','Cuenta'].map((label, i) => {
              const n = i + 1
              const status = n < step ? 'done' : n === step ? 'active' : ''
              return (
                <div key={n} style={{ display:'flex', alignItems:'center' }}>
                  <div className={`step-item ${status}`}>
                    <div className="step-num">{n < step ? '✓' : n}</div>
                    <span className="step-label">{label}</span>
                  </div>
                  {i < 2 && <div className="step-line"/>}
                </div>
              )
            })}
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          {success ? (
            <div style={{ textAlign:'center', padding:'20px 0' }}>
              <div style={{ fontSize:'3rem', marginBottom:16 }}>✅</div>
              <h3 style={{ marginBottom:8 }}>¡Cuenta creada!</h3>
              <p style={{ color:'var(--text2)', fontSize:'0.875rem', marginBottom:20 }}>Ya puedes ingresar como directivo.</p>
              <button className="btn btn-primary" onClick={() => navigate('/login')}>Ir al login →</button>
            </div>
          ) : step === 1 ? (
            <form onSubmit={validarToken}>
              <p style={{ color:'var(--text2)', fontSize:'0.875rem', marginBottom:20 }}>
                Ingresa el token proporcionado por el administrador del sistema.
              </p>
              <div className="form-group">
                <label className="form-label">Token de acceso</label>
                <input className="form-input" style={{ fontFamily:'JetBrains Mono, monospace' }}
                  value={token} onChange={e => setToken(e.target.value)} required autoFocus />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width:'100%', justifyContent:'center', padding:12 }} disabled={loading}>
                {loading ? 'Validando...' : 'Validar token →'}
              </button>
            </form>
          ) : step === 2 ? (
            <div>
              <p style={{ color:'var(--text2)', fontSize:'0.875rem', marginBottom:16 }}>
                ✅ Token válido. Antes de continuar, lee y acepta los términos.
              </p>
              <div style={{
                background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:8,
                padding:16, maxHeight:280, overflowY:'auto', fontSize:'0.8rem',
                color:'var(--text2)', lineHeight:1.6, marginBottom:16
              }}>
                <p><strong style={{ color:'var(--text)' }}>TÉRMINOS Y CONDICIONES DE TRATAMIENTO DE DATOS PERSONALES</strong></p>
                <p style={{ marginTop:8 }}>En cumplimiento de la <strong>Ley 1581 de 2012</strong> y el Decreto 1377 de 2013 (Colombia), al registrarse en NutriPlan usted autoriza el tratamiento de sus datos personales con las siguientes finalidades:</p>
                <p style={{ marginTop:8 }}><strong>1. Datos recopilados:</strong> Nombre de usuario, contraseña cifrada, datos de acceso y actividad dentro del sistema.</p>
                <p style={{ marginTop:8 }}><strong>2. Finalidad:</strong> Gestionar el acceso al sistema NutriPlan, registrar planes nutricionales de pacientes y generar reportes clínicos.</p>
                <p style={{ marginTop:8 }}><strong>3. Confidencialidad:</strong> La información de los pacientes registrados es confidencial y solo accesible por el personal autorizado de la institución.</p>
                <p style={{ marginTop:8 }}><strong>4. Derechos:</strong> Puede ejercer sus derechos de acceso, rectificación, cancelación y oposición (ARCO) contactando al administrador del sistema.</p>
                <p style={{ marginTop:8 }}><strong>5. Seguridad:</strong> Los datos se almacenan con cifrado y medidas de seguridad técnicas y administrativas.</p>
                <p style={{ marginTop:8 }}><strong>6. Responsabilidad:</strong> El usuario es responsable de mantener la confidencialidad de sus credenciales y del uso adecuado de la información de los pacientes.</p>
                <p style={{ marginTop:8 }}>Al aceptar, declara haber leído y comprendido estos términos en su totalidad.</p>
              </div>
              <label style={{ display:'flex', alignItems:'flex-start', gap:10, cursor:'pointer', marginBottom:20 }}>
                <input type="checkbox" checked={terminos} onChange={e => setTerminos(e.target.checked)}
                  style={{ marginTop:3, width:16, height:16, accentColor:'var(--accent)' }} />
                <span style={{ fontSize:'0.875rem', color:'var(--text)' }}>
                  He leído y acepto los <strong>Términos y Condiciones</strong> de tratamiento de datos personales.
                </span>
              </label>
              <div style={{ display:'flex', gap:8 }}>
                <button className="btn btn-secondary" onClick={() => setStep(1)}>← Atrás</button>
                <button className="btn btn-primary" style={{ flex:1, justifyContent:'center' }}
                  onClick={() => { if (!terminos) { setError('Debe aceptar los términos'); return } setError(''); setStep(3) }}
                  disabled={!terminos}>
                  Aceptar y continuar →
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={crearCuenta}>
              <p style={{ color:'var(--text2)', fontSize:'0.875rem', marginBottom:20 }}>
                ✅ Términos aceptados. Crea tus credenciales.
              </p>
              <div className="form-group">
                <label className="form-label">Nombre de usuario</label>
                <input className="form-input" value={form.username}
                  onChange={e => setForm({...form, username: e.target.value})} required autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">Contraseña</label>
                <input className="form-input" type="password" value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Confirmar contraseña</label>
                <input className="form-input" type="password" value={form.confirmar}
                  onChange={e => setForm({...form, confirmar: e.target.value})} required />
              </div>
              <div style={{ display:'flex', gap:8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setStep(2)}>← Atrás</button>
                <button type="submit" className="btn btn-primary" style={{ flex:1, justifyContent:'center' }} disabled={loading}>
                  {loading ? 'Creando...' : 'Crear cuenta →'}
                </button>
              </div>
            </form>
          )}

          <div style={{ marginTop:20, textAlign:'center' }}>
            <Link to="/login" style={{ color:'var(--text3)', fontSize:'0.8rem', textDecoration:'none' }}>← Volver al login</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
