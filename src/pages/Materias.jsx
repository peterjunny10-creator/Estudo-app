import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, BookOpen } from 'lucide-react';
import { fetchJSON, postJSON, putJSON, deleteJSON } from '../api';

const COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981',
  '#3b82f6', '#14b8a6', '#84cc16', '#f97316', '#78716c', '#64748b'
];

export default function Materias() {
  const [materias, setMaterias] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ nome: '', cor: '#6366f1', professor: '', nota: 1 });

  useEffect(() => { load(); }, []);

  async function load() {
    const data = await fetchJSON('/api/materias');
    setMaterias(data);
  }

  function openEdit(m) {
    setForm({ nome: m.nome, cor: m.cor, professor: m.professor, nota: m.nota });
    setEditId(m.id);
    setShowForm(true);
  }

  async function submit(e) {
    e.preventDefault();
    if (editId) {
      await putJSON(`/api/materias/${editId}`, form);
    } else {
      await postJSON('/api/materias', form);
    }
    resetAndLoad();
  }

  async function remove(id) {
    if (confirm('Excluir esta matéria? Horários e notas serão removidos.')) {
      await deleteJSON(`/api/materias/${id}`);
      load();
    }
  }

  function resetAndLoad() {
    setForm({ nome: '', cor: '#6366f1', professor: '', nota: 1 });
    setEditId(null);
    setShowForm(false);
    load();
  }

  return (
    <>
      <div className="page-header">
        <div className="section-header">
          <div>
            <h1>Matérias</h1>
            <p>Gerencie todas as suas disciplinas do semestre.</p>
          </div>
          <button className="btn btn-primary btn-lg" onClick={() => setShowForm(true)}>
            <Plus size={16} /> Nova Matéria
          </button>
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => resetAndLoad()}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editId ? 'Editar' : 'Nova'} Matéria</h2>
            <form onSubmit={submit}>
              <div className="form-group">
                <label>Nome da Matéria</label>
                <input placeholder="Ex: Matemática, Português, Ciências..." value={form.nome} required
                  onChange={e => setForm({ ...form, nome: e.target.value })} autoFocus />
              </div>
              <div className="form-group">
                <label>Professor(a)</label>
                <input placeholder="Nome do professor(a)" value={form.professor}
                  onChange={e => setForm({ ...form, professor: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Semestre</label>
                <select value={form.nota} onChange={e => setForm({ ...form, nota: +e.target.value })}>
                  <option value={1}>1º Semestre</option>
                  <option value={2}>2º Semestre</option>
                </select>
              </div>
              <div className="form-group">
                <label>Cor da Matéria</label>
                <div className="color-options">
                  {COLORS.map(c => (
                    <div key={c} className={`color-option ${form.cor === c ? 'selected' : ''}`}
                      style={{ background: c }} onClick={() => setForm({ ...form, cor: c })} />
                  ))}
                </div>
              </div>
              <div className="modal-actions">
                <button className="btn btn-ghost" type="button" onClick={resetAndLoad}>Cancelar</button>
                <button className="btn btn-primary" type="submit">{editId ? 'Salvar' : 'Criar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {materias.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <BookOpen size={48} color="var(--text-light)" style={{ marginBottom: 12, display: 'block', margin: '0 auto 12px' }} />
            <h3>Nenhuma matéria cadastrada</h3>
            <p>Clique em "Nova Matéria" para começar a organizar seus estudos.</p>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Cor</th>
                  <th>Nome</th>
                  <th>Professor(a)</th>
                  <th>Semestre</th>
                  <th style={{ width: 100 }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {materias.map(m => (
                  <tr key={m.id}>
                    <td>
                      <div style={{ width: 16, height: 16, borderRadius: 4, background: m.cor }} />
                    </td>
                    <td style={{ fontWeight: 600 }}>{m.nome}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{m.professor || '—'}</td>
                    <td><span className="badge badge-media">{m.nota === 1 ? '1º' : '2º'} Sem</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(m)}>
                          <Pencil size={12} /> Editar
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => remove(m.id)}>
                          <Trash2 size={12} />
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
    </>
  );
}
