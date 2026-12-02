/* ============ COACH ============
   Il "personal trainer": quanto caricare oggi, dischi da montare, muscoli pronti, serie per muscolo,
   proposta della nuova scheda quando il programma finisce. */
import { S, cfg, attrezzatura, sorted, lastFor, records } from './dati.js';
import { num, todayISO, isoFrom, daysBetween, fmt, addDays } from './util.js';
import { libreria, attrezzoDi, libDi, alternative } from './libreria.js';

export const rangeDi = rip => {
  const n = (String(rip ?? '').match(/\d+/g) || []).map(Number);
  if (!n.length) return null;
  return { lo: n[0], hi: n[1] ?? n[0] };
};

/* Passo di aumento del carico in base all'attrezzo */
export function passoKg(e) {
  const a = attrezzatura(), att = attrezzoDi(e);
  if (att === 'Bilanciere') return 2 * (num(a.passoBilanciere) || 1);   // l'aumento è per lato: il totale sale del doppio
  if (att === 'Multifunzione') return num(a.passoMulti) || 5;
  return num(a.passoManubri) || 1;
}

/* ---------- Bilanciere: peso per lato ----------
   Nel telefono e nel foglio resta il peso reale (bilanciere + dischi dei due lati).
   Per gli esercizi col bilanciere l'app mostra e fa scrivere solo il peso da montare su UN lato. */
export const barKg = () => num(attrezzatura().bilanciere) || 8.7;
export const perLato = e => !!e && attrezzoDi(e) === 'Bilanciere';
export const aLato = (e, kg) => { kg = num(kg); if (kg == null || !perLato(e)) return kg; return Math.max(0, Math.round((kg - barKg()) / 2 * 100) / 100); };
export const daLato = (e, v) => { v = num(v); if (v == null || !perLato(e)) return v; return Math.round((barKg() + 2 * v) * 100) / 100; };
/* Numero da mostrare (per lato sul bilanciere) e testo con unità */
export const kgN = (e, kg, dec = 2) => fmt(aLato(e, kg), dec);
export const kgT = (e, kg, dec = 2) => perLato(e) ? (aLato(e, kg) ? `${kgN(e, kg, dec)} kg per lato` : 'solo bilanciere') : attrezzoDi(e) === 'Manubri' ? `${fmt(num(kg), dec)} kg a manubrio` : `${fmt(num(kg), dec)} kg`;

/* ---------- Dischi ----------
   Bilanciere: si registra il peso PER LATO (bilanciere escluso); nel telefono e nel foglio resta il peso reale.
   Manubri componibili: si registra il peso di UN manubrio (impugnatura + dischi delle due estremità).
   Il calcolo prova tutte le combinazioni dei dischi che hai davvero e sceglie quella con meno dischi. */
