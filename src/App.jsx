import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, BookOpen, CalendarDays, CheckSquare, BarChart3, GraduationCap, User } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Materias from './pages/Materias';
import Horarios from './pages/Horarios';
import Tarefas from './pages/Tarefas';
import Notas from './pages/Notas';
import './App.css';

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/materias', label: 'Matérias', icon: BookOpen },
  { path: '/horarios', label: 'Horários', icon: CalendarDays },
  { path: '/tarefas', label: 'Tarefas', icon: CheckSquare },
  { path: '/notas', label: 'Notas', icon: BarChart3 },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="logo">
        <div className="logo-icon">
          <GraduationCap size={20} color="white" />
        </div>
        <div className="logo-text">Estuda<span>Ai</span></div>
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>Organize seus estudos</span>
      </div>
      <nav>
        {NAV_ITEMS.map(item => (
          <NavLink key={item.path} to={item.path}
            className={({ isActive }) => isActive ? 'active' : ''}>
            <span className="nav-icon"><item.icon size={20} /></span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="profile-bar">
        <div className="profile-avatar">
          <User size={16} />
        </div>
        <div className="profile-info">
          <div className="profile-name">Estudante</div>
          <div className="profile-role">Ensino Médio</div>
        </div>
      </div>
    </aside>
  );
}

function MobileDock() {
  return (
    <div className="mobile-dock">
      <div className="dock-items">
        {NAV_ITEMS.map(item => (
          <NavLink key={item.path} to={item.path} className={({ isActive }) =>
            `dock-item${isActive ? ' active' : ''}`}>
            <item.icon size={22} className="dock-icon" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Sidebar />
      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/materias" element={<Materias />} />
          <Route path="/horarios" element={<Horarios />} />
          <Route path="/tarefas" element={<Tarefas />} />
          <Route path="/notas" element={<Notas />} />
        </Routes>
      </main>
      <MobileDock />
    </BrowserRouter>
  );
}
