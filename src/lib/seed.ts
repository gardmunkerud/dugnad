import type { User, Task, LedgerLine, Payout } from './types';

export const ME = 'me';

export const USERS: User[] = [
  {
    id: ME, name: 'Mari Solberg', area: 'Sandnes', rating: 4.9, done: 14, bankId: true,
    about: 'Elektriker og prosessingeniør, jobber 2 uker på / 4 uker av på sokkelen. Liker å bruke friperiodene på noe nyttig.',
    skills: [
      { name: 'Elektro (råd og enkle oppgaver)', level: 'autorisert', proof: 'Fagbrev elektriker · kontrollert' },
      { name: 'Prosessingeniør', level: 'fag', proof: 'Master, NTNU · 9 omtaler' },
      { name: 'Maling og oppussing', level: 'apen' },
      { name: 'Flytting og bæring', level: 'apen' },
    ],
    rotation: { pattern: '2 uker på / 4 uker av', offFrom: '2026-12-10', offTo: '2027-01-07' },
  },
  { id: 'anne', name: 'Anne Haugland', area: 'Sandnes', rating: 5.0, done: 22, bankId: true, about: 'Pensjonert lærer. Hjelper gjerne med lekser, norsk og strikking.', skills: [{ name: 'Leksehjelp', level: 'fag', proof: 'Lærerutdanning' }, { name: 'Norskopplæring', level: 'fag' }] },
  { id: 'per', name: 'Per Eide', area: 'Stavanger', rating: 4.8, done: 31, bankId: true, about: 'Snekker, 2-4-rotasjon.', skills: [{ name: 'Snekring', level: 'fag', proof: 'Fagbrev tømrer' }, { name: 'Maling', level: 'apen' }] },
  { id: 'sara', name: 'Sara Ali', area: 'Stavanger', rating: 4.9, done: 9, bankId: true, about: 'Sykepleier i redusert stilling.', skills: [{ name: 'Helsefaglig veiledning', level: 'autorisert', proof: 'Helsepersonellregisteret · kontrollert' }] },
  { id: 'jon', name: 'Jon Moe', area: 'Sola', rating: 4.6, done: 5, bankId: true, about: 'Ufør etter skade, god på data og telefon.', skills: [{ name: 'IT-hjelp', level: 'apen' }, { name: 'Regnskap', level: 'fag' }] },
  { id: 'lise', name: 'Lise Berg', area: 'Sandnes', rating: 4.7, done: 12, bankId: true, about: 'Advokat i deltid.', skills: [{ name: 'Juridisk veiledning', level: 'autorisert', proof: 'Advokatregisteret · kontrollert' }] },
  { id: 'kommune', name: 'Sandnes kommune – Eldreomsorg', area: 'Sandnes', rating: 4.9, done: 40, bankId: true, company: true, skills: [] },
  { id: 'havbris', name: 'Havbris Energi AS', area: 'Stavanger', rating: 4.8, done: 17, bankId: true, company: true, skills: [] },
  { id: 'vestbo', name: 'Vestbo Eiendom AS', area: 'Sandnes', rating: 4.5, done: 8, bankId: true, company: true, skills: [] },
];

