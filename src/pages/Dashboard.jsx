import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen, Clock, CheckCircle, Star, TrendingUp, TrendingDown,
  Calendar, ArrowRight, FileText, BarChart3
} from 'lucide-react';
import { fetchJSON } from '../api';
import { Spotlight } from '../components/ui/spotlight';
import { SplineScene } from '../components/ui/splite';

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchJSON('/api/dashboard').then(setData).catch(console.error);
  }, []);

  const progress = data && data.totalTarefas > 0
    ? Math.round(data.tarefasConcluidas / data.totalTarefas * 100)
    : 0;

  return (
    <>
      {/* Hero Card com Spotlight + Spline 3D */}
      <div className="spline-hero-card" style={{ marginBottom: 28 }}>
        <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="white" />

        <div className="hero-content">
          <div className="tag">
            <Star size={12} />
            Painel do Estudante
          </div>
          <h1>
            Seu portal de <span>Estudos</span>
          </h1>
          <p>
            Explore seus estudos de uma forma mais dinamica. Gerencie matérias, horários e tarefas — tudo em um só lugar.
          </p>

          <div className="hero-stat">
            <div className="hero-stat-item">
              <span className="stat-num">{data ? data.totalMaterias : '—'}</span>
              <span className="stat-desc">Matérias</span>
            </div>
            <div className="hero-stat-item">
              <span className="stat-num">{data ? data.tarefasPendentes : '—'}</span>
              <span className="stat-desc">Pendentes</span>
            </div>
            <div className="hero-stat-item">
              <span className="stat-num">{data ? data.mediaGeral.toFixed(1) : '—'}</span>
              <span className="stat-desc">Média</span>
            </div>
          </div>

          <div className="hero-actions">
            <button className="btn-hero btn-hero-primary" onClick={() => navigate('/tarefas')}>
              <CheckCircle size={16} /> Ver Tarefas
            </button>
            <button className="btn-hero btn-hero-ghost" onClick={() => navigate('/materias')}>
              Explorar conteúdo <ArrowRight size={14} />
            </button>
          </div>
        </div>

        <div className="spline-scene">
          <SplineScene
            scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
            className="w-full h-full"
          />
        </div>

        {/* Stats cards no fundo do hero */}
        <div className="hero-bottom-stats">
          <div className="hero-b-stat">
            <div className="hero-b-stat-icon" style={{ background: '#e0e7ff', color: '#6366f1' }}>
              <BookOpen size={18} />
            </div>
            <div>
              <div className="hero-b-stat-value">{data ? data.totalMaterias : '—'}</div>
              <div className="hero-b-stat-label">Matérias</div>
            </div>
          </div>
          <div className="hero-b-stat">
            <div className="hero-b-stat-icon" style={{ background: '#fef3c7', color: '#f59e0b' }}>
              <Clock size={18} />
            </div>
            <div>
              <div className="hero-b-stat-value">{data ? data.tarefasPendentes : '—'}</div>
              <div className="hero-b-stat-label">Pendentes</div>
            </div>
          </div>
          <div className="hero-b-stat">
            <div className="hero-b-stat-icon" style={{ background: '#d1fae5', color: '#10b981' }}>
              <CheckCircle size={18} />
            </div>
            <div>
              <div className="hero-b-stat-value">{data ? data.tarefasConcluidas : '—'}</div>
              <div className="hero-b-stat-label">Concluídas</div>
            </div>
          </div>
          <div className="hero-b-stat">
            <div className="hero-b-stat-icon" style={{ background: '#ede9fe', color: '#8b5cf6' }}>
              <Star size={18} />
            </div>
            <div>
              <div className="hero-b-stat-value">{data ? data.mediaGeral.toFixed(1) : '—'}</div>
              <div className="hero-b-stat-label">Média Geral</div>
              {data && data.mediaGeral >= 6 ? (
                <span className="stat-trend trend-up" style={{ marginTop: 4 }}>
                  <TrendingUp size={10} /> Bom
                </span>
              ) : data && data.mediaGeral > 0 ? (
                <span className="stat-trend trend-down" style={{ marginTop: 4 }}>
                  <TrendingDown size={10} /> Atenção
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* 4 Feature Cards: Horários, Tarefas, Notas, Progresso */}
      {data && (
        <div className="grid grid-4">
          {/* Horários da semana */}
          <div className="card" style={{ padding: 0, overflow: 'hidden', cursor: 'pointer' }}>
            <div className="feature-card-dark">
              <Calendar size={20} color="#a78bfa" />
              <h4 style={{ fontSize: 14, fontWeight: 700, marginTop: 12 }}>Horários da semana</h4>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 4 }}>
                {data.proximasEntregas.length > 0 ? 'Confira seus horários' : 'Defina seus horários de estudo'}
              </p>
              <span className="feature-card-arrow" onClick={() => navigate('/horarios')}>
                <ArrowRight size={14} />
              </span>
            </div>
          </div>

          {/* Tarefas pendentes */}
          <div className="card" style={{ padding: 0, overflow: 'hidden', cursor: 'pointer' }}>
            <div className="feature-card-dark">
              <FileText size={20} color="#a78bfa" />
              <h4 style={{ fontSize: 14, fontWeight: 700, marginTop: 12 }}>Tarefas pendentes</h4>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 4 }}>
                {data.tarefasPendentes > 0 ? `${data.tarefasPendentes} tarefas aguardando` : 'Nenhuma tarefa pendente'}
              </p>
              <span className="feature-card-arrow" onClick={() => navigate('/tarefas')}>
                <ArrowRight size={14} />
              </span>
            </div>
          </div>

          {/* Notas */}
          <div className="card" style={{ padding: 0, overflow: 'hidden', cursor: 'pointer' }}>
            <div className="feature-card-dark">
              <BarChart3 size={20} color="#a78bfa" />
              <h4 style={{ fontSize: 14, fontWeight: 700, marginTop: 12 }}>Notas</h4>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 4 }}>
                {data.mediaGeral > 0 ? `Média atual: ${data.mediaGeral.toFixed(1)}` : 'Registre suas notas'}
              </p>
              <span className="feature-card-arrow" onClick={() => navigate('/notas')}>
                <ArrowRight size={14} />
              </span>
            </div>
          </div>

          {/* Progresso geral */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="feature-card-dark" style={{ paddingBottom: 16 }}>
              <TrendingUp size={20} color="#a78bfa" />
              <h4 style={{ fontSize: 14, fontWeight: 700, marginTop: 12 }}>Progresso geral</h4>
              <div style={{ marginTop: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)' }}>Conclusão</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0' }}>{progress}%</span>
                </div>
                <div className="progress-bar" style={{ height: 6, background: 'rgba(255,255,255,0.08)', borderRadius: 3 }}>
                  <div className="progress-fill" style={{
                    width: `${progress}%`,
                    background: progress >= 70 ? '#10b981' : progress >= 40 ? '#f59e0b' : '#ef4444',
                    borderRadius: 3,
                    transition: 'width 0.8s ease'
                  }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = d - today;
  if (diff < 0) return 'Atrasada';
  if (diff === 0) return 'Hoje';
  if (diff <= 86400000) return 'Amanhã';
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

function isUrgent(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d - today <= 86400000 * 2;
}
