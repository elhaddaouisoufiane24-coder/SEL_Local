import { requireAdmin } from '@/lib/admin';
import { CONSULENZA_STATO_LABEL, PERCORRENZA_LABEL, formatDate } from '@/lib/format';

const FILTRI = [
  { key: 'da_fare', label: 'Da fare' },
  { key: 'nuove', label: 'Nuove' },
  { key: 'tutte', label: 'Tutte' },
  { key: 'completate', label: 'Completate' },
];

const STATO_BADGE = {
  in_attesa_pagamento: 'b-amber', pagato: 'b-green', completato: 'b-gray', annullato: 'b-gray', rimborsato: 'b-gray',
};

export default async function ConsulenzeHome({ searchParams }) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const filtro = FILTRI.some((f) => f.key === sp?.f) ? sp.f : 'da_fare';

  let query = supabase
    .from('consulenze')
    .select('id, created_at, nome, cognome, telefono, comune_residenza, percorrenza, stato')
    .order('created_at', { ascending: false })
    .limit(200);
  if (filtro === 'da_fare') query = query.in('stato', ['in_attesa_pagamento', 'pagato']);
  if (filtro === 'nuove') query = query.eq('stato', 'in_attesa_pagamento');
  if (filtro === 'completate') query = query.eq('stato', 'completato');

  const [{ data, error }, { count: nuove }] = await Promise.all([
    query,
    supabase.from('consulenze').select('id', { count: 'exact', head: true }).eq('stato', 'in_attesa_pagamento'),
  ]);
  // Prima le nuove richieste; dentro ogni gruppo resta l'ordine dalla più recente.
  const consulenze = data && [...data].sort(
    (a, b) => (b.stato === 'in_attesa_pagamento') - (a.stato === 'in_attesa_pagamento'),
  );

  return (
    <>
      <p><a className="muted" href="/admin">← Richieste di ispezione</a></p>
      <div className={`counter ${nuove ? '' : 'zero'}`}>
        <span className="n">{nuove ?? 0}</span>
        <span>{nuove === 1 ? 'nuova richiesta' : 'nuove richieste'}</span>
      </div>

      <nav className="filters" aria-label="Filtri">
        {FILTRI.map((f) => (
          <a key={f.key} href={`/admin/consulenze?f=${f.key}`} className={`chip ${filtro === f.key ? 'on' : ''}`}>{f.label}</a>
        ))}
      </nav>

      {error && <div className="flash err">Errore nel caricamento: {error.message}</div>}
      {!error && consulenze?.length === 0 && <div className="card muted">Nessuna consulenza trovata.</div>}

      {consulenze?.map((c) => (
        <div className="lead-item" key={c.id}>
          <a className="lead-main" href={`/admin/consulenze/${c.id}`}>
            <div className="lead-name">{c.nome} {c.cognome}</div>
            <div className="lead-meta">{c.comune_residenza} · {PERCORRENZA_LABEL[c.percorrenza]}/anno</div>
            <div className="lead-meta small">{formatDate(c.created_at)}</div>
            <div className="lead-badges">
              <span className={`badge ${STATO_BADGE[c.stato]}`}>{CONSULENZA_STATO_LABEL[c.stato]}</span>
            </div>
          </a>
        </div>
      ))}
    </>
  );
}
