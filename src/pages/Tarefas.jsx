import { useState, useEffect } from 'react';
import { Plus, Trash2, Check, Clock, AlertTriangle } from 'lucide-react';
import { fetchJSON, postJSON, putJSON, deleteJSON } from '../api';

export default function Tarefas() {
  const [tarefas, setTarefas] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('todas');
  const [form, setForm] = useState({ titulo: '', descricao: '', materia_id: '', data_entrega: '', prioridade: 'media' });

  useEffect(() => {
    Promise.all([
      fetchJSON('/api/tarefas'),
      fetchJSON('/api/materias')
    ]).then(([h, m]) => { setTarefas(h); setMaterias(m); });
  }, []);

  async function submit(e) {
    e.preventDefault();
    await postJSON('/api/tarefas', { ...form, materia_id: form.materia_id ? +form.materia_id : null });
    const data = await fetchJSON('/api/tarefas');
    setTarefas(data);
    setForm({ titulo: '', descricao: '', materia_id: '', data_entrega: '', prioridade: 'media' });
    setShowForm(false);
  }

  async function toggle(id, atual) {
    const t = tarefas.find(x => x.id === id);
    await putJSON(`/api/tarefas/${id}`, { ...t, concluida: !atual });
    const data = await fetchJSON('/api/tarefas');
    setTarefas(data);
  }

  async function remove(id) {
    await deleteJSON(`/api/tarefas/${id}`);
    setTarefas(tarefas.filter(t => t.id !== id));
  }

  const filtered = tarefas.filter(t => {
    if (filter === 'pendentes') return !t.concluida;
    if (filter === 'concluidas') return t.concluida;
    return true;
  });

  function getMateria(id) {
    return materias.find(m => m.id === id);
  }

  const countPendentes = tarefas.filter(t => !t.concluida).length;
  const countConcluidas = tarefas.length - countPendentes;

  return (
    <>
      <div className="page-header">
        <div className="section-header">
          <div>
            <h1>Tarefas</h1>
            <p>{countPendentes} pendentes, {countConcluidas} concluídas</p>
          </div>
          <button className="btn btn-primary btn-lg" onClick={() => setShowForm(!showForm)}>
            <Plus size={16} /> Nova Tarefa
          </button>
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Nova Tarefa</h2>
            <form onSubmit={submit}>
              <div className="form-group">
                <label>Título</label>
                <input placeholder="Ex: Exercícios capítulo 5" value={form.titulo} required
                  onChange={e => setForm({ ...form, titulo: e.target.value })} autoFocus />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group">
                  <label>Matéria</label>
                  <select value={form.materia_id} onChange={e => setForm({ ...form, materia_id: e.target.value })}>
                    <option value="">(Nenhuma)</option>
                    {materias.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Data de Entrega</label>
                  <input type="date" value={form.data_entrega} required
                    onChange={e => setForm({ ...form, data_entrega: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group">
                  <label>Prioridade</label>
                  <select value={form.prioridade} onChange={e => setForm({ ...form, prioridade: e.target.value })}>
                    <option value="alta">Alta</option>
                    <option value="media">Média</option>
                    <option value="baixa">Baixa</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Descrição</label>
                  <input placeholder="Detalhes da tarefa..." value={form.descricao}
                    onChange={e => setForm({ ...form, descricao: e.target.value })} />
                </div>
              </div>
              <div className="modal-actions">
                <button className="btn btn-ghost" type="button" onClick={() => setShowForm(false)}>Cancelar</button>
                <button className="btn btn-primary" type="submit">Criar Tarefa</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="tarefas-filtros" style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {[['todas', `Todas (${tarefas.length})`], ['pendentes', `Pendentes (${countPendentes})`], ['concluidas', `Concluídas (${countConcluidas})`]].map(([key, label]) => (
          <button key={key} className="btn btn-outline" onClick={() => setFilter(key)}
            style={filter === key ? { background: 'var(--primary-light)', borderColor: 'var(--primary)', color: 'var(--primary)' } : {}}>
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <Clock size={48} color="var(--text-light)" style={{ display: 'block', margin: '0 auto 12px' }} />
            <h3>{filter === 'concluidas' ? 'Nenhuma tarefa concluída' : 'Nenhuma tarefa por aqui!'}</h3>
            <p>{filter === 'todas' ? 'Clique em "Nova Tarefa" para criar sua primeira tarefa.' : ''}</p>
          </div>
        </div>
      ) : (
        filtered.map(t => {
          const mat = getMateria(t.materia_id);
          const due = getDueBadge(t.data_entrega);
          return (
            <div className={`card task-item ${t.concluida ? 'task-done' : ''}`} key={t.id}
              style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 10, borderRadius: 12 }}>
              <span className="prio-bar" style={{
                background: t.prioridade === 'alta' ? 'var(--danger)' :
                  t.prioridade === 'media' ? 'var(--warning)' : 'var(--success)'
              }} />
              <button
                onClick={() => toggle(t.id, t.concluida)}
                style={{
                  width: 22, height: 22, borderRadius: 6, border: '2px solid var(--primary)',
                  background: t.concluida ? 'var(--primary)' : 'white', cursor: 'pointer',
                  color: 'white', fontSize: 12, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
              >{t.concluida && <Check size={12} />}</button>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <strong className="task-title" style={{ fontSize: 14 }}>{t.titulo}</strong>
                  {mat && <span className="materia-tag" style={{ background: mat.cor, fontSize: 10, padding: '2px 8px' }}>{mat.nome}</span>}
                </div>
                {t.descricao && <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{t.descricao}</p>}
                <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                  <span className={`badge badge-${t.prioridade}`}>
                    {t.prioridade === 'alta' && <AlertTriangle size={10} />}
                    {t.prioridade === 'baixa' && <Check size={10} />}
                    {t.prioridade === 'media' && <Clock size={10} />}
                    {t.prioridade}
                  </span>
                  <span className={`badge ${t.concluida ? 'badge-concluida' : 'badge-pendente'}`}>
                    {t.concluida ? 'Concluída' : 'Pendente'}
                  </span>
                  <span className={`badge ${due.class}`}>{due.label}</span>
                </div>
              </div>
              <button className="btn btn-danger btn-sm" onClick={() => remove(t.id)} title="Excluir">
                <Trash2 size={12} />
              </button>
            </div>
          );
        })
      )}
    </>
  );
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

function getDueBadge(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = d - today;
  if (diff < 0) return { label: 'Atrasada', class: 'badge-atrasada' };
  if (diff === 0) return { label: 'Hoje', class: 'badge-hoje' };
  if (diff === 86400000) return { label: 'Amanhã', class: 'badge-urgente' };
  return { label: formatDate(dateStr), class: 'badge-em-breve' };
}