const U = 0.05;   // precisione del calcolo (kg)
const r2 = x => Math.round(x * 100) / 100;
/* Combinazione esatta con meno dischi possibile per arrivare a "obiettivo" (kg), oppure null se non si può */
export function componi(obiettivo, disp) {
  const T = Math.round(obiettivo / U);
  if (T < 0 || Math.abs(T * U - obiettivo) > 1e-6) return null;
  const best = new Array(T + 1).fill(null); best[0] = [];
  disp.forEach(d => { const u = Math.round(d.kg / U); for (let k = 0; k < d.n; k++) for (let t = T; t >= u; t--)
    if (best[t - u] && (!best[t] || best[t - u].length + 1 < best[t].length)) best[t] = [...best[t - u], d.kg]; });
  return best[T] ? best[T].sort((a, b) => b - a) : null;
}
/* Tutti i pesi raggiungibili con i dischi (per un lato / un'estremità) */
function combinazioni(dischi, max) {
  const fatti = new Set([0]);
  for (const d of dischi) for (let k = 0; k < d.n; k++) { [...fatti].forEach(x => { const y = r2(x + d.kg); if (y <= max) fatti.add(y); }); }
  return [...fatti].sort((a, b) => a - b);
}
/* Dischi utilizzabili: sul bilanciere a coppie (uno per lato); sui manubri a quattro (2 manubri × 2 estremità), solo quelli che ci stanno */
export const adattoManubri = d => d.manubri ?? (d.carrucola !== false);
const dispLato = () => attrezzatura().dischi.map(d => ({ kg: num(d.kg), n: Math.floor((num(d.qta) || 0) / 2) })).filter(d => d.kg > 0 && d.n > 0);
const dispEstremita = () => attrezzatura().dischi.filter(adattoManubri).map(d => ({ kg: num(d.kg), n: Math.floor((num(d.qta) || 0) / 4) })).filter(d => d.kg > 0 && d.n > 0);
export const impugnaturaKg = () => num(attrezzatura().impugnatura) ?? 2;
/* Risultato comune: dischi da montare per lato/estremità, se è esatto, e i due carichi fattibili più vicini (giu/su) */
function calcola(parte, disp, daParte) {
  if (parte < -1e-9) return { dischi: [], esatto: false, sotto: true, parte: 0, giu: null, su: daParte(0) };
  const ok = componi(r2(parte), disp);
  if (ok) return { dischi: ok, esatto: true, parte: r2(parte), giu: null, su: null };
  const poss = combinazioni(disp, 500), giu = [...poss].reverse().find(x => x < parte), su = poss.find(x => x > parte);
  return { dischi: componi(giu ?? 0, disp) || [], esatto: false, parte: r2(giu ?? 0), giu: giu != null ? daParte(giu) : null, su: su != null ? daParte(su) : null };
}
/* Bilanciere: totale = peso reale; restituisce i dischi per UN lato */
export function dischiBilanciere(totale) {
  const bar = barKg(), x = calcola((totale - bar) / 2, dispLato(), l => r2(bar + 2 * l));
  return { ...x, lato: x.dischi, bar, totale: r2(bar + 2 * x.parte) };
}
/* Manubrio componibile: kg = peso di UN manubrio; restituisce i dischi per UNA estremità */
export function dischiManubrio(kg) {
  const imp = impugnaturaKg(), x = calcola((kg - imp) / 2, dispEstremita(), l => r2(imp + 2 * l));
  return { ...x, imp, totale: r2(imp + 2 * x.parte) };
}
/* Multifunzione: pacco pesi a piastre (Home Gym 900: 5 kg l'una, fino a 60) */
export function pacco() {
  const a = attrezzatura(), passo = num(a.passoMulti) || 5, max = num(a.multiMax) || 60;
  const carichi = []; for (let k = passo; k <= max + 1e-9; k += passo) carichi.push(r2(k));
  return { passo, max, carichi };
}
export function carichiPossibili(e) {
  const att = attrezzoDi(e);
  if (att === 'Bilanciere') return combinazioni(dispLato(), 200).map(x => r2(barKg() + 2 * x));
  if (att === 'Manubri') { const imp = impugnaturaKg(); return combinazioni(dispEstremita(), 100).map(x => r2(imp + 2 * x)); }
  if (att === 'Multifunzione') return pacco().carichi;
  return null;
}
/* Cosa scrivere nel campo del peso, uguale in tutta l'app */
export function pesoDaRegistrare(e) {
  const att = attrezzoDi(e);
  if (att === 'Bilanciere') return { corto: 'kg per lato', lungo: `Peso da registrare: PER LATO (bilanciere ${fmt(barKg(), 2)} kg escluso)` };
  if (att === 'Manubri') return { corto: 'kg a manubrio', lungo: `Peso da registrare: UN MANUBRIO (impugnatura ${fmt(impugnaturaKg(), 2)} kg compresa)` };
  if (att === 'Multifunzione') return { corto: 'kg pacco', lungo: 'Peso da registrare: PACCO PESI (il numero sulla piastra)' };
  return { corto: 'kg', lungo: 'Peso da registrare: kg' };
}
/* Carico realizzabile più vicino (per i suggerimenti del coach); a parità sceglie quello più alto */
export function caricoFattibile(e, kg) {
  const poss = carichiPossibili(e);
  if (!poss || !poss.length) return Math.round(kg * 4) / 4;
  return poss.reduce((best, x) => Math.abs(x - kg) < Math.abs(best - kg) - 1e-9 || (Math.abs(Math.abs(x - kg) - Math.abs(best - kg)) < 1e-9 && x > best) ? x : best, poss[0]);
}

/* ---------- Progressione: quanto fare oggi ---------- */
/* Doppia progressione: quando completi il range di ripetizioni in tutte le serie, aumenti il carico
   e riparti dal basso del range; altrimenti stesso carico e una ripetizione in più. */
