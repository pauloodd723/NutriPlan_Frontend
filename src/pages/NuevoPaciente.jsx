import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import api from '../services/api'

const CONDICIONES = ['Hipertensión','Colesterol alto','Triglicéridos altos','Hígado graso','Obesidad','SOP','Hipotiroidismo','Gota / ácido úrico','Enfermedad renal']
const RESTRICCIONES = ['Sin gluten','Sin lactosa','Sin nueces','Sin mariscos','Sin huevo','Sin soya']
const TIPOS_ALIMENTACION = ['Omnívora','Vegetariana','Vegana','Mediterránea','Bajo en carbohidratos']

const initForm = {
  identificacion: '', email: '',
  nombre: '', edad: '', sexo_biologico: '', peso_kg: '', estatura_cm: '',
  nivel_actividad: '', objetivo_principal: '', comidas_por_dia: '5',
  glucosa_ayunas: '', hba1c: '', medicamentos: '',
  condiciones: [], tipo_alimentacion: '', restricciones: [],
  presupuesto: 'moderado', notas_adicionales: '', alimentos_favoritos: ''
}

export default function NuevoPaciente() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(initForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const toggleArr = (key, val) => {
    setForm(prev => ({
      ...prev,
      [key]: prev[key].includes(val) ? prev[key].filter(x => x !== val) : [...prev[key], val]
    }))
  }

  const imc = form.peso_kg && form.estatura_cm
    ? (parseFloat(form.peso_kg) / Math.pow(parseFloat(form.estatura_cm) / 100, 2)).toFixed(1)
    : null

  const validateStep = () => {
    if (step === 1) {
      if (!form.nombre || !form.edad || !form.sexo_biologico || !form.peso_kg || !form.estatura_cm || !form.nivel_actividad || !form.objetivo_principal)
        return 'Completa todos los campos del perfil'
    }
    return ''
  }

  const next = () => {
    const e = validateStep()
    if (e) { setError(e); return }
    setError('')
    setStep(s => s + 1)
  }

  const submit = async () => {
    setLoading(true)
    setError('')
    try {
      const payload = {
        ...form,
        edad: parseInt(form.edad),
        peso_kg: parseFloat(form.peso_kg),
        estatura_cm: parseFloat(form.estatura_cm),
        comidas_por_dia: parseInt(form.comidas_por_dia),
        glucosa_ayunas: form.glucosa_ayunas ? parseFloat(form.glucosa_ayunas) : null,
        hba1c: form.hba1c ? parseFloat(form.hba1c) : null,
      }
      const res = await api.post('/pacientes', payload)
      navigate(`/paciente/${res.data.paciente_id}`)
    } catch (err) {
      setError(err.response?.data?.detail || 'Error guardando paciente')
      setStep(3)
    } finally {
      setLoading(false)
    }
  }

  const stepLabels = ['Perfil', 'Clínico', 'Preferencias']

  return (
    <div className="layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <div className="page-title">Nuevo paciente</div>
            <div className="page-subtitle">Registro completo para generación de plan nutricional</div>
          </div>
        </div>

        {/* Steps */}
        <div className="steps">
          {stepLabels.map((label, i) => {
            const n = i + 1
            const status = n < step ? 'done' : n === step ? 'active' : ''
            return (
              <>
                <div className={`step-item ${status}`} key={n}>
                  <div className="step-num">{n < step ? '✓' : n}</div>
                  <span className="step-label">{label}</span>
                </div>
                {i < 2 && <div className="step-line" />}
              </>
            )
          })}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Step 1: Perfil */}
        {step === 1 && (
          <div>
            <div className="card" style={{ marginBottom: 20 }}>
              <div style={{ fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                👤 Datos personales
              </div>

              {/* Identificación y correo */}
              <div className="grid-2" style={{ marginBottom: 16 }}>
                <div className="form-group">
                  <label className="form-label">Cédula / Identificación</label>
                  <input className="form-input" value={form.identificacion} onChange={e => set('identificacion', e.target.value)} placeholder="12345678" autoFocus />
                  <div className="form-hint">Usada para filtrar en el historial</div>
                </div>
                <div className="form-group">
                  <label className="form-label">Correo electrónico</label>
                  <input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="paciente@email.com" />
                </div>
              </div>

              <div className="grid-2" style={{ marginBottom: 16 }}>
                <div className="form-group">
                  <label className="form-label">Nombre completo *</label>
                  <input className="form-input" value={form.nombre} onChange={e => set('nombre', e.target.value)} placeholder="María García López" />
                </div>
                <div className="form-group">
                  <label className="form-label">Edad *</label>
                  <input className="form-input" type="number" min="1" max="120" value={form.edad} onChange={e => set('edad', e.target.value)} placeholder="45" />
                </div>
              </div>
              <div className="grid-3" style={{ marginBottom: 16 }}>
                <div className="form-group">
                  <label className="form-label">Sexo biológico *</label>
                  <select className="form-select" value={form.sexo_biologico} onChange={e => set('sexo_biologico', e.target.value)}>
                    <option value="">Seleccionar</option>
                    <option>Femenino</option>
                    <option>Masculino</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Peso (kg) *</label>
                  <input className="form-input" type="number" step="0.1" value={form.peso_kg} onChange={e => set('peso_kg', e.target.value)} placeholder="72.5" />
                </div>
                <div className="form-group">
                  <label className="form-label">Estatura (cm) *</label>
                  <input className="form-input" type="number" value={form.estatura_cm} onChange={e => set('estatura_cm', e.target.value)} placeholder="165" />
                </div>
              </div>

              {imc && (
                <div style={{
                  background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8,
                  padding: '12px 16px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12
                }}>
                  <span style={{ fontFamily: 'JetBrains Mono', fontSize: '1.2rem', fontWeight: 700, color: parseFloat(imc) < 25 ? 'var(--accent)' : parseFloat(imc) < 30 ? 'var(--accent3)' : 'var(--danger)' }}>
                    IMC: {imc}
                  </span>
                  <span style={{ color: 'var(--text2)', fontSize: '0.875rem' }}>
                    {parseFloat(imc) < 18.5 ? 'Bajo peso' : parseFloat(imc) < 25 ? 'Peso normal' : parseFloat(imc) < 30 ? 'Sobrepeso' : 'Obesidad'}
                  </span>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Nivel de actividad física *</label>
                <select className="form-select" value={form.nivel_actividad} onChange={e => set('nivel_actividad', e.target.value)}>
                  <option value="">Seleccionar</option>
                  <option value="sedentario">Sedentario (poco o ningún ejercicio)</option>
                  <option value="ligero">Ligero (ejercicio 1-3 días/sem)</option>
                  <option value="moderado">Moderado (ejercicio 3-5 días/sem)</option>
                  <option value="activo">Activo (ejercicio 6-7 días/sem)</option>
                  <option value="muy_activo">Muy activo (ejercicio intenso diario)</option>
                </select>
              </div>
            </div>

            <div className="card">
              <div style={{ fontWeight: 700, marginBottom: 20 }}>🎯 Objetivos</div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Objetivo principal *</label>
                  <select className="form-select" value={form.objetivo_principal} onChange={e => set('objetivo_principal', e.target.value)}>
                    <option value="">Seleccionar</option>
                    <option value="reducir_glucosa">Reducir glucosa en sangre</option>
                    <option value="perder_peso">Perder peso</option>
                    <option value="mantener_peso">Mantener peso saludable</option>
                    <option value="prevenir_diabetes">Prevenir diabetes tipo 2</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Comidas por día</label>
                  <select className="form-select" value={form.comidas_por_dia} onChange={e => set('comidas_por_dia', e.target.value)}>
                    <option value="3">3 comidas principales</option>
                    <option value="4">3 comidas + 1 merienda</option>
                    <option value="5">3 comidas + 2 meriendas</option>
                    <option value="6">6 comidas pequeñas</option>
                  </select>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-primary" onClick={next}>Continuar →</button>
            </div>
          </div>
        )}

        {/* Step 2: Clínico */}
        {step === 2 && (
          <div>
            <div className="card" style={{ marginBottom: 20 }}>
              <div style={{ fontWeight: 700, marginBottom: 20 }}>🩺 Datos clínicos</div>
              <div className="grid-2" style={{ marginBottom: 20 }}>
                <div className="form-group">
                  <label className="form-label">Glucosa en ayunas (mg/dL)</label>
                  <input className="form-input" type="number" step="0.1" value={form.glucosa_ayunas} onChange={e => set('glucosa_ayunas', e.target.value)} placeholder="105" />
                  <div className="form-hint">Prediabetes: 100–125 mg/dL</div>
                </div>
                <div className="form-group">
                  <label className="form-label">Hemoglobina glicosilada HbA1c (%)</label>
                  <input className="form-input" type="number" step="0.1" value={form.hba1c} onChange={e => set('hba1c', e.target.value)} placeholder="5.9" />
                  <div className="form-hint">Prediabetes: 5.7–6.4%</div>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 20, marginBottom: 16 }}>
                <label className="form-label" style={{ marginBottom: 12 }}>Condiciones médicas asociadas</label>
                <div className="pill-group">
                  {CONDICIONES.map(c => (
                    <div
                      key={c}
                      className={`pill${form.condiciones.includes(c) ? ' selected' : ''}`}
                      onClick={() => toggleArr('condiciones', c)}
                    >
                      {c}
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Medicamentos actuales (opcional)</label>
                <textarea className="form-textarea" value={form.medicamentos} onChange={e => set('medicamentos', e.target.value)} placeholder="Metformina 500mg, etc." />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => { setError(''); setStep(1) }}>← Atrás</button>
              <button className="btn btn-primary" onClick={next}>Continuar →</button>
            </div>
          </div>
        )}

        {/* Step 3: Preferencias */}
        {step === 3 && (
          <div>
            <div className="card">
              <div style={{ fontWeight: 700, marginBottom: 20 }}>🥗 Preferencias y restricciones</div>

              <div style={{ marginBottom: 20 }}>
                <label className="form-label" style={{ marginBottom: 12 }}>Tipo de alimentación</label>
                <div className="pill-group">
                  {TIPOS_ALIMENTACION.map(t => (
                    <div
                      key={t}
                      className={`pill${form.tipo_alimentacion === t ? ' selected' : ''}`}
                      onClick={() => set('tipo_alimentacion', form.tipo_alimentacion === t ? '' : t)}
                    >
                      {t}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <label className="form-label" style={{ marginBottom: 12 }}>Alergias / restricciones</label>
                <div className="pill-group">
                  {RESTRICCIONES.map(r => (
                    <div
                      key={r}
                      className={`pill${form.restricciones.includes(r) ? ' selected' : ''}`}
                      onClick={() => toggleArr('restricciones', r)}
                    >
                      {r}
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Presupuesto semanal</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[['economico', '💰 Económico'], ['moderado', '💳 Moderado'], ['sin_restriccion', '🌟 Sin restricción']].map(([val, label]) => (
                    <button
                      key={val}
                      className={`btn ${form.presupuesto === val ? 'btn-primary' : 'btn-secondary'}`}
                      style={{ flex: 1, justifyContent: 'center', fontSize: '0.8rem' }}
                      onClick={() => set('presupuesto', val)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Alimentos favoritos</label>
                <input className="form-input" value={form.alimentos_favoritos} onChange={e => set('alimentos_favoritos', e.target.value)} placeholder="Arroz, pollo, frutas tropicales..." />
              </div>

              <div className="form-group">
                <label className="form-label">Notas adicionales</label>
                <textarea className="form-textarea" value={form.notas_adicionales} onChange={e => set('notas_adicionales', e.target.value)} placeholder="Trabaja turnos nocturnos, come fuera de casa a medio día..." />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 20 }}>
              <button className="btn btn-secondary" onClick={() => { setError(''); setStep(2) }}>← Atrás</button>
              <button className="btn btn-primary" onClick={submit} disabled={loading}>
                {loading ? '⏳ Guardando...' : '✦ Guardar paciente'}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
