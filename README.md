# Glava — landing strana

Statična strana za potencijalne klijente proizvoda Glava, organizera sa AI-jem za advokatske kancelarije u Srbiji. Dva jezika: srpski (latinica) i engleski. Objavljuje se preko GitHub Pages iz grane `main`.

- `index.html` — sadržaj na srpskom (latinica); svaki tekst ima ključ `data-i18n`;
- `i18n.js` — engleski tekstovi po istim ključevima;
- `data.js` — podaci za interaktivne primere, tabela poređenja (`ROWS`, `COLS`), izvori (`SOURCES`) i adresa za prijave (`MAIL`);
- `app.js` — ponašanje strane, bez spoljnih biblioteka;
- `style.css`, `fonts.css`, `fonts/` — izgled i lokalni fontovi (OFL);
- `img/` — snimci ekrana iz demo instalacije sa izmišljenim podacima.

Jezik se bira dugmetom SR / EN, parametrom `?lang=en` ili prema jeziku pregledača.

Obrazac za prijavu ništa ne šalje sam: priprema poruku i otvara program za e-poštu posetioca.

Podaci o drugim proizvodima u tabeli poređenja: stanje na dan 07.11.2026, prema javnim izvorima. Pri izmeni funkcija proizvoda uskladiti tekstove u `index.html` i `i18n.js`.

Lokalni pregled:

```bash
python3 -m http.server 8047
```
