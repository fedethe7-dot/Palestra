/* ============ DISCHI DA MONTARE ============
   Un solo modo di mostrare il peso in tutta l'app (schede, modifica, allenamento):
   - Bilanciere: PER LATO, bilanciere escluso → dischi da montare su un lato
   - Manubri componibili: UN MANUBRIO, impugnatura compresa → dischi su ogni estremità
   - Multifunzione: PACCO PESI → su quante piastre va il perno */
import { esc, fmt, num } from './util.js';
import { ico } from './ui.js';
import { attrezzoDi } from './libreria.js';
import { dischiBilanciere, dischiManubrio, pacco, aLato, pesoDaRegistrare } from './coach.js';

const chip = d => `<i class="disco d${String(d).replace('.', '_')}">${fmt(d, 2)}</i>`;
const chips = l => l.length ? l.map(chip).join('') : '<em>nessun disco</em>';

/* Promemoria fisso: cosa scrivere nel campo del peso */
export function etichettaPeso(e) {
  if (e.tipo !== 'carico') return '';
  return `<div class="peso-reg">${ico('info', 14)}<span>${esc(pesoDaRegistrare(e).lungo)}</span></div>`;
}

/* kg = peso reale salvato (totale per il bilanciere, un manubrio per i manubri, pacco per il multifunzione) */
export function dischiInfo(e, kg) {
  kg = num(kg); if (kg == null || kg <= 0) return '';
  const att = attrezzoDi(e);
  if (att === 'Bilanciere') {
    const r = dischiBilanciere(kg), lato = aLato(e, kg);
    if (r.sotto) return `<div class="dischi">${ico('dischi', 18)}<em class="warn">meno del solo bilanciere (${fmt(r.bar, 2)} kg): scrivi 0 per lato</em></div>`;
    const testa = `<span>Per lato:</span>${chips(r.lato)}`;
    if (r.esatto) return `<div class="dischi">${ico('dischi', 18)}${testa}<b>= ${fmt(lato, 2)} kg</b><em class="muted">+ bilanciere ${fmt(r.bar, 2)} → ${fmt(kg, 2)} kg reali</em></div>`;
    return `<div class="dischi">${ico('dischi', 18)}<em class="warn">${fmt(lato, 2)} kg per lato non si fa con i tuoi dischi: ${[r.giu, r.su].filter(x => x != null).map(x => `${fmt(aLato(e, x), 2)}`).join(' o ')} kg per lato</em>
      ${r.lato.length ? `<span>Più vicino sotto:</span>${chips(r.lato)}` : ''}</div>`;
  }
  if (att === 'Manubri') {
    const r = dischiManubrio(kg);
    if (r.sotto) return `<div class="dischi">${ico('dischi', 18)}<em class="warn">meno dell'impugnatura vuota (${fmt(r.imp, 2)} kg)</em></div>`;
    const testa = `<span>Ogni estremità:</span>${chips(r.dischi)}`;
    if (r.esatto) return `<div class="dischi">${ico('dischi', 18)}${testa}<em class="muted">+ impugnatura ${fmt(r.imp, 2)} → ${fmt(kg, 2)} kg a manubrio</em></div>`;
    return `<div class="dischi">${ico('dischi', 18)}<em class="warn">${fmt(kg, 2)} kg a manubrio non si fa con i tuoi dischi: ${[r.giu, r.su].filter(x => x != null).map(x => fmt(x, 2)).join(' o ')} kg</em></div>`;
  }
  if (att === 'Multifunzione') {
    const p = pacco(), piastre = Math.round(kg / p.passo * 100) / 100;
    return `<div class="dischi">${ico('dischi', 18)}<span>Pacco pesi:</span><em>perno su ${Number.isInteger(piastre) ? piastre : '?'} ${piastre === 1 ? 'piastra' : 'piastre'} (${fmt(kg, 2)} kg)</em>
      ${kg > p.max ? `<em class="warn">oltre il massimo (${fmt(p.max)} kg)</em>` : Number.isInteger(piastre) ? '' : `<em class="warn">il pacco va a passi di ${fmt(p.passo)} kg</em>`}</div>`;
  }
  return '';
}
