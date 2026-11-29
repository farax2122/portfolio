// Tutti i contenuti del sito stanno qui: modifica questo file per personalizzare il portfolio.

export const profile = {
  name: 'Salvatore Faraci',
  role: 'Software Engineer · Cloud, Full Stack & Hardware Maker',
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/salvatorefaraci' },
    { label: 'Email', href: 'mailto:salvatore.faraci.ing@gmail.com' }
  ],
  whoami: [
    '$ whoami',
    'salvatore faraci — software engineer: cloud, full stack & hardware maker',
    '$ cat focus.txt',
    'servizi REST, cloud e CI/CD di giorno.',
    'dispositivi IoT end-to-end di notte: circuito, firmware, case 3D.',
    '$ cat lingue.txt',
    'italiano · english B2–C1',
    '$ ./status --now',
    'aperto a collaborazioni e progetti nuovi.',
  ],
};

// ponytail: livelli indicativi, regolali a tuo gusto
export const devSkills = [
  { name: 'Java / programmazione a oggetti', level: 70 },
  { name: 'REST API & servizi backend', level: 70 },
  { name: 'Full stack web (TypeScript / JS)', level: 85 },
  { name: 'Cloud & CI/CD', level: 55 },
  { name: 'Docker / servizi containerizzati', level: 45 },
  { name: 'C / C++ embedded (ESP32)', level: 50 },
  { name: 'C# / .NET (base)', level: 30 },
];

export const devProjects = [
  {
    slug: 'double-oled',
    title: 'Double OLED',
    desc: 'Pipeline IoT in piccolo: un programma sul PC espone i dati di sistema, il dispositivo li riceve via Wi-Fi e li mostra in tempo reale su due OLED.',
    tags: ['Client–server', 'Wi-Fi', 'Real-time', 'Firmware'],
    link: '#proto',
  },
  {
    slug: 'microfono-esp32',
    title: 'Microfono da scrivania',
    desc: 'Microfono costruito attorno a un ESP32-C3, con controllo di volume e muto da potenziometro e LED di stato.',
    tags: ['ESP32-C3', 'Embedded', 'Audio', 'Hardware UI'],
    link: '#devices',
  },
  {
    slug: 'portfolio',
    title: 'Questo portfolio',
    desc: 'Sito scroll-driven in TypeScript + three.js: metà terminale, metà CAD, collegati dal modello 3D del Double OLED.',
    tags: ['TypeScript', 'three.js', 'Vite'],
    link: '#top',
  },
];

// Dispositivi costruiti (metà PROTO). `link` opzionale: porta al viewer 3D o a una pagina esterna.
export const devices: { name: string; kind: string; desc: string; specs: [string, string][]; tags: string[]; link?: string; linkLabel?: string }[] = [
  {
    name: 'Double OLED',
    kind: 'Monitor PC da scrivania · IoT',
    desc: 'Si collega via Wi-Fi a un PC su cui gira un programma dedicato che espone i dati di sistema: RAM, uptime, carico e temperature di CPU e GPU in tempo reale su due display. Un encoder rotativo naviga i menu, due slider regolano il volume master e quello di un’app scelta dalle impostazioni.',
    specs: [
      ['MCU', 'ESP32 · Wi-Fi'],
      ['Display', '2× SSD1306 128×64 · I²C'],
      ['Input', 'Encoder rotativo + 2 slider'],
      ['Software', 'Agent PC + firmware, client–server'],
      ['Case', 'Modellato in 3D · PLA'],
    ],
    tags: ['Real-time monitoring', 'Wi-Fi', 'Firmware', 'Modellazione 3D'],
    link: '#proto',
    linkLabel: 'apri nel viewer 3D →',
  },
  {
    name: 'Microfono da scrivania',
    kind: 'Periferica audio',
    desc: 'Microfono costruito attorno a un ESP32-C3: un potenziometro gestisce volume e muto, un LED mostra lo stato del microfono. Case e supporto modellati e stampati in 3D.',
    specs: [
      ['MCU', 'ESP32-C3'],
      ['Input', 'Potenziometro volume / muto'],
      ['Feedback', 'LED di stato'],
      ['Case', 'Stampa 3D'],
    ],
    tags: ['ESP32-C3', 'Embedded', 'Audio', 'Stampa 3D'],
  },
  {
    name: 'Aspiratore fumi di saldatura',
    kind: 'Attrezzatura da banco',
    desc: 'Aspiratore per i fumi di saldatura con supporto regolabile per la ventola, progettato in Fusion 360 e stampato in 3D.',
    specs: [
      ['Funzione', 'Aspirazione fumi al banco'],
      ['CAD', 'Fusion 360'],
      ['Struttura', 'Stand regolabile stampato in 3D'],
    ],
    tags: ['Fusion 360', 'Stampa 3D', 'Workshop'],
  },
];

