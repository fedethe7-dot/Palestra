# Palestra 6

Il personal trainer digitale di Federico: allenamenti, coach automatico, progressi, corpo e cucina fit.
Installabile sul telefono (PWA) e sincronizzata con il foglio Google **Allenamenti** tramite lo script Apps Script "Palestra Sync".

- App: https://fedethe7-dot.github.io/Palestra/


## Cosa c'è
| Sezione | Cosa fa |
|---|---|
| **Oggi** | Prossima sessione con il consiglio del coach, avviso cambio scheda, settimana, muscoli pronti, numeri rapidi, cucina del giorno, ultimo record (sezioni e ordine personalizzabili) |
| **Schede** | Sessioni, modifica esercizi, libreria con foto e mappa muscoli, esercizi tuoi, storico, proposta della nuova scheda |
| **Allenati** (pulsante centrale) | Un esercizio alla volta: serie con "ultima volta", pulsanti grandi −/+, RIR, dischi da montare, recupero automatico, plank con 3-2-1, timer libero, coach che riconosce quando sei fermo, riepilogo |
| **Progressi** | Forza (massimale stimato, record), volume e serie per muscolo, frequenza, **attività** (passi, kcal attive, palestra e attività extra dall'orologio o scritte a mano), resoconto della settimana, corpo (peso, bilancia, misure, calorie, resoconto da stampare per il dimagrimento) e foto con confronto |
| **Cucina** | Diario con kcal e macro, prodotti col codice a barre (Open Food Facts), ricette tue con valori scritti a mano, suggerimenti per le proteine mancanti, ricette con foto e porzioni, cucina passo passo, lista della spesa, piatti salvati |
| **Impostazioni** (avatar in alto) | Profilo, aspetto (4 stili chiaro/scuro, colori, carattere, testo, animazioni, schermata Oggi), allenamento e cambio scheda, timer e suoni, attrezzatura e dischi, foglio Google, backup |

## File
| Percorso | A cosa serve |
|---|---|
| `index.html` | Pagina dell'app |
| `css/temi.css` | I 4 stili (Vetro, Essenziale, Atleta, Officina) in chiaro e scuro |
| `css/app.css` | Struttura e componenti |
| `js/app.js` | Avvio, navigazione, tocchi |
| `js/dati.js` | Dati salvati, compatibilità con le versioni precedenti, calcoli |
| `js/coach.js` | Progressione dei carichi, dischi, muscoli pronti, nuova scheda |
| `js/timer.js` | Recupero, esercizi a tempo, timer libero, suoni, notifiche |
| `js/sync.js` | Collegamento al foglio Google (stesso formato di prima) e backup completo |
| `js/cibo.js` | Codice a barre dei prodotti |
| `js/resoconto.js` | Resoconto della settimana |
| `js/stampa.js` | Resoconto peso e composizione da stampare |
| `apps-script/PalestraBackup.gs` | Script del backup nel foglio (vedi sotto) |
| `js/viste/attivita.js` | Attività: passi, kcal, sessioni dell'orologio, attività extra (calcetto ecc.) senza doppioni |
| `js/orologio-file.js` | Lettura dei file esportati dall'orologio (ACTIVITY e SPORT) e storico cifrato |
| `dati/orologio-storico.enc` | Storico dell'orologio **cifrato** (AES-256): senza il codice non si legge |
| `js/libreria.js` | Esercizi, foto, muscoli |
| `js/grafici.js` | Grafici interattivi |
| `js/viste/` | Le schermate (oggi, allena, schede, progressi, cucina, impostazioni, strumenti) |
| `js/foto-piatti.js` | Foto dei piatti (Wikimedia Commons, licenze libere) |
| `ricette.csv` | Ricette incluse (si caricano da sole) |
| `sw.js`, `manifest.json` | Installazione e funzionamento offline |
| `versione.json`, `js/aggiorna.js` | Ultima versione pubblicata: se il telefono ne ha una più vecchia l'app si aggiorna da sola (anche dal pulsante in Impostazioni) |
| `aggiorna.html` | Pagina di emergenza: cancella la copia vecchia dell'app (non i dati) e la riapre aggiornata |
| `img/es/` | Foto degli esercizi (WebP) |

## Ricette (CSV)
Per aggiungere ricette a tutti: aggiorna `ricette.csv` e aumenta `RICETTE_VER` in `js/viste/cucina.js`.
Colonne: `ID; Nome ricetta; Categoria; Porzioni; Prep (min); Cottura (min); Ingrediente; Grammi; Kcal /100g; Proteine /100g; Carboidrati /100g; Grassi /100g; Procedimento; Note; Preferita; Foto`.
Nella colonna Foto puoi mettere il link (https) di una foto tua.

## Script di backup

Il file `apps-script/PalestraBackup.gs` è uno script **a parte** (quello degli allenamenti, "Palestra Sync", non si tocca).
Una volta a settimana l'app gli manda la copia completa dei dati: lui la salva nelle schede "Backup app" e "RIR serie" del foglio Allenamenti.

1. Apri https://script.google.com e premi **Nuovo progetto**; chiamalo "Palestra Backup".
2. Cancella tutto e incolla il contenuto di `PalestraBackup.gs`.
3. Alla riga `PAROLA_SEGRETA` scrivi tra gli apici la stessa parola segreta che hai nell'app.
4. **Esegui il deployment → Nuovo deployment → App web**: "Esegui come: me", "Chi ha accesso: chiunque". Autorizza.
5. Copia il link che finisce con `/exec` e incollalo in app: Impostazioni → Foglio Google → Backup completo nel foglio.
6. Premi **Fai il backup adesso**.

## App Android (APK)
- Scarica: https://fedethe7-dot.github.io/Palestra/Palestra.apk
- L'APK apre sempre l'app dal sito, quindi ogni aggiornamento arriva da solo: non va mai rifatto per le modifiche all'app.
- Il progetto Android è in `android/` (WebView + ponte `window.PalestraApk` per salvare file in Download, stampa/PDF, notifiche del timer, fotocamera).
- Per ricompilarlo serve la chiave di firma `palestra.jks` (non è nel repository: la tiene Federico), con la sua password:
  `PALESTRA_KEYSTORE=/percorso/palestra.jks PALESTRA_KS_PASS=... gradle assembleRelease` dentro `android/`.

## Multifunzione (Domyos Home Gym 900)
- Pacco pesi da 5 a 60 kg a piastre da 5 (Impostazioni → Attrezzatura → Multifunzione); ha preso il posto della carrucola a dischi.
- Esercizi: Lat Machine, Rematore Seduto al Cavo, Chest Press, Pushdown al Cavo, Curl al Cavo Basso, Leg Extension, Leg Curl (più quelli al cavo che c'erano già).
- Dal **5 dicembre 2026** l'app passa da sola alle schede col multifunzione (`SCHEDE_HOME_GYM` in `js/dati.js`); le schede precedenti finiscono nell'archivio.
- Le schede nuove si mettono sempre con un interruttore in `migra()` (es. `schede660`): mai più confronti "solo se le schede sono identiche", che facevano saltare l'aggiornamento.

## Pesi: un solo criterio in tutta l'app
| Attrezzo | Cosa scrivi e vedi | Cosa resta salvato (telefono e foglio) |
|---|---|---|
| Bilanciere | kg **per lato**, bilanciere escluso | peso reale (bilanciere + 2 lati) |
| Manubri componibili | kg di **un manubrio**, impugnatura compresa | uguale |
| Multifunzione | kg del **pacco pesi** | uguale |

- Ogni esercizio con carico mostra "Peso da registrare: …" e i dischi da montare (`js/dischi.js`), in Schede, Modifica e Allenamento.
- Il calcolo dei dischi (`componi` in `js/coach.js`) prova tutte le combinazioni dei dischi disponibili e sceglie quella con meno dischi; se il carico non si fa propone i due più vicini.
- Il volume è l'unico numero in kg reali sollevati (somma esercizi diversi).

## Pubblicare una nuova versione
Aumenta lo stesso numero in `js/dati.js` (`VERSIONE`), `sw.js` (`VER`), `index.html` (`?v=`) e `versione.json`.
Se l'app sul telefono resta vecchia: apri https://fedethe7-dot.github.io/Palestra/aggiorna.html

## Crediti
- Foto degli esercizi: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (pubblico dominio).
- Foto dei piatti: [Wikimedia Commons](https://commons.wikimedia.org) (licenze libere, autori nelle pagine delle foto). Sono indicative.

## Orologio e attività extra
- **Importa file orologio** (Progressi → Attività): scegli i file esportati dall'app dell'orologio, anche tutti insieme.
  Servono `ACTIVITY_….csv` (passi e kcal del giorno) e `SPORT_….csv` (sessioni); gli altri vengono saltati, i doppioni pure.
- **Attività extra**: calcetto, corsa, bici… con minuti e kcal (se le lasci vuote le stimo dal peso).
  Se l'orologio ha registrato la stessa attività lo stesso giorno (anche con nome simile: Calcio = Calcetto), vale quella scritta da te.
- I tipi di sessione dell'orologio arrivano come numeri: tocca la matita accanto a una sessione per dargli il nome giusto.
- I dati restano nel telefono e finiscono nel backup settimanale del foglio (script "Palestra Backup"); non passano dal foglio degli allenamenti.
- Il repository è pubblico: lo storico iniziale è cifrato e si apre solo con il codice personale.
- **Fabbisogno automatico** (Impostazioni → Profilo → Livello di attività → Automatico): metabolismo × 1,2 + kcal dei passi dall'orologio
  + palestra + calcio e attività extra, media delle ultime 4 settimane. La spiegazione del calcolo è in Progressi → Corpo.

## Collegamento con Cartella Salute
Le due app stanno sullo stesso indirizzo: sullo stesso telefono (stesso browser) si parlano da sole tramite `ponte-peso.js`, identico nelle due app.
- **Peso** nei due sensi, con grasso e muscoli; anche le **cancellazioni** (Progressi → Corpo → Pesate). Una pesata per giorno, vince la modifica più recente.
- Una pesata cancellata non torna rileggendo il foglio Google.
- Da Salute arrivano altezza ed età; a Salute va il riepilogo dell'attività (passi, kcal, allenamenti, fabbisogno).
