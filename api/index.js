require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function handler(req, res) {
  const { method, url } = req;
  const path = url.split('?')[0];

  // CORS preflight
  if (method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    return res.status(200).json({});
  }

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');

  // ============ MATERIAS ============
  if (path === '/api/materias' && method === 'GET') {
    const { data, error } = await supabase.from('materias').select('*').order('id');
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json(data);
  }

  if (path === '/api/materias' && method === 'POST') {
    const { nome, cor, professor, nota } = req.body;
    const { data, error } = await supabase
      .from('materias')
      .insert({ nome, cor: cor || '#aa3bff', professor: professor || '', nota: nota || 1 })
      .select().single();
    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(data);
  }

  if (path.match(/^\/api\/materias\/\d+$/) && method === 'PUT') {
    const id = +path.split('/').pop();
    const { nome, cor, professor, nota } = req.body;
    const { data, error } = await supabase
      .from('materias').update({ nome, cor, professor, nota })
      .eq('id', id).select().single();
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json(data);
  }

  if (path.match(/^\/api\/materias\/\d+$/) && method === 'DELETE') {
    const id = +path.split('/').pop();
    const { error } = await supabase.from('materias').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ success: true });
  }

  // ============ HORARIOS ============
  if (path === '/api/horarios' && method === 'GET') {
    const { data, error } = await supabase
      .from('horarios').select('*, materias!left(nome, cor)')
      .order('dia_semana').order('hora_inicio');
    if (error) return res.status(500).json({ error: error.message });
    const horarios = data.map(h => ({
      id: h.id, materia_id: h.materia_id, dia_semana: h.dia_semana,
      hora_inicio: h.hora_inicio, hora_fim: h.hora_fim,
      materia_nome: h.m?.nome || null, materia_cor: h.m?.cor || '#888888'
    }));
    return res.status(200).json(horarios);
  }

  if (path === '/api/horarios' && method === 'POST') {
    const { materia_id, dia_semana, hora_inicio, hora_fim } = req.body;
    const { data, error } = await supabase
      .from('horarios').insert({ materia_id, dia_semana, hora_inicio, hora_fim })
      .select().single();
    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(data);
  }

  if (path.match(/^\/api\/horarios\/\d+$/) && method === 'DELETE') {
    const id = +path.split('/').pop();
    const { error } = await supabase.from('horarios').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ success: true });
  }

  // ============ TAREFAS ============
  if (path === '/api/tarefas' && method === 'GET') {
    const { data, error } = await supabase
      .from('tarefas').select('*, materias!left(nome, cor)')
      .order('data_entrega');
    if (error) return res.status(500).json({ error: error.message });
    const tarefas = data.map(t => ({
      id: t.id, titulo: t.titulo, descricao: t.descricao || '',
      materia_id: t.materia_id, data_entrega: t.data_entrega,
      concluida: t.concluida || false, prioridade: t.prioridade || 'media',
      materia_nome: t.m?.nome || null, materia_cor: t.m?.cor || '#888888'
    }));
    return res.status(200).json(tarefas);
  }

  if (path === '/api/tarefas' && method === 'POST') {
    const { titulo, descricao, materia_id, data_entrega, prioridade } = req.body;
    const { data, error } = await supabase
      .from('tarefas').insert({
        titulo, descricao: descricao || '', materia_id: materia_id || null,
        data_entrega, prioridade: prioridade || 'media'
      }).select().single();
    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(data);
  }

  if (path.match(/^\/api\/tarefas\/\d+$/) && method === 'PUT') {
    const id = +path.split('/').pop();
    const { titulo, descricao, materia_id, data_entrega, concluida, prioridade } = req.body;
    const { data, error } = await supabase
      .from('tarefas').update({
        titulo, descricao, materia_id, data_entrega,
        concluida: !!concluida, prioridade
      }).eq('id', id).select().single();
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json(data);
  }

  if (path.match(/^\/api\/tarefas\/\d+$/) && method === 'DELETE') {
    const id = +path.split('/').pop();
    const { error } = await supabase.from('tarefas').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ success: true });
  }

  // ============ NOTAS ============
  if (path === '/api/notas' && method === 'GET') {
    const { data, error } = await supabase
      .from('notas').select('*, materias!left(nome, cor)')
      .order('bimestre');
    if (error) return res.status(500).json({ error: error.message });
    const notas = data.map(n => ({
      id: n.id, materia_id: n.materia_id, bimestre: n.bimestre,
      valor: n.valor, descricao: n.descricao || '',
      materia_nome: n.m?.nome || null, materia_cor: n.m?.cor || '#888888'
    }));
    return res.status(200).json(notas);
  }

  if (path === '/api/notas' && method === 'POST') {
    const { materia_id, bimestre, valor, descricao } = req.body;
    const { data, error } = await supabase
      .from('notas').insert({ materia_id, bimestre, valor, descricao: descricao || '' })
      .select().single();
    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(data);
  }

  if (path.match(/^\/api\/notas\/\d+$/) && method === 'DELETE') {
    const id = +path.split('/').pop();
    const { error } = await supabase.from('notas').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ success: true });
  }

  // ============ DASHBOARD ============
  if (path === '/api/dashboard' && method === 'GET') {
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
      .from('tarefas').select('*, materias!left(nome, cor)')
      .eq('concluida', false).order('data_entrega').limit(5);
    const proximas = (proximasEntregas || []).map(t => ({
      id: t.id, titulo: t.titulo, descricao: t.descricao,
      materia_id: t.materia_id, data_entrega: t.data_entrega,
      concluida: t.concluida, prioridade: t.prioridade,
      materia_nome: t.m?.nome || null, materia_cor: t.m?.cor || '#888888'
    }));

    return res.status(200).json({
      totalMaterias: totalMaterias || 0,
      totalTarefas: totalTarefas || 0,
      tarefasPendentes: tarefasPendentes || 0,
      tarefasConcluidas: tarefasConcluidas || 0,
      mediaGeral,
      proximasEntregas: proximas
    });
  }

  // 404
  res.status(404).json({ error: 'Not found', path });
}

module.exports = handler;
module.exports.default = handler;