export const TASKS: Task[] = [
  // Dugnadstimer (time bank)
  { id: 't1', mode: 'timer', category: 'Hage', title: 'Raking og beskjæring i hagen', description: 'Trenger hjelp til å rake løv og klippe ned roser før vinteren. Har alt utstyr.', hours: 3, when: '2026-12-12', area: 'Sandnes', requesterId: 'anne', level: 'apen', status: 'open' },
  { id: 't2', mode: 'timer', category: 'IT', title: 'Sette opp ny mobil og BankID', description: 'Min mor (84) har fått ny telefon og trenger hjelp med BankID, bilder og videosamtale.', hours: 2, when: '2026-12-14', area: 'Stavanger', requesterId: 'sara', level: 'apen', status: 'open' },
  { id: 't3', mode: 'timer', category: 'Maling', title: 'Male et soverom', description: 'Ca. 12 m², maling og verktøy er kjøpt inn. To personer går fint.', hours: 5, when: '2026-12-18', area: 'Stavanger', requesterId: 'per', level: 'apen', status: 'open' },
  { id: 't4', mode: 'timer', category: 'Leksehjelp', title: 'Mattehjelp til 10. klassing', description: 'Ukentlig time i matte før eksamen.', hours: 1, when: '2026-12-11', area: 'Sola', requesterId: 'jon', level: 'fag', status: 'open' },
  { id: 't5', mode: 'timer', category: 'Juridisk', title: 'Gjennomgå husleiekontrakt', description: 'Vil ha en kyndig til å lese over en husleiekontrakt før jeg signerer.', hours: 1, when: '2026-12-15', area: 'Digitalt', requesterId: 'jon', level: 'autorisert', status: 'open' },
  { id: 't6', mode: 'timer', category: 'Følge', title: 'Følge til sykehuset', description: 'Følge en eldre dame til poliklinikk på SUS og vente sammen med henne.', hours: 3, when: '2026-12-16', area: 'Stavanger', requesterId: 'kommune', level: 'apen', status: 'open' },
  // Dugnadsjobber (paid)
  { id: 'j1', mode: 'jobb', category: 'Ingeniør', title: 'Gjennomgang av P&ID-er for modifikasjon', description: 'Erfaren prosessingeniør til uavhengig gjennomgang av 14 P&ID-er. Fjernarbeid, leveres som kommentarliste.', hours: 24, priceNok: 1100, when: '2026-12-20', area: 'Digitalt', requesterId: 'havbris', level: 'fag', status: 'open' },
  { id: 'j2', mode: 'jobb', category: 'Maling', title: 'Maling av trappeoppgang (4 etasjer)', description: 'Sparkling og maling av vegger i oppgang. Materiell dekkes.', hours: 30, priceNok: 450, when: '2027-01-04', area: 'Sandnes', requesterId: 'vestbo', level: 'apen', status: 'open' },
  { id: 'j3', mode: 'jobb', category: 'Bilvask', title: 'Innvendig vask av 6 firmabiler', description: 'Støvsuging og vask innvendig, på vår parkeringsplass.', hours: 6, priceNok: 350, when: '2026-12-13', area: 'Stavanger', requesterId: 'havbris', level: 'apen', status: 'open' },
  { id: 'j4', mode: 'jobb', category: 'Elektro', title: 'Feilsøking lys i fellesarealer', description: 'Utføres under vårt registrerte elektroforetak – du jobber som innleid montør.', hours: 8, priceNok: 750, when: '2026-12-17', area: 'Sandnes', requesterId: 'vestbo', level: 'autorisert', status: 'open' },
  { id: 'j5', mode: 'jobb', category: 'Helse', title: 'Helsefaglig veiledning på seniorsenter', description: 'Sykepleier til åpen konsultasjon om legemidler og hverdagsmestring.', hours: 4, priceNok: 650, when: '2026-12-19', area: 'Sandnes', requesterId: 'kommune', level: 'autorisert', status: 'open' },
  // My own ongoing items
  { id: 't7', mode: 'timer', category: 'Flytting', title: 'Bære møbler til ny leilighet', description: 'Sofa, kjøleskap og noen esker. Bil er ordnet.', hours: 2, when: '2026-12-09', area: 'Sandnes', requesterId: ME, level: 'apen', status: 'accepted', helperId: 'per' },
  { id: 'j6', mode: 'jobb', category: 'Ingeniør', title: 'Dokumentasjon av trykkavlastning', description: 'Oppdatere beregningsrapport for PSV-er.', hours: 10, priceNok: 1100, when: '2026-12-03', area: 'Digitalt', requesterId: 'havbris', level: 'fag', status: 'confirmed', helperId: ME, loggedHours: 10 },
];

export const LEDGER: LedgerLine[] = [
  { id: 'l1', date: '2026-09-02', from: 'fond:Velkomst', to: ME, hours: 3, note: 'Velkomsttimer ved registrering' },
  { id: 'l2', date: '2026-09-20', from: 'anne', to: ME, hours: 4, note: 'Hjalp Anne med å flytte bokhyller' },
  { id: 'l3', date: '2026-10-05', from: ME, to: 'jon', hours: 2, note: 'Jon satte opp ny ruter' },
  { id: 'l4', date: '2026-10-28', from: 'kommune', to: ME, hours: 3, note: 'Følgetjeneste for eldre (kommunens dugnadsfond)' },
  { id: 'l5', date: '2026-11-15', from: 'sara', to: ME, hours: 2, note: 'Byttet lysarmatur (enkel oppgave)' },
  { id: 'l6', date: '2026-12-01', from: ME, to: 'escrow:t7', hours: 2, taskId: 't7', note: 'Låst for «Bære møbler»' },
];

export const PAYOUTS: Payout[] = [
  { id: 'p1', date: '2026-11-08', taskId: 'x', gross: 8800, status: 'paid' },
  { id: 'p2', date: '2026-12-05', taskId: 'j6', gross: 11000, status: 'pending' },
];

export const CATEGORIES = ['Alle', 'Hage', 'Maling', 'IT', 'Flytting', 'Følge', 'Leksehjelp', 'Bilvask', 'Ingeniør', 'Elektro', 'Helse', 'Juridisk'];
