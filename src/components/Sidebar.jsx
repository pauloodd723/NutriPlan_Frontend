import { NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import PerfilPanel from './PerfilPanel'

const navByRole = {
  admin:     [{ to:'/admin',     icon:'⬡', label:'Dashboard' }, { to:'/historial', icon:'📋', label:'Historial' }],
  directivo: [{ to:'/directivo', icon:'⬡', label:'Dashboard' }, { to:'/doctor', icon:'🩺', label:'Pacientes' }, { to:'/historial', icon:'📋', label:'Historial' }],
  doctor:    [{ to:'/doctor',    icon:'⬡', label:'Dashboard' }, { to:'/paciente/nuevo', icon:'➕', label:'Nuevo Paciente' }, { to:'/historial', icon:'📋', label:'Historial' }],
}

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [showPerfil, setShowPerfil] = useState(false)

  const items   = navByRole[user?.rol] || []
  const initial = (user?.nombre_display || user?.username || '?')[0].toUpperCase()
  const displayName = user?.nombre_display || user?.username || '—'

  return (
    <>
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span className="icon">🌿</span>
          <div className="name">Nutri<span>Plan</span></div>
        </div>

        <nav className="sidebar-nav">
          {items.map(item => (
            <NavLink key={item.to} to={item.to} end
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <span className="nav-icon">{item.icon}</span>{item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          {/* Botón de perfil — desplegable */}
          <button className="sidebar-user" style={{ width:'100%', cursor:'pointer', background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:8, padding:'8px 12px', display:'flex', alignItems:'center', gap:10, marginBottom:8, textAlign:'left' }}
            onClick={() => setShowPerfil(true)}>
            <div className="avatar">{initial}</div>
            <div className="info" style={{ flex:1, minWidth:0 }}>
              <div className="uname" style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:130 }}>{displayName}</div>
              <div className="urole">{user?.rol}</div>
            </div>
            <span style={{ color:'var(--text3)', fontSize:12 }}>✎</span>
          </button>
          <button className="nav-item" onClick={() => { logout(); navigate('/login') }}>
            <span className="nav-icon">↩</span> Cerrar sesión
          </button>
        </div>
      </aside>

      {showPerfil && <PerfilPanel onClose={() => setShowPerfil(false)} />}
    </>
  )
}