export const protoSkills = [
  { name: 'CAD parametrico', desc: 'Fusion 360: modellazione parametrica, assiemi con giunti, vincoli e tavole tecniche.', level: 60 },
  { name: 'Stampa 3D FDM', desc: 'PLA, PETG, TPU. Tolleranze, orientamento, supporti, inserti filettati a caldo.', level: 65 },
  { name: 'Elettronica & PCB', desc: 'Schemi, PCB custom, integrazione di sensori e display OLED su bus I²C/SPI.', level: 75 },
  { name: 'Prototipazione rapida', desc: 'Iterazioni veloci: dallo schizzo al prototipo funzionante in pochi giorni.', level: 80 },
  { name: 'Design for Manufacturing', desc: 'Pezzi pensati per essere stampati, assemblati e riparati senza sorprese.', level: 65 },
  { name: 'CAM & finitura', desc: 'Percorsi utensile, post-processing, levigatura e verniciatura dei pezzi.', level: 50 },
];

// Fasi del viewer 3D: `from`/`to` sono la frazione di scroll della sezione, `oled` appare sul display 0x3D.
export const protoSteps = [
  { from: 0.0, to: 0.17, oled: 'CONCEPT', tag: '01 // CONCEPT', title: 'Double OLED', text: 'Un monitor hardware da scrivania: due display OLED con lo stato del PC in tempo reale, un encoder per i menu e due slider per il volume (master + app). Tutto via Wi-Fi.' },
  { from: 0.17, to: 0.4, oled: 'CAD', tag: '02 // CAD PARAMETRICO', title: 'Vista esplosa', text: 'Case a console in Fusion 360: base, fianchi, fronte inclinato con due finestre OLED, piano con asole per i fader. Passa il mouse sui pezzi.' },
  { from: 0.4, to: 0.62, oled: 'BLUEPRINT', tag: '03 // BLUEPRINT', title: 'Tolleranze & geometria', text: 'Wireframe per verificare interferenze e giochi: finestre OLED, corsa dei fader, viti M2/M3 a brugola.' },
  { from: 0.62, to: 0.82, oled: 'PRINT', tag: '04 // STAMPA & FIRMWARE', title: 'Dal file al pezzo', text: 'Stampa FDM in PLA bianco, cablaggio I²C (0x3C e 0x3D sullo stesso bus) e flash del firmware ESP32.' },
  { from: 0.82, to: 1.01, oled: 'LIVE', tag: '05 // SOFTWARE ⇄ HARDWARE', title: 'Le due metà si incontrano', text: 'PC connesso: RAM, uptime, CPU e GPU in diretta sui due OLED. Lo scroll muove gli slider, che sul dispositivo reale regolano volume master e volume di un’app. Il codice della prima metà, dentro l\'oggetto della seconda.' },
];

// Wizard "costruiamo qualcosa insieme": domande per capire le esigenze di chi ha un'idea.
type WizardOption = { icon: string; label: string; desc: string };
export type WizardField = { id: string; short: string; label: string; type: 'text' | 'email' | 'textarea'; required?: boolean; placeholder?: string };
export type WizardStep = { id: string; short: string; title: string; hint: string } & (
  | { kind: 'single' | 'multi'; options: WizardOption[] }
  | { kind: 'form'; fields: WizardField[] }
);

