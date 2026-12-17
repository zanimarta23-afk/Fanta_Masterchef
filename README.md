# Fanta MasterChef su Vercel

App per giocare con gli amici, senza account Claude: gli amici aprono il link e giocano.
I dati si aggiornano da soli ogni pochi secondi.

## Come metterla online (circa 10 minuti)

1. **GitHub**: crea un repository nuovo e carica tutti i file di questa cartella
   (cartelle `api`, `lib`, `public` e i file `vercel.json`, `package.json`).
2. **Vercel**: vai su vercel.com, accedi con GitHub, premi **Add New > Project**,
   scegli il repository e premi **Deploy**.
3. **Database**: nel progetto apri **Storage** (o Marketplace), scegli **Upstash Redis**,
   piano gratuito, e collegalo al progetto. Vercel aggiunge da solo le variabili di accesso.
4. **Password organizzatore**: in **Settings > Environment Variables** aggiungi
   `ADMIN_PASSWORD` con la tua password (scegline una lunga).
5. **Ripubblica**: in **Deployments** premi **Redeploy** sull'ultimo deploy.
6. Apri l'indirizzo del progetto. In fondo alla pagina premi **Organizzatore**
   e inserisci la password: compare la scheda **Gestione**.

## Come funziona
- Gli amici creano la squadra dal telefono (5 concorrenti, capitano doppio) e non possono
  modificare quella degli altri. Dopo la conferma la squadra e fissa.
- Solo chi conosce la password puo gestire concorrenti, punti, regole e foto dei concorrenti.
- Le foto delle squadre vengono rimpicciolite sul telefono e salvate nel database.

## Limiti da sapere
- Gli aggiornamenti arrivano entro circa 10 secondi, non all'istante.
- Il piano gratuito di Upstash ha un limite di comandi al giorno: per un gruppo di amici basta.
- Chi cambia telefono o cancella i dati del browser perde il legame con la propria squadra
  (la puo cancellare l'organizzatore da Gestione, e rifarla).