/* Esercizio bloccato: nelle ultime 3 volte la forza stimata (1RM) non è mai salita rispetto alla volta prima */
const forzaDi = ex => Math.max(0, ...(ex.sets || []).filter(x => !x.warm).map(x => { const kg = num(x.kg), r = num(x.reps); return kg && r ? kg * (1 + Math.min(r, 12) / 30) : 0; }));
const kgMaxDi = ex => Math.max(0, ...(ex.sets || []).filter(x => !x.warm).map(x => num(x.kg) || 0));
const storiaDi = nome => { const n = String(nome).toLowerCase(); return sorted().map(w => w.exercises.find(x => x.nome.toLowerCase() === n)).filter(x => x && x.tipo === 'carico' && x.sets?.length); };
/* Se l'ultima volta è stata uno scarico, il carico a cui tornare */
export function dopoScarico(nome) {
  const st = storiaDi(nome); if (st.length < 2) return null;
  const a = kgMaxDi(st.at(-2)), b = kgMaxDi(st.at(-1));
  return a && b <= a * 0.93 ? a : null;
}
export function stallo(nome) {
  const storia = storiaDi(nome).slice(-5);
  if (storia.length < 4) return null;
  const ult4 = storia.slice(-4), base = forzaDi(ult4[0]);
  if (!base || ult4.slice(1).some(x => forzaDi(x) > base * 1.005)) return null;
  // C'è già stato uno scarico (carico sceso di almeno il 7%) in queste volte?
  const scarico = ult4.slice(1).some((x, i) => kgMaxDi(x) <= kgMaxDi(ult4[i]) * 0.93);
  return { volte: 3, scarico };
}

export function obiettivo(e) {
  const last = lastFor(e.nome), r = rangeDi(e.rip), serie = num(e.serie) || 3;
  if (!last || !(last.ex.sets || []).length) {
    const kg = num(e.carico);
    return { tipo: 'prima', kg, reps: Array(serie).fill(r ? r.lo : null),
      testo: e.tipo === 'carico' ? `Prima volta: scegli un carico con cui chiudi ${r ? r.lo + '-' + r.hi : 'le'} ripetizioni lasciandone 2 in riserva.` : 'Prima volta: fai del tuo meglio con una buona tecnica.' };
  }
  const sets = last.ex.sets.map(s => ({ kg: num(s.kg), reps: num(s.reps) || 0, rir: num(s.rir) }));
  const reps = sets.map(s => s.reps), txtPrec = e.tipo === 'carico'
    ? (new Set(sets.map(s => s.kg)).size === 1 ? `${kgT(e, sets[0].kg)} × ${reps.join(' · ')}` : sets.map(s => `${kgN(e, s.kg)}×${s.reps}`).join(' · ') + (perLato(e) ? ' (kg per lato)' : ''))
    : reps.join(' · ') + (e.tipo === 'tempo' ? '″' : '');
  if (e.tipo === 'tempo') {
    const best = Math.max(...reps), t = best + 5;
    return { tipo: 'su', reps: Array(serie).fill(t), prec: txtPrec, testo: `L'ultima volta ${txtPrec}. Oggi prova ${t}″.` };
  }
  if (e.tipo !== 'carico') {
    const t = reps.map(x => x + 1);
    return { tipo: 'su', reps: Array(serie).fill(null).map((_, i) => t[i] ?? t.at(-1)), prec: txtPrec, testo: `L'ultima volta ${txtPrec}. Prova una ripetizione in più per serie.` };
  }
  const kgPrec = Math.max(...sets.map(s => s.kg || 0));
  const lavoro = sets.filter(s => s.kg === kgPrec);
  if (r && lavoro.length >= Math.min(serie, sets.length) && lavoro.every(s => s.reps >= r.hi)) {
    const kg = caricoFattibile(e, kgPrec + passoKg(e));
    return { tipo: 'su', kg, reps: Array(serie).fill(r.lo), prec: txtPrec,
      testo: `Hai chiuso il range (${txtPrec}). Oggi sali a ${kgT(e, kg)} e riparti da ${r.lo} ripetizioni.` };
  }
  const torna = dopoScarico(e.nome);
  if (torna) {
    const kg = caricoFattibile(e, torna), rr = r ? r.lo : Math.max(...reps);
    return { tipo: 'su', kg, reps: Array(serie).fill(rr), prec: txtPrec, testo: `Scarico fatto. Oggi torni a ${kgT(e, kg)} e punti a ${rr} ripetizioni.` };
  }
  const st = stallo(e.nome);
  if (st && !st.scarico) {
    const kg = caricoFattibile(e, kgPrec * 0.9), rr = r ? r.lo : Math.max(...reps);
    return { tipo: 'stallo', kg, reps: Array(serie).fill(rr), prec: txtPrec,
      testo: `Sei fermo da 3 allenamenti (${txtPrec}). Oggi fai uno scarico: ${kgT(e, kg)} (circa −10%) per ${rr} ripetizioni, senza arrivare al limite. La prossima volta torni a ${kgT(e, kgPrec)} più fresco.` };
  }
  const t = [...reps]; while (t.length < serie) t.push(t.at(-1) ?? (r ? r.lo : 8));
  const iMin = t.indexOf(Math.min(...t.slice(0, serie))); t[iMin]++;
  if (r && t.some(x => x < r.lo) && sets.filter(s => s.kg === kgPrec).every(s => s.reps < r.lo)) {
    return { tipo: 'uguale', kg: kgPrec, reps: Array(serie).fill(r.lo), prec: txtPrec, testo: `L'ultima volta ${txtPrec}: resta a ${kgT(e, kgPrec)} e punta a ${r.lo} ripetizioni pulite.` };
  }
  if (st && st.scarico) {
    const alt = alternative(e.nome, e.gruppo).filter(x => attrezzoDi(x) === attrezzoDi(e))[0] || alternative(e.nome, e.gruppo)[0];
    return { tipo: 'stallo', kg: kgPrec, reps: t.slice(0, serie), prec: txtPrec,
      testo: `Ancora fermo anche dopo lo scarico (${txtPrec}). Puoi provare ${t.slice(0, serie).join(' · ')}, ma conviene cambiare esercizio per qualche settimana con il tasto "Cambia"${alt ? ` (per esempio ${alt.nome})` : ''}.` };
  }
  return { tipo: 'uguale', kg: kgPrec, reps: t.slice(0, serie), prec: txtPrec, testo: `L'ultima volta ${txtPrec}. Stesso carico, prova ${t.slice(0, serie).join(' · ')}.` };
}