export const wizardSteps: WizardStep[] = [
  {
    id: 'tipo', short: 'Tipo', kind: 'single', title: 'Che cosa vuoi costruire?', hint: 'Scegli la categoria più vicina, la affiniamo dopo.',
    options: [
      { icon: '</>', label: 'Software / app', desc: 'Web app, dashboard, tool, automazioni' },
      { icon: '⚡', label: 'Firmware / IoT', desc: 'Microcontrollori, sensori, dispositivi connessi' },
      { icon: '⬡', label: 'Prototipo fisico', desc: 'Oggetto, case o meccanismo stampato in 3D' },
      { icon: '⇄', label: 'Prodotto completo', desc: 'Hardware + firmware + software, come il Double OLED' },
      { icon: '?', label: 'Non lo so ancora', desc: 'Ho un problema da risolvere, non ancora una soluzione' },
    ],
  },
  {
    id: 'fase', short: 'Fase', kind: 'single', title: 'A che punto è la tua idea?', hint: 'Nessuna risposta sbagliata: si parte da dove sei.',
    options: [
      { icon: '○', label: 'Solo un\'idea', desc: 'È nella mia testa o su un tovagliolo' },
      { icon: '◔', label: 'Requisiti / schizzi', desc: 'So cosa deve fare, ho qualche disegno' },
      { icon: '◑', label: 'Prototipo esistente', desc: 'Funziona più o meno, va migliorato' },
      { icon: '●', label: 'Pronta a produrre', desc: 'Serve industrializzare o fare una serie' },
    ],
  },
  {
    id: 'servizi', short: 'Servizi', kind: 'multi', title: 'Di cosa hai bisogno?', hint: 'Seleziona tutto quello che serve, anche più voci.',
    options: [
      { icon: '△', label: 'Design CAD 3D', desc: 'Modellazione parametrica, assiemi, tavole' },
      { icon: '▦', label: 'Stampa 3D', desc: 'Prototipi e piccole serie FDM' },
      { icon: '⌁', label: 'Elettronica / PCB', desc: 'Schemi, scelta componenti, PCB custom' },
      { icon: '⚙', label: 'Firmware', desc: 'ESP32, Arduino, embedded C/C++' },
      { icon: '</>', label: 'App / web', desc: 'Interfacce, dashboard, backend, API' },
      { icon: '☁', label: 'Cloud / dati', desc: 'Telemetria, database, integrazioni' },
      { icon: '?', label: 'Consulenza', desc: 'Fattibilità, scelta tecnologie, stima costi' },
    ],
  },
  {
    id: 'dettagli', short: 'Dettagli', kind: 'form', title: 'Raccontami l\'idea', hint: 'Più dettagli dai, più precisa sarà la prima valutazione.',
    fields: [
      { id: 'descrizione', short: 'Descrizione', label: 'Cosa deve fare? Per chi è?', type: 'textarea', required: true, placeholder: 'Es. un dispositivo da scrivania che mostra lo stato del PC e regola il volume…' },
      { id: 'vincoli', short: 'Vincoli', label: 'Vincoli: dimensioni, ambiente, alimentazione, materiali', type: 'text', placeholder: 'Es. max 10×10 cm, a batteria, uso esterno' },
      { id: 'riferimenti', short: 'Riferimenti', label: 'Link o prodotti simili a cui ti ispiri', type: 'text', placeholder: 'URL, nomi di prodotti…' },
    ],
  },
  {
    id: 'quantita', short: 'Quantità', kind: 'single', title: 'Quanti pezzi ti servono?', hint: 'Cambia molto tecnologie e costi.',
    options: [
      { icon: '1', label: 'Un prototipo', desc: 'Per testare o presentare l\'idea' },
      { icon: '10', label: 'Piccola serie', desc: 'Da 10 a 100 pezzi' },
      { icon: '∞', label: 'Produzione', desc: 'Oltre 100 pezzi' },
      { icon: '—', label: 'Solo software', desc: 'Nessun pezzo fisico' },
    ],
  },
  {
    id: 'tempi', short: 'Tempi', kind: 'single', title: 'Entro quando ti serve?', hint: 'Una scadenza indicativa basta.',
    options: [
      { icon: '!', label: 'Urgente', desc: 'Meno di un mese' },
      { icon: '1–3', label: '1–3 mesi', desc: 'Tempi normali di sviluppo' },
      { icon: '3–6', label: '3–6 mesi', desc: 'Progetto più articolato' },
      { icon: '~', label: 'Flessibile', desc: 'Nessuna scadenza precisa' },
    ],
  },
  {
    id: 'budget', short: 'Budget', kind: 'single', title: 'Che budget hai in mente?', hint: 'Indicativo: serve a proporti la soluzione giusta, non la più cara.',
    options: [
      { icon: '€', label: 'Meno di 500 €', desc: 'Prototipo semplice o consulenza' },
      { icon: '€€', label: '500 – 2.000 €', desc: 'Prototipo funzionante' },
      { icon: '€€€', label: '2.000 – 5.000 €', desc: 'Prodotto hardware + software' },
      { icon: '€€€€', label: 'Oltre 5.000 €', desc: 'Progetto completo o serie' },
      { icon: '?', label: 'Da definire', desc: 'Ne parliamo insieme' },
    ],
  },
  {
    id: 'contatto', short: 'Contatto', kind: 'form', title: 'Come ti ricontatto?', hint: 'Nessun dato viene salvato sul sito: il brief parte dal tuo client email.',
    fields: [
      { id: 'nome', short: 'Nome', label: 'Nome', type: 'text', required: true, placeholder: 'Mario Rossi' },
      { id: 'email', short: 'Email', label: 'Email', type: 'email', required: true, placeholder: 'mario@esempio.it' },
      { id: 'azienda', short: 'Azienda', label: 'Azienda o progetto (opzionale)', type: 'text' },
    ],
  },
];

// Righe mostrate sul display OLED 0x3C (max ~24 caratteri).
export const oledCode = [
  '#include <Wire.h>',
  'SSD1306 a(0x3C),b(0x3D);',
  'void setup(){',
  '  Wire.begin(21,22);',
  '  a.begin(); b.begin();',
  '}',
  'void loop(){',
  '  a.print(code[i++]);',
  '  b.wave(millis());',
  '  a.display();',
  '  b.display();',
  '}',
  '// hacker -> maker',
];
