import { useState, useEffect } from 'react';
import { Plus, Trash2, BarChart3, FileText, AlertCircle, CheckCircle2 } from 'lucide-react';
import { fetchJSON, postJSON, deleteJSON } from '../api';

const BIMESTRE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e'];

function BimestreBadge({ bimestre, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: 42,
        height: 42,
        borderRadius: 10,
        border: '2px solid transparent',
        background: BIMESTRE_COLORS[bimestre - 1] + '18',
        color: BIMESTRE_COLORS[bimestre - 1],
        fontWeight: 700,
        fontSize: 14,
        cursor: 'pointer',
        transition: 'all 0.15s',
        fontFamily: 'inherit'
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = BIMESTRE_COLORS[bimestre - 1];
        e.currentTarget.style.color = 'white';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = BIMESTRE_COLORS[bimestre - 1] + '18';
        e.currentTarget.style.color = BIMESTRE_COLORS[bimestre - 1];
      }}
    >
      {bimestre}º
    </button>
  );
}

export default function Notas() {
  const [notas, setNotas] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [form, setForm] = useState({ materia_id: '', bimestre: 1, valor: '', descricao: '' });

  useEffect(() => {
    Promise.all([
      fetchJSON('/api/notas'),
      fetchJSON('/api/materias')
    ]).then(([n, m]) => { setNotas(n); setMaterias(m); });
  }, []);

  async function submit(e) {
    e.preventDefault();
    if (!form.materia_id || !form.valor) return;
    const val = parseFloat(form.valor);
    if (isNaN(val)) return;
    await postJSON('/api/notas', {
      materia_id: +form.materia_id,
      bimestre: +form.bimestre,
      valor: val,
      descricao: form.descricao
    });
    const data = await fetchJSON('/api/notas');
    setNotas(data);
    setForm({ materia_id: '', bimestre: 1, valor: '', descricao: '' });
  }

  async function remove(id) {
    await deleteJSON(`/api/notas/${id}`);
    setNotas(notas.filter(n => n.id !== id));
  }

  const grupos = {};
  notas.forEach(n => {
    if (!grupos[n.materia_id]) grupos[n.materia_id] = [];
    grupos[n.materia_id].push(n);
  });

  const mediaGeral = notas.length > 0
    ? (notas.reduce((s, n) => s + n.valor, 0) / notas.length).toFixed(1)
    : '—';

  return (
    <>
      <div className="page-header">
        <h1>Notas</h1>
        <p>Acompanhe seu desempenho acadêmico por bimestre.</p>
      </div>

      {/* Stats rápidos */}
      <div className="notas-stats" style={{ display: 'flex', gap: 16, marginBottom: 28 }}>
        <div className="notas-stat-card" style={{
          padding: 20, borderRadius: 12,
          background: 'var(--card)', border: '1px solid var(--border)'
        }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Média Geral</div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4, color: mediaGeral >= 6 ? 'var(--success)' : mediaGeral === '—' ? 'var(--text)' : 'var(--danger)' }}>
            {mediaGeral}
          </div>
        </div>
        <div className="notas-stat-card" style={{
          padding: 20, borderRadius: 12,
          background: 'var(--card)', border: '1px solid var(--border)'
        }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Notas Registradas</div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>{notas.length}</div>
        </div>
        <div className="notas-stat-card" style={{
          padding: 20, borderRadius: 12,
          background: 'var(--card)', border: '1px solid var(--border)'
        }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Matérias com Notas</div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>{Object.keys(grupos).length}</div>
        </div>
        <div className="notas-stat-card" style={{
          padding: 20, borderRadius: 12,
          background: 'var(--card)', border: '1px solid var(--border)'
        }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Aprovado em</div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4, color: 'var(--primary)' }}>
            {materias.filter(m => {
              const nm = grupos[m.id];
              if (!nm) return false;
              return nm.reduce((s, n) => s + n.valor, 0) / nm.length >= 6;
            }).length} / {materias.length}
          </div>
        </div>
      </div>

      {/* Form registrar nota */}
      <div className="card notas-form-card" style={{ marginBottom: 32, padding: 28 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileText size={16} color="var(--primary)" />
          Registrar Nota
        </h3>
        <form onSubmit={submit}>
          <div className="notas-form-grid" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1.5fr', gap: 20 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Matéria</label>
              <select value={form.materia_id} onChange={e => setForm({ ...form, materia_id: e.target.value })} required>
                <option value="">Selecione...</option>
                {materias.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Bimestre</label>
              <select value={form.bimestre} onChange={e => setForm({ ...form, bimestre: +e.target.value })}>
                {[1, 2, 3, 4].map(b =><option key={b} value={b}>{b}º Bimestre</option>)}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Nota (0-10)</label>
              <input type="number" min="0" max="10" step="0.1" value={form.valor} required
                onChange={e => setForm({ ...form, valor: e.target.value })} placeholder="0.0" />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Descrição</label>
              <input placeholder="Ex: Prova 1, Trabalho..." value={form.descricao}
                onChange={e => setForm({ ...form, descricao: e.target.value })} />
            </div>
          </div>
          <button className="btn btn-primary notas-form-btn" type="submit" style={{ marginTop: 20 }}>
            <Plus size={14} /> Salvar Nota
          </button>
        </form>
      </div>

      {/* Bar chart geral */}
      {notas.length > 0 && (
        <div className="card" style={{ marginBottom: 32, padding: 28 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 28, display: 'flex', alignItems: 'center', gap: 8 }}>
            <BarChart3 size={18} color="var(--primary)" />
            Desempenho por Matéria
          </h3>
          <div className="barchart" style={{ height: 200 }}>
            {materias.filter(m => (grupos[m.id] || []).length > 0).map(m => {
              const notasM = grupos[m.id];
              const media = notasM.reduce((s, n) => s + n.valor, 0) / notasM.length;
              return (
                <div className="barchart-col" key={m.id}>
                  <span style={{ fontSize: 14, fontWeight: 800, color: media >= 6 ? 'var(--success)' : 'var(--danger)' }}>
                    {media.toFixed(1)}
                  </span>
                  <div className="bar"
                    style={{
                      height: `${(media / 10) * 100}%`,
                      background: `linear-gradient(180deg, ${m.cor}, ${m.cor}aa)`
                    }} />
                  <span className="bar-label" style={{ maxWidth: 90, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12 }}>
                    {m.nome}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Visão por matéria */}
      <div className="notas-materia-list" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {materias.map(m => {
          const notasMateria = grupos[m.id] || [];
          if (notasMateria.length === 0) return null;
          const media = (notasMateria.reduce((s, n) => s + n.valor, 0) / notasMateria.length);

          return (
            <div className="card notas-materia-card" key={m.id} style={{ padding: 0, overflow: 'hidden' }}>
              {/* Header da matéria */}
              <div className="notas-materia-header" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '20px 24px',
                background: `${m.cor}08`,
                borderBottom: '1px solid var(--border)'
              }}>
                <div className="notas-materia-info" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 10, background: m.cor,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'white', fontSize: 16, fontWeight: 800
                  }}>{m.nome.charAt(0)}</div>
                  <div>
                    <h4 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>{m.nome}</h4>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {notasMateria.length} nota{notasMateria.length > 1 ? 's' : ''} registrada{notasMateria.length > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
                <div className="notas-materia-media" style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '6px 16px', borderRadius: 20, fontSize: 14, fontWeight: 700,
                  background: media >= 6 ? '#d1fae5' : '#fee2e2',
                  color: media >= 6 ? '#059669' : '#dc2626'
                }}>
                  {media >= 6 ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                  Média: {media.toFixed(1)}
                </div>
              </div>

              {/* Tabela de notas */}
              <div className="table-wrap">
                <table className="notas-tabela" style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th style={{ padding: '14px 24px', width: 100 }}>Bimestre</th>
                      <th style={{ padding: '14px 24px' }}>Descrição</th>
                      <th style={{ padding: '14px 24px', width: 80, textAlign: 'center' }}>Nota</th>
                      <th style={{ padding: '14px 24px', width: 160 }}>Progresso</th>
                      <th style={{ padding: '14px 24px', width: 60 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {notasMateria.sort((a, b) => a.bimestre - b.bimestre).map(n => (
                      <tr key={n.id}>
                        <td style={{ padding: '14px 24px' }}>
                          <span className="badge" style={{
                            background: BIMESTRE_COLORS[n.bimestre - 1],
                            color: 'white', padding: '4px 12px'
                          }}>{n.bimestre}º</span>
                        </td>
                        <td style={{ padding: '14px 24px' }}>{n.descricao || '—'}</td>
                        <td style={{ padding: '14px 24px', textAlign: 'center' }}>
                          <span style={{
                            fontWeight: 800, fontSize: 18,
                            color: n.valor >= 6 ? 'var(--success)' : 'var(--danger)'
                          }}>{n.valor}</span>
                        </td>
                        <td style={{ padding: '14px 24px' }}>
                          <div className="progress-bar" style={{ height: 8, borderRadius: 4 }}>
                            <div className="progress-fill" style={{
                              width: `${n.valor * 10}%`,
                              background: n.valor >= 6 ? 'var(--success)' : 'var(--danger)',
                              borderRadius: 4,
                              transition: 'width 0.5s ease'
                            }} />
                          </div>
                        </td>
                        <td style={{ padding: '14px 24px', textAlign: 'center' }}>
                          <button className="btn btn-danger btn-sm" onClick={() => remove(n.id)}
                            style={{ display: 'inline-flex' }}>
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      {notas.length === 0 && (
        <div className="card">
          <div className="empty-state">
            <BarChart3 size={48} color="var(--text-light)" style={{ display: 'block', margin: '0 auto 12px' }} />
            <h3>Nenhuma nota registrada</h3>
            <p>Cadastre matérias primeiro, depois registre suas notas acima.</p>
          </div>
        </div>
      )}
    </>
  );
}