/* Riscaldamento consigliato per il primo esercizio pesante con bilanciere */
export function riscaldamento(e, kg) {
  if (attrezzoDi(e) !== 'Bilanciere' || !kg || kg < 30) return [];
  const bar = barKg();
  return [{ kg: bar, reps: 10 }, { kg: caricoFattibile(e, kg * 0.55), reps: 6 }, { kg: caricoFattibile(e, kg * 0.75), reps: 3 }]
    .filter((x, i, a) => i === 0 || x.kg > a[i - 1].kg);
}

/* ---------- Muscoli ---------- */
/* Pronto al 100% dopo 2 giorni, 65% il giorno dopo, 30% lo stesso giorno */
export function muscoliPronti() {
  const oggi = todayISO(), ult = {};
  sorted().forEach(w => w.exercises.forEach(e => { if (e.gruppo && (e.sets || []).length) ult[e.gruppo] = w.date; }));
  const gruppi = new Set(Object.values(S.db.schede).flatMap(sc => sc.esercizi.map(e => e.gruppo)).filter(Boolean));
  return [...gruppi].map(g => {
    const d = ult[g] ? daysBetween(ult[g], oggi) : 99;
    const pct = d >= 2 ? 100 : d === 1 ? 65 : 30;
    return { gruppo: g, pct, giorni: ult[g] ? d : null };
  }).sort((a, b) => b.pct - a.pct || a.gruppo.localeCompare(b.gruppo));
}
/* Serie fatte per gruppo muscolare negli ultimi 7 giorni (o nel periodo) */
export function seriePerGruppo(giorni = 7) {
  const da = isoFrom(giorni - 1), conta = {};
  Object.values(S.db.schede).forEach(sc => sc.esercizi.forEach(e => { if (e.gruppo) conta[e.gruppo] = 0; }));
  sorted().filter(w => w.date >= da).forEach(w => w.exercises.forEach(e => {
    if (!e.gruppo) return; conta[e.gruppo] = (conta[e.gruppo] || 0) + (e.sets || []).length;
  }));
  return Object.entries(conta).map(([gruppo, serie]) => ({ gruppo, serie })).sort((a, b) => b.serie - a.serie);
}
/* Serie a settimana previste dalla scheda (se fai tutte le sessioni una volta) */
export function seriePreviste() {
  const conta = {};
  Object.values(S.db.schede).forEach(sc => sc.esercizi.forEach(e => { if (e.gruppo) conta[e.gruppo] = (conta[e.gruppo] || 0) + (num(e.serie) || 3); }));
  return conta;
}
export function gruppiIndietro() {
  const obj = num(cfg().obiettivoSerie) || 8, prev = seriePreviste();
  const g = Object.entries(prev).filter(([, n]) => n < obj * 0.6).map(([gruppo, n]) => ({ gruppo, n }));
  return g.sort((a, b) => a.n - b.n);
}

