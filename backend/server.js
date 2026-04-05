import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

const app = express();
app.use(cors());
app.use(express.json());

// ============ MATERIAS ============

app.get('/api/materias', async (req, res) => {
  const { data, error } = await supabase.from('materias').select('*').order('id');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.post('/api/materias', async (req, res) => {
  const { nome, cor, professor, nota } = req.body;
  const { data, error } = await supabase
    .from('materias')
    .insert({ nome, cor: cor || '#aa3bff', professor: professor || '', nota: nota || 1 })
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.put('/api/materias/:id', async (req, res) => {
  const { nome, cor, professor, nota } = req.body;
  const { data, error } = await supabase
    .from('materias')
    .update({ nome, cor, professor, nota })
    .eq('id', +req.params.id)
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.delete('/api/materias/:id', async (req, res) => {
  const { error } = await supabase.from('materias').delete().eq('id', +req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// ============ HORARIOS ============

app.get('/api/horarios', async (req, res) => {
  const { data, error } = await supabase
    .from('horarios')
    .select('*, materias!left(nome, cor)')
    .order('dia_semana')
    .order('hora_inicio');
  if (error) return res.status(500).json({ error: error.message });
  const horarios = data.map(h => ({
    id: h.id,
    materia_id: h.materia_id,
    dia_semana: h.dia_semana,
    hora_inicio: h.hora_inicio,
    hora_fim: h.hora_fim,
    materia_nome: h.m?.nome || null,
    materia_cor: h.m?.cor || '#888888'
  }));
  res.json(horarios);
});

app.post('/api/horarios', async (req, res) => {
  const { materia_id, dia_semana, hora_inicio, hora_fim } = req.body;
  const { data, error } = await supabase
    .from('horarios')
    .insert({ materia_id, dia_semana, hora_inicio, hora_fim })
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.delete('/api/horarios/:id', async (req, res) => {
  const { error } = await supabase.from('horarios').delete().eq('id', +req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// ============ TAREFAS ============

app.get('/api/tarefas', async (req, res) => {
  const { data, error } = await supabase
    .from('tarefas')
    .select('*, materias!left(nome, cor)')
    .order('data_entrega');
  if (error) return res.status(500).json({ error: error.message });
  const tarefas = data.map(t => ({
    id: t.id,
    titulo: t.titulo,
    descricao: t.descricao || '',
    materia_id: t.materia_id,
    data_entrega: t.data_entrega,
    concluida: t.concluida || false,
    prioridade: t.prioridade || 'media',
    materia_nome: t.m?.nome || null,
    materia_cor: t.m?.cor || '#888888'
  }));
  res.json(tarefas);
});

app.post('/api/tarefas', async (req, res) => {
  const { titulo, descricao, materia_id, data_entrega, prioridade } = req.body;
  const { data, error } = await supabase
    .from('tarefas')
    .insert({ titulo, descricao: descricao || '', materia_id: materia_id || null, data_entrega, prioridade: prioridade || 'media' })
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.put('/api/tarefas/:id', async (req, res) => {
  const { titulo, descricao, materia_id, data_entrega, concluida, prioridade } = req.body;
  const { data, error } = await supabase
    .from('tarefas')
    .update({ titulo, descricao, materia_id, data_entrega, concluida: !!concluida, prioridade })
    .eq('id', +req.params.id)
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.delete('/api/tarefas/:id', async (req, res) => {
  const { error } = await supabase.from('tarefas').delete().eq('id', +req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// ============ NOTAS ============

app.get('/api/notas', async (req, res) => {
  const { data, error } = await supabase
    .from('notas')
    .select('*, materias!left(nome, cor)')
    .order('bimestre');
  if (error) return res.status(500).json({ error: error.message });
  const notas = data.map(n => ({
    id: n.id,
    materia_id: n.materia_id,
    bimestre: n.bimestre,
    valor: n.valor,
    descricao: n.descricao || '',
    materia_nome: n.m?.nome || null,
    materia_cor: n.m?.cor || '#888888'
  }));
  res.json(notas);
});

app.post('/api/notas', async (req, res) => {
  const { materia_id, bimestre, valor, descricao } = req.body;
  const { data, error } = await supabase
    .from('notas')
    .insert({ materia_id, bimestre, valor, descricao: descricao || '' })
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.delete('/api/notas/:id', async (req, res) => {
  const { error } = await supabase.from('notas').delete().eq('id', +req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// ============ DASHBOARD ============

app.get('/api/dashboard', async (req, res) => {
  const [{ count: totalMaterias }, { count: totalTarefas },
         { count: tarefasPendentes }, { count: tarefasConcluidas }] = await Promise.all([
    supabase.from('materias').select('*', { count: 'exact', head: true }),
    supabase.from('tarefas').select('*', { count: 'exact', head: true }),
    supabase.from('tarefas').select('*', { count: 'exact', head: true }).eq('concluida', false),
    supabase.from('tarefas').select('*', { count: 'exact', head: true }).eq('concluida', true),
  ]);

  const { data: notas } = await supabase.from('notas').select('valor');
  const mediaGeral = notas && notas.length > 0
    ? +(notas.reduce((s, n) => s + n.valor, 0) / notas.length).toFixed(1)
    : 0;

  const { data: proximasEntregas } = await supabase
    .from('tarefas')
    .select('*, materias!left(nome, cor)')
    .eq('concluida', false)
    .order('data_entrega')
    .limit(5);
  const proximas = (proximasEntregas || []).map(t => ({
    id: t.id, titulo: t.titulo, descricao: t.descricao,
    materia_id: t.materia_id, data_entrega: t.data_entrega,
    concluida: t.concluida, prioridade: t.prioridade,
    materia_nome: t.m?.nome || null, materia_cor: t.m?.cor || '#888888'
  }));

  res.json({
    totalMaterias: totalMaterias || 0,
    totalTarefas: totalTarefas || 0,
    tarefasPendentes: tarefasPendentes || 0,
    tarefasConcluidas: tarefasConcluidas || 0,
    mediaGeral,
    proximasEntregas: proximas
  });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
