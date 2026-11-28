// Tutti i contenuti del sito stanno qui: modifica questo file per personalizzare il portfolio.

export const profile = {
  name: 'Salvatore Faraci',
  role: 'Software Developer & 3D Prototyper',
  links: [
    { label: 'GitHub', href: 'https://github.com/' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
    { label: 'Email', href: 'mailto:ciao@example.com' },
    { label: 'Printables', href: 'https://www.printables.com/' },
  ],
  whoami: [
    '$ whoami',
    'salvatore faraci — ingegnere, developer, maker',
    '$ cat focus.txt',
    'software che parla con l\'hardware.',
    'dal codice al pezzo stampato, end-to-end.',
    '$ uptime',
    'scrivo codice di giorno, slicing di notte.',
    '$ ./status --now',
    'aperto a collaborazioni e progetti nuovi.',
  ],
};

export const devSkills = [
  { name: 'TypeScript / JavaScript', level: 90 },
  { name: 'C / C++ (embedded)', level: 82 },
  { name: 'Python', level: 80 },
  { name: 'Node.js / REST API', level: 85 },
  { name: 'React / Web frontend', level: 78 },
  { name: 'Linux / Docker / CI', level: 75 },
  { name: 'Git / architettura software', level: 85 },
];

export const devProjects = [
  {
    slug: 'double-oled',
    title: 'Double OLED',
    desc: 'Monitor hardware da scrivania: un ESP32 riceve via Wi-Fi CPU, GPU, RAM e uptime dal PC e li mostra su due SSD1306; due fader regolano il volume.',
    tags: ['C++', 'ESP32', 'Wi-Fi', 'I²C'],
    link: '#proto',
  },
  {
    slug: 'portfolio',
    title: 'Questo portfolio',
    desc: 'Sito scroll-driven in TypeScript + three.js: metà terminale, metà CAD, collegati dal modello 3D.',
    tags: ['TypeScript', 'three.js', 'Vite'],
    link: '#top',
  },
  {
    slug: 'iot-dashboard',
    title: 'IoT Dashboard',
    desc: 'Backend Node.js + dashboard web per telemetria in tempo reale da dispositivi custom via MQTT.',
    tags: ['Node.js', 'MQTT', 'WebSocket'],
    link: '#',
  },
  {
    slug: 'cli-tools',
    title: 'Dev CLI Toolkit',
    desc: 'Raccolta di tool da riga di comando per automatizzare build, deploy e test di firmware.',
    tags: ['Python', 'CLI', 'CI/CD'],
    link: '#',
  },
];

export const protoSkills = [
  { name: 'CAD parametrico', desc: 'Fusion 360: modellazione parametrica, assiemi con giunti, vincoli e tavole tecniche.', level: 88 },
  { name: 'Stampa 3D FDM', desc: 'PLA, PETG, TPU. Tolleranze, orientamento, supporti, inserti filettati a caldo.', level: 90 },
  { name: 'Elettronica & PCB', desc: 'Schemi, PCB custom, integrazione di sensori e display OLED su bus I²C/SPI.', level: 75 },
  { name: 'Prototipazione rapida', desc: 'Iterazioni veloci: dallo schizzo al prototipo funzionante in pochi giorni.', level: 85 },
  { name: 'Design for Manufacturing', desc: 'Pezzi pensati per essere stampati, assemblati e riparati senza sorprese.', level: 78 },
  { name: 'CAM & finitura', desc: 'Percorsi utensile, post-processing, levigatura e verniciatura dei pezzi.', level: 65 },
];

// Fasi del viewer 3D: `from`/`to` sono la frazione di scroll della sezione, `oled` appare sul display 0x3D.
export const protoSteps = [
  { from: 0.0, to: 0.17, oled: 'CONCEPT', tag: '01 // CONCEPT', title: 'Double OLED', text: 'Un monitor hardware da scrivania: due display OLED con lo stato del PC in tempo reale, più due fader per il volume e una manopola. Tutto via Wi-Fi.' },
  { from: 0.17, to: 0.4, oled: 'CAD', tag: '02 // CAD PARAMETRICO', title: 'Vista esplosa', text: 'Case a console in Fusion 360: base, fianchi, fronte inclinato con due finestre OLED, piano con asole per i fader. Passa il mouse sui pezzi.' },
  { from: 0.4, to: 0.62, oled: 'BLUEPRINT', tag: '03 // BLUEPRINT', title: 'Tolleranze & geometria', text: 'Wireframe per verificare interferenze e giochi: finestre OLED, corsa dei fader, viti M2/M3 a brugola.' },
  { from: 0.62, to: 0.82, oled: 'PRINT', tag: '04 // STAMPA & FIRMWARE', title: 'Dal file al pezzo', text: 'Stampa FDM in PLA bianco, cablaggio I²C (0x3C e 0x3D sullo stesso bus) e flash del firmware ESP32.' },
  { from: 0.82, to: 1.01, oled: 'LIVE', tag: '05 // SOFTWARE ⇄ HARDWARE', title: 'Le due metà si incontrano', text: 'PC connesso: RAM, uptime, CPU e GPU in diretta sui due OLED. Lo scroll muove i fader, che sul dispositivo reale regolano il volume del PC. Il codice della prima metà, dentro l\'oggetto della seconda.' },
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