/* ---------- Nuova scheda ---------- */
const ATT_OK = ['Bilanciere', 'Manubri', 'Multifunzione', 'Corpo libero', 'Elastici'];
/* Prepara una proposta: il primo esercizio di ogni sessione resta (per non perdere la progressione)
   ma cambia il range; gli altri ruotano con alternative dello stesso gruppo; i gruppi indietro prendono una serie in più. */
export function propostaScheda() {
  const fase = (S.db.programmi || []).length % 2 === 0 ? 'forza' : 'ipertrofia';
  const usatiPrima = new Set((S.db.programmi || []).flatMap(p => Object.values(p.schede || {}).flatMap(sc => sc.esercizi.map(e => e.nome.toLowerCase()))));
  const attuali = new Set(Object.values(S.db.schede).flatMap(sc => sc.esercizi.map(e => e.nome.toLowerCase())));
  const presi = new Set();
  const indietro = new Set(gruppiIndietro().map(x => x.gruppo));
  const lib = libreria().filter(x => ATT_OK.includes(x.attrezzo) && x.nome !== 'Trazioni');
  const nuove = {};
  for (const [k, sc] of Object.entries(S.db.schede)) {
    const es = sc.esercizi.map((e, i) => {
      if (i === 0 && e.tipo === 'carico') {
        const rip = fase === 'forza' ? '6-8' : '8-12';
        presi.add(e.nome.toLowerCase());
        return { ...e, rip, recupero: fase === 'forza' ? '150 sec' : e.recupero, motivo: `Resta: cambia il range a ${rip} ripetizioni` };
      }
      const cand = lib.filter(x => x.gruppo === e.gruppo && x.tipo === e.tipo && !presi.has(x.nome.toLowerCase()) && !attuali.has(x.nome.toLowerCase()));
      const nuovo = cand.find(x => !usatiPrima.has(x.nome.toLowerCase())) || cand[0];
      if (!nuovo) { presi.add(e.nome.toLowerCase()); return { ...e, motivo: 'Resta: nessuna alternativa con la tua attrezzatura' }; }
      presi.add(nuovo.nome.toLowerCase());
      const last = lastFor(nuovo.nome);
      return { nome: nuovo.nome, gruppo: nuovo.gruppo, tipo: nuovo.tipo, serie: num(e.serie) || 3, rip: nuovo.rip, carico: last ? String(Math.max(...last.ex.sets.map(s => num(s.kg) || 0)) || '') : '',
        recupero: nuovo.recupero, note: nuovo.attrezzo, motivo: `Al posto di ${e.nome}` };
    });
    // Gruppi indietro: una serie in più sull'esercizio di quel gruppo (massimo 4)
    es.forEach(e => { if (indietro.has(e.gruppo) && (num(e.serie) || 3) < 4) { e.serie = (num(e.serie) || 3) + 1; e.motivo += ' • +1 serie (gruppo indietro)'; indietro.delete(e.gruppo); } });
    nuove[k] = { nome: sc.nome, esercizi: es };
  }
  return { fase, schede: nuove };
}
export function applicaScheda(schede) {
  const s = cfg();
  S.db.programmi = [...(S.db.programmi || []), { inizio: s.programmaInizio, fine: todayISO(), schede: JSON.parse(JSON.stringify(S.db.schede)) }];
  S.db.schede = JSON.parse(JSON.stringify(schede));
  Object.values(S.db.schede).forEach(sc => sc.esercizi.forEach(e => delete e.motivo));
  s.programmaInizio = todayISO(); s.programmaRimanda = '';
}
export const rimandaScheda = giorni => { cfg().programmaRimanda = addDays(todayISO(), giorni); };

/* Record battuto durante l'allenamento? */
export function eRecord(nome, kg, reps) {
  const r = records()[nome];
  if (!kg || !reps) return false;
  return !r || kg > r.kg || (kg === r.kg && reps > r.reps);
}
export { libDi };
