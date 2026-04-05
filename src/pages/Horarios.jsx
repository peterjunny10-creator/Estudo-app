import { useState, useEffect } from 'react';
import { Plus, Clock, X } from 'lucide-react';
import { fetchJSON, postJSON, deleteJSON } from '../api';

const DIAS = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
const DIA_LABEL = { segunda: 'Segunda', terca: 'Terça', quarta: 'Quarta', quinta: 'Quinta', sexta: 'Sexta', sabado: 'Sábado' };

export default function Horarios() {
  const [horarios, setHorarios] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [form, setForm] = useState({ materia_id: '', dia_semana: 'segunda', hora_inicio: '08:00', hora_fim: '09:00' });

  useEffect(() => {
    Promise.all([
      fetchJSON('/api/horarios'),
      fetchJSON('/api/materias')
    ]).then(([h, m]) => { setHorarios(h); setMaterias(m); });
  }, []);

  async function submit(e) {
    e.preventDefault();
    if (!form.materia_id) return alert('Selecione uma matéria');
    await postJSON('/api/horarios', { ...form, materia_id: +form.materia_id });
    const data = await fetchJSON('/api/horarios');
    setHorarios(data);
  }

  async function remove(id) {
    await deleteJSON(`/api/horarios/${id}`);
    setHorarios(horarios.filter(h => h.id !== id));
  }

  return (
    <>
      <div className="page-header">
        <h1>Horários de Estudo</h1>
        <p>Organize sua semana de estudos. Total: {horarios.length} aulas cadastradas</p>
      </div>

      {/* Form */}
      <div className="card horarios-form-card" style={{ marginBottom: 32, padding: 28 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Plus size={16} color="var(--primary)" />
          Adicionar Aula
        </h3>
        <form onSubmit={submit} className="horarios-form" style={{ display: 'flex', gap: 20, alignItems: 'end', flexWrap: 'wrap' }}>
          <div className="form-group horarios-form-field" style={{ flex: 2, minWidth: 200, marginBottom: 0 }}>
            <label>Matéria</label>
            <select value={form.materia_id} onChange={e => setForm({ ...form, materia_id: e.target.value })} required>
              <option value="">Selecione uma matéria...</option>
              {materias.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}
            </select>
          </div>
          <div className="form-group horarios-form-field" style={{ flex: 1.2, minWidth: 150, marginBottom: 0 }}>
            <label>Dia da Semana</label>
            <select value={form.dia_semana} onChange={e => setForm({ ...form, dia_semana: e.target.value })}>
              {DIAS.map(d => <option key={d} value={d}>{DIA_LABEL[d]}</option>)}
            </select>
          </div>
          <div className="form-group horarios-form-field" style={{ flex: 0.8, minWidth: 120, marginBottom: 0 }}>
            <label>Início</label>
            <input type="time" value={form.hora_inicio} onChange={e => setForm({ ...form, hora_inicio: e.target.value })} />
          </div>
          <div className="form-group horarios-form-field" style={{ flex: 0.8, minWidth: 120, marginBottom: 0 }}>
            <label>Fim</label>
            <input type="time" value={form.hora_fim} onChange={e => setForm({ ...form, hora_fim: e.target.value })} />
          </div>
          <button className="btn btn-primary horarios-form-btn" type="submit" style={{ height: 42, flexShrink: 0 }}>
            <Plus size={14} /> Adicionar
          </button>
        </form>
      </div>

      {/* Grade semanal */}
      <div className="horarios-grid" style={{ gap: 20, paddingBottom: 8 }}>
        {DIAS.map(dia => {
          const itens = horarios.filter(h => h.dia_semana === dia);
          return (
            <div className="card horarios-dia-card" key={dia} style={{ minHeight: 220, padding: 0, display: 'flex', flexDirection: 'column' }}>
              {/* Cabeçalho do dia */}
              <div style={{
                padding: '18px 20px 14px',
                borderBottom: '1px solid var(--border)',
                textAlign: 'center',
                background: 'var(--bg)',
                borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0'
              }}>
                <Clock size={16} color="var(--text-light)" style={{ display: 'block', margin: '0 auto 6px' }} />
                <h3 style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)', margin: 0 }}>
                  {DIA_LABEL[dia]}
                </h3>
              </div>

              {/* Aulas do dia */}
              <div style={{ padding: 14, flex: 1 }}>
                {itens.length === 0 ? (
                  <div style={{
                    fontSize: 12,
                    color: 'var(--text-light)',
                    textAlign: 'center',
                    padding: '24px 8px',
                    lineHeight: 1.6
                  }}>
                    Nenhuma aula
                    <br />cadastrada
                  </div>
                ) : (
                  itens.map(h => (
                    <div key={h.id} style={{
                      background: `${h.materia_cor}10`,
                      border: `1px solid ${h.materia_cor}25`,
                      borderRadius: 10,
                      padding: '14px 32px 14px 14px',
                      marginBottom: 10,
                      position: 'relative'
                    }}>
                      <strong style={{
                        fontSize: 13,
                        color: h.materia_cor,
                        display: 'block',
                        marginBottom: 6,
                        fontWeight: 700
                      }}>
                        {h.materia_nome || '—'}
                      </strong>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 12,
                        color: 'var(--text-secondary)',
                        fontWeight: 500
                      }}>
                        <Clock size={12} />
                        {h.hora_inicio} — {h.hora_fim}
                      </div>
                      <button
                        onClick={() => remove(h.id)}
                        style={{
                          position: 'absolute',
                          top: 10,
                          right: 10,
                          background: 'rgba(239,68,68,0.08)',
                          border: 'none',
                          color: 'var(--text-light)',
                          cursor: 'pointer',
                          padding: 4,
                          display: 'flex',
                          borderRadius: 6,
                          transition: 'all 0.15s'
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.background = 'var(--danger)';
                          e.currentTarget.style.color = 'white';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.background = 'rgba(239,68,68,0.08)';
                          e.currentTarget.style.color = 'var(--text-light)';
                        }}
                      ><X size={12} /></button>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
