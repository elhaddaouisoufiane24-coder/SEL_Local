-- Form ispezione semplificato: cognome, anno, tipo di servizio ed email diventano facoltativi.
-- Non cancella colonne né dati (link_annuncio era già facoltativo).
-- Da eseguire nel SQL Editor di Supabase PRIMA di pubblicare il nuovo form.

alter table public.leads
  alter column cognome drop not null,
  alter column anno drop not null,
  alter column tipo_servizio drop not null,
  alter column email drop not null;
