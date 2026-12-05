/* Page data. Every text pair is [srpski, English]. */
window.GLAVA_DATA = (function () {
  'use strict';

  /* strings used only by scripts */
  var D = {
    reading: ['Glava čita spise…', 'Glava is reading the file…'],
    verified: ['citat potvrđen u tekstu', 'quote confirmed in the text'],
    src: ['Presuda P 1234/2026 · strana 1', 'Judgment P 1234/2026 · page 1'],
    dropped: ['Obrisano pre prikaza', 'Removed before display'],
    allowed: ['dozvoljen', 'allowed'],
    blocked: ['blokiran', 'blocked'],
    routerOut: ['Zahtev klase „{c}“ sme da ode na {n} od 4 modela.', 'A request of class “{c}” may go to {n} of 4 models.'],
    whyLocal: ['strogo poverljivo ide samo lokalnim modelima', 'strictly confidential goes to local models only'],
    whyZdr: ['nedostaje nulto zadržavanje podataka', 'zero data retention is missing'],
    whyDpa: ['nedostaju DPA i zabrana obuke', 'a DPA and a training ban are missing'],
    whyDpaZdr: ['nedostaju DPA, zabrana obuke i nulto zadržavanje', 'a DPA, a training ban and zero retention are missing'],
    dlServed: ['Dostava presude', 'Judgment served'],
    dlStart: ['Rok počinje da teče', 'The period starts to run'],
    dlStartNote: ['dan dostave se ne računa', 'the day of service is not counted'],
    dlLast: ['Petnaesti dan', 'Fifteenth day'],
    dlEnd: ['Rok ističe', 'The deadline expires'],
    dlMoved: ['pomereno na prvi naredni radni dan', 'moved to the next working day'],
    dlSame: ['radni dan, bez pomeranja', 'a working day, no shift'],
    feature: ['Funkcija', 'Feature'],
    notFound: ['nije pronađeno u javnim izvorima', 'not found in public sources'],
    source: ['Izvor', 'Source'],
    score: ['Od {t} funkcija — Glava: {a} da, {a2} delimično · {name}: {b} da, {b2} delimično. Oznaka „—“ znači da funkcija nije pronađena u javnim izvorima, a ne da ne postoji.', 'Out of {t} features — Glava: {a} yes, {a2} partial · {name}: {b} yes, {b2} partial. “—” means the feature was not found in public sources, not that it does not exist.'],
    fullShow: ['Prikaži celu tabelu: svih 9 proizvoda', 'Show the full table: all 9 products'],
    fullHide: ['Sakrij celu tabelu', 'Hide the full table'],
    thisProduct: ['ovaj proizvod', 'this product'],
    copied: ['Kopirano', 'Copied'],
    copy: ['Kopiraj tekst', 'Copy text'],
    mailSubject: ['Prijava za probni pristup — Glava', 'Trial access request — Glava'],
    mBar: ['Advokatska komora', 'Bar association'],
    mName: ['Ime i prezime', 'Full name'],
    mFirm: ['Kancelarija', 'Law office'],
    mEmail: ['E-pošta', 'E-mail'],
    mPhone: ['Telefon', 'Phone'],
    mSize: ['Broj advokata', 'Number of lawyers'],
    mMode: ['Podaci', 'Data location'],
    mMsg: ['Poruka', 'Message'],
    mode_server: ['na serveru kancelarije', 'on the office server'],
    mode_cloud: ['u oblaku', 'in the cloud'],
    mode_unsure: ['nismo sigurni', 'not sure yet'],
    enlarge: ['Uvećaj snimak', 'Enlarge screenshot']
  };
  var ST = { y: ['✓ da', '✓ yes'], p: ['delimično', 'partial'], n: ['ne', 'no'], u: ['—', '—'], x: ['bez AI', 'no AI'] };
  var CLASSES = [['Javno', 'Public'], ['Interno', 'Internal'], ['Poverljivo', 'Confidential'], ['Strogo poverljivo', 'Strictly confidential']];
  var DAYS = {
    sre: ['sreda', 'Wednesday'], cet: ['četvrtak', 'Thursday'], pet: ['petak', 'Friday'],
    sub: ['subota', 'Saturday'], pon: ['ponedeljak', 'Monday']
  };

  /* hero demo: s = id of the quoted passage in the document; drop = claim removed by the citation check */
  var DEMO = [
    { q: ['Koji je rok za žalbu?', 'What is the deadline for an appeal?'], claims: [
      { t: ['Protiv presude je dozvoljena žalba u roku od 15 dana od dana prijema pismenog otpravka.', 'An appeal against the judgment is allowed within 15 days of receipt of the written copy.'], s: 's3' },
      { t: ['Žalba se podnosi Višem sudu u Šapcu, preko suda koji je doneo presudu.', 'The appeal is filed with the Higher Court in Šabac, through the court that rendered the judgment.'], s: 's4' },
      { t: ['Rok za žalbu ističe 08.01.2027.', 'The appeal deadline expires on 8 January 2027.'],
        drop: ['Datuma dostave nema u spisima. Tvrdnja bez potvrđenog citata se briše, a rok računa kalkulator kada unesete datum dostave.', 'The date of service is not in the file. A claim without a confirmed quote is removed, and the calculator computes the deadline once you enter the date of service.'] }
    ] },
    { q: ['Šta je sud dosudio?', 'What did the court award?'], claims: [
      { t: ['Tužbeni zahtev tužioca je usvojen.', 'The plaintiff’s claim is upheld.'], s: 's0' },
      { t: ['Tuženi je obavezan da isplati 240.000,00 dinara sa zakonskom zateznom kamatom od 15.03.2026. do isplate.', 'The defendant must pay RSD 240,000.00 with statutory default interest from 15 March 2026 until payment.'], s: 's1' }
    ] },
    { q: ['Ko snosi troškove postupka?', 'Who bears the costs of the proceedings?'], claims: [
      { t: ['Tuženi je obavezan da tužiocu naknadi troškove parničnog postupka od 58.500,00 dinara, u roku od 15 dana.', 'The defendant must reimburse the plaintiff’s litigation costs of RSD 58,500.00 within 15 days.'], s: 's2' },
      { t: ['Tuženi je troškove već platio.', 'The defendant has already paid the costs.'],
        drop: ['U dokumentima predmeta nema citata koji to potvrđuje — tvrdnja je obrisana.', 'No quote in the matter documents confirms this — the claim is removed.'] }
    ] }
  ];

  /* deadline demo: appeal against a judgment, 15 days; the last day moves to the next working day */
  var DEADLINES = [
    { served: ['23.12.2026.', 'sre'], start: ['24.12.2026.', 'cet'], last: ['07.01.2027.', 'cet'], end: ['08.01.2027.', 'pet'],
      why: ['Božić — neradni dan', 'Orthodox Christmas — a non-working day'] },
    { served: ['20.11.2026.', 'pet'], start: ['21.11.2026.', 'sub'], last: ['05.12.2026.', 'sub'], end: ['07.12.2026.', 'pon'],
      why: ['subota — neradni dan', 'Saturday — a non-working day'] },
    { served: ['12.11.2026.', 'cet'], start: ['13.11.2026.', 'pet'], last: ['27.11.2026.', 'pet'], end: ['27.11.2026.', 'pet'], why: null }
  ];

  /* comparison. Status: y yes, p partial, n no, u not found, x no AI.
     Cell: [status, note [sr, en] | '', [source numbers], searchSnippetFlag] */
  var S = ['srpski', 'Serbian'];
  var COLS = [
    { name: 'Glava', sub: D.thisProduct },
    { name: 'Paragraf Lex + AI', sub: ['pravna baza, Novi Sad', 'legal database, Novi Sad'], g: 'rs' },
    { name: 'Pametni Advokat', sub: ['organizer + AI, Leskovac', 'organizer + AI, Leskovac'], g: 'rs' },
    { name: 'Kruna AI', sub: ['organizer + AI, Podgorica', 'organizer + AI, Podgorica'], g: 'rs' },
    { name: 'LEXA', sub: ['program za kancelarije, Niš', 'office software, Niš'], g: 'rs' },
    { name: 'PravoVreme', sub: ['elektronski rokovnik', 'electronic diary'], g: 'rs' },
    { name: 'Casely', sub: ['program za kancelarije', 'office software'], g: 'rs' },
    { name: 'Clio', sub: ['svetski standard, Kanada', 'global standard, Canada'], g: 'w' },
    { name: 'Harvey', sub: ['legal AI, SAD', 'legal AI, USA'], g: 'w' }
  ];
  var ROWS = [
    { g: ['Šta Glava radi', 'What Glava does'] },
    { l: ['Upisnik stranaka, delovodnik, predmeti', 'Client register, correspondence log, matters'], c: [['y'], ['p', ['e-Delovodnik u proizvodu Kancelarko', 'e-Delovodnik in the Kancelarko product'], [16]], ['p', ['predmeti', 'matters'], [1]], ['p', ['predmeti, klijenti', 'matters, clients'], [5]], ['p', ['predmeti, arhiva akata', 'matters, archive of acts'], [12]], ['p', ['predmeti', 'matters'], [13]], ['p', '', [14]], ['p', ['predmeti (matters)', 'matters'], [24]], ['u', '', [27]]] },
    { l: ['Provera sukoba interesa', 'Conflict-of-interest check'], c: [['y'], ['u'], ['u', '', [1]], ['u', '', [5]], ['u', '', [10]], ['u'], ['y', '', [14]], ['y', '', [19], 1], ['u']] },
    { l: ['Kalendar, podsetnici, jutarnji pregled', 'Calendar, reminders, morning digest'], c: [['y'], ['u'], ['p', ['kalendar, jutarnji pregled', 'calendar, morning digest'], [1]], ['p', ['podsetnici', 'reminders'], [5, 8]], ['p', ['podsetnici mejlom', 'e-mail reminders'], [11]], ['y', '', [13]], ['p', '', [14]], ['p', '', [20], 1], ['u']] },
    { l: ['Kalkulatori rokova, advokatske tarife, taksi; troškovnik', 'Calculators: deadlines, attorney tariff, court fees; cost sheet'], c: [['y'], ['u'], ['p', ['advokatska tarifa', 'attorney tariff'], [1]], ['p', ['advokatska tarifa', 'attorney tariff'], [3]], ['p', ['tarifa; rokovi se unose ručno', 'tariff; deadlines are entered manually'], [11]], ['u'], ['u'], ['p', ['pravila sudova SAD i Kanade', 'US and Canadian court rules'], [21], 1], ['u']] },
    { l: ['OCR ćirilice i latinice, pretraga', 'OCR in Cyrillic and Latin script, search'], c: [['y'], ['u'], ['u', '', [1]], ['p', ['fotografija dokumenta', 'photo of a document'], [8]], ['p', ['pretraga teksta', 'text search'], [10]], ['u'], ['p', ['pretraga', 'search'], [14]], ['p', ['pretraga teksta, najava', 'text search, announced'], [24]], ['u']] },
    { l: ['Prijemna pošta: otpremanje i mejl kancelarije', 'Inbox: upload and the office mailbox'], c: [['y'], ['u'], ['p', ['AI uvoz iz otpremanja', 'AI import from upload'], [1]], ['u', '', [7]], ['u', '', [10]], ['u'], ['u'], ['y', ['Maildrop, razvrstavanje pošte', 'Maildrop, mail filing'], [22], 1], ['u']] },
    { l: ['AI nad dokumentima predmeta, citat sa brojem strane', 'AI over matter documents, quote with page number'], c: [['y'], ['u', '', [15]], ['p', ['citati na nivou dokumenta', 'document-level quotes'], [2]], ['p', ['citati članova zakona', 'quotes of statute articles'], [6]], ['x'], ['x', ['samo glasovni unos', 'voice input only']], ['x'], ['p', ['nivo citata nije pronađen', 'quote level not found'], [23], 1], ['p', ['Vault, hronologije; citat po strani nije pronađen', 'Vault, timelines; page-level quote not found'], [27]]] },
    { l: ['Model po klasi poverljivosti; lokalni modeli', 'Model by confidentiality class; local models'], c: [['y'], ['u'], ['u', ['koristi OpenAI API', 'uses the OpenAI API'], [2]], ['u', '', [9]], ['x'], ['u'], ['x'], ['u'], ['p', ['više modela u oblaku', 'several cloud models'], [30]]] },
    { l: ['Instalacija kod sebe ili oblak', 'Self-hosted or cloud'], c: [['y'], ['u'], ['u', ['veb', 'web'], [1]], ['u', ['oblak', 'cloud'], [9]], ['u', ['SaaS', 'SaaS'], [10]], ['u'], ['u', '', [14]], ['u', ['AWS', 'AWS'], [18]], ['u', ['Azure', 'Azure'], [28]]] },
    { l: ['Budžeti za AI', 'AI budgets'], c: [['y'], ['p', ['krediti', 'credits'], [15]], ['p', ['kvote', 'quotas'], [2]], ['y', ['kvota, obaveštenje na 80%', 'quota, notice at 80%'], [4]], ['x'], ['p', ['30 obrada dnevno', '30 runs a day'], [13]], ['x'], ['u'], ['u']] },
    { l: ['Rokovi čuvanja, zabrana brisanja, izvoz', 'Retention periods, legal hold, export'], c: [['y'], ['u'], ['u'], ['p', ['čuvanje i izvoz po politici', 'retention and export by policy'], [9]], ['u'], ['u'], ['u'], ['p', ['izvoz CSV', 'CSV export'], [25], 1], ['p', ['politike čuvanja', 'retention policies'], [28]]] },
    { l: ['Dnevnik sa heš-lancem, 2FA', 'Hash-chained journal, 2FA'], c: [['y'], ['u'], ['p', ['istorija izmena; 2FA „u planu“', 'change history; 2FA “planned”'], [1]], ['p', ['SSO', 'SSO'], [9]], ['p', ['dnevnik izmena', 'change log'], [10]], ['u'], ['u'], ['p', ['dnevnik, 2FA', 'log, 2FA'], [18]], ['p', ['audit log, SSO', 'audit log, SSO'], [28]]] },
    { l: ['Interfejs: ćirilica, latinica, engleski, ruski', 'Interface: Cyrillic, Latin, English, Russian'], c: [['y'], ['p', ['srpski; iOS: srpski, bosanski, engleski', 'Serbian; iOS: Serbian, Bosnian, English'], [17]], ['p', S], ['p', ['izdanja za Srbiju i Crnu Goru', 'editions for Serbia and Montenegro'], [3]], ['p', S], ['p', S], ['p', ['srpski, engleski', 'Serbian, English'], [14]], ['u', ['samo prevod pregledača', 'browser translation only'], [26], 1], ['u', '', [29]]] },
    { l: ['Izolacija podataka kancelarije', 'Isolation of office data'], c: [['y', ['zasebna šema baze', 'separate database schema']], ['u'], ['y', ['RLS', 'RLS'], [1]], ['u'], ['u'], ['p', '', [13]], ['u'], ['u'], ['u']] },
    { l: ['Fakturisanje: računi, uplate, vreme', 'Invoicing: invoices, payments, time'], c: [['y'], ['p', ['Kancelarko', 'Kancelarko'], [16]], ['y', '', [1]], ['y', '', [3]], ['y', '', [10]], ['u'], ['y', '', [14]], ['y', '', [24]], ['u']] },
    { g: ['Gde su drugi jači', 'Where others are stronger'] },
    { l: ['Pravna baza i AI asistent za propise', 'Legal database and AI assistant for legislation'], c: [['p', ['bazu pune operater i kancelarija; odgovor sa doslovnim citatom', 'filled by the operator and the office; answers with verbatim quotes']], ['y', '', [15]], ['u'], ['y', '', [6]], ['u'], ['u'], ['u'], ['p', ['vLex', 'vLex'], [32]], ['p', ['Knowledge', 'Knowledge'], [27]]] },
    { l: ['Mobilna aplikacija', 'Mobile app'], c: [['n'], ['y', '', [17]], ['u'], ['p', ['PWA', 'PWA'], [8]], ['n', '', [10]], ['y', '', [13]], ['n', '', [14]], ['y', '', [24]], ['y', '', [31]]] }
  ];
  var SOURCES = [
    ['https://pametniadvokat.rs/'],
    ['https://pametniadvokat.rs/ai-asistent-za-advokate'],
    ['https://kruna.ai/rs'],
    ['https://kruna.ai/rs/cenovnik'],
    ['https://kruna.ai/rs/funkcionalnosti/crm'],
    ['https://kruna.ai/rs/funkcionalnosti/ai-asistent'],
    ['https://kruna.ai/rs/funkcionalnosti/dokumenti'],
    ['https://kruna.ai/rs/mobilna-aplikacija'],
    ['https://kruna.ai/privacy'],
    ['https://lexa-software.com/'],
    ['https://lexa-software.com/funkcionalnosti/rokovi-i-rocista'],
    ['https://lexa-software.com/funkcionalnosti/evidencija-akata'],
    ['https://pravovreme.com/'],
    ['https://caselyapp.com/'],
    ['https://paragraf.rs/paragraf-ai/ai-asistent-pravni-konsultant-m.html'],
    ['https://paragraf.rs/kancelarko/novosti-novo-u-kancelarku.html'],
    ['https://apps.apple.com/ph/app/paragraf-lex/id1131205582', 'https://paragraf.rs/politika-privatnosti-android-app.html'],
    ['https://clio.com/security/'],
    ['https://help.clio.com/hc/articles/41182681954331'],
    ['https://clio.com/features/legal-calendaring-software/'],
    ['https://help.clio.com/hc/en-us/articles/9289840995867'],
    ['https://help.clio.com/hc/en-us/articles/9125239990555'],
    ['https://clio.com/duo'],
    ['https://lawnext.com/2026/10/cliocon-2026-a-quick-wrap-up-of-everything-clio-announced-today-and-its-a-lot.html'],
    ['https://help.clio.com/hc/en-us/articles/50633368921243'],
    ['https://clio.com/en-gb/blog/clio-speaks-your-language/'],
    ['https://harvey.ai/'],
    ['https://harvey.ai/security'],
    ['https://help.harvey.ai/en/articles/9626912-workflow-translation'],
    ['https://harvey.ai/blog/mistral-now-live-in-harvey'],
    ['https://harvey.ai/en-US/blog/top-5-product-releases-of-2025'],
    ['https://lawnext.com/2026/04/clio-work-clios-ai-workspace-is-now-available-to-solo-and-smaller-law-firms-as-a-standalone-product.html']
  ];

  return { D: D, ST: ST, CLASSES: CLASSES, DAYS: DAYS, DEMO: DEMO, DEADLINES: DEADLINES, COLS: COLS, ROWS: ROWS, SOURCES: SOURCES, MAIL: 'aak@jugoexsim.rs' };
})();
