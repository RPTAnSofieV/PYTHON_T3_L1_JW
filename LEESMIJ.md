# Online Python-toets – handleiding voor de leerkracht

## Wat zit er in deze map?

| Bestand | Wat | Aanpassen? |
|---|---|---|
| `index.html` | De pagina zelf (structuur) | Normaal niet |
| `css/stijl.css` | De opmaak (kleuren, lettertypes, indeling) | Alleen voor de look |
| `js/instellingen.js` | Titel, **startcode**, hoofding van de pdf, leerplandoelen | **Ja** |
| `js/vragen.js` | **Alle opdrachten** met opgave, voorbeeld, eisen en tests | **Ja** |
| `js/verbeteren.js` | De automatische verbetering (Python) | Normaal niet |
| `js/app.js` | De werking van de pagina en de pdf | Normaal niet |
| `js/afbeeldingen.js` | Logo en GEEN AI-figuur voor de pdf | Normaal niet |

Open `index.html` in Chrome of Edge om de toets te gebruiken. Er is internet nodig,
want Python (Pyodide) en de pdf-maker (jsPDF) worden online geladen.
Je kan de map ook op een website of in SharePoint zetten.

## De startcode veranderen

Open `js/instellingen.js` en pas deze regel aan:

```js
startcode: "SUCCES2026",
```

Hoofdletters en spaties maken voor de leerling niet uit.
Let op: wie de broncode van de pagina opent, kan de code zien.

## Een nieuwe opdracht toevoegen

1. Open `js/vragen.js` in Kladblok, Visual Studio Code of Thonny.
2. Onderaan staat een voorbeeldblok (opdracht 7, als commentaar). Kopieer het.
3. Zet een **komma** na de `}` van de laatste opdracht en plak het blok eronder, vóór `];`.
4. Geef de opdracht een **nieuw id** dat nog niet bestaat.
5. Pas de velden aan:

| Veld | Betekenis |
|---|---|
| `id` | Uniek nummer. Verander een bestaand id nooit: het werk van leerlingen wordt per id bewaard. |
| `bestand` | Naam van het Python-bestand, bv. `"korting.py"` |
| `titel` | Titel in het overzicht |
| `punten` | Totaal van de opdracht |
| `opgave` | De opdrachttekst |
| `voorbeeld` | Lijst van regels: `["vraag ", "antwoord"]` voor invoer, `"tekst"` voor uitvoer |
| `eisen` | Wat de leerling ziet: `["7.1", "tekst", punten]` |
| `startcode` | Code die al klaarstaat (bv. bij een foutenopdracht), anders `""` |
| `invoer` | Wat al in het vak Invoer staat, regels gescheiden door `\n` |
| `tests` | Hoe de computer verbetert (zie hieronder) |

6. Sla op en herlaad de pagina. Klopt er iets niet (bv. de punten tellen niet op),
   dan verschijnt er een **rode melding** bovenaan en kan niemand starten.

De nummering (1, 2, 3 …), het totaal van de toets en de omrekening naar /20
gebeuren automatisch.

### Bestaande opdrachten gaan niet verloren

- Elke opdracht staat in een eigen blok. Een nieuwe opdracht verandert niets aan de andere.
- Het werk van de leerlingen wordt per `id` bewaard. Voeg je een opdracht toe
  terwijl leerlingen al bezig zijn, dan blijft hun code staan.
- Verander de `opslagnaam` in `instellingen.js` alleen als je een **nieuwe toets**
  maakt op basis van dit project. Zo raakt het werk van twee toetsen niet door elkaar.
- Maak een kopie van de map voor je grote wijzigingen doet.

## Soorten tests

Elke test heeft `nr`, `label` (komt op de pdf), `punten` en `soort`.
Leerlingen zien de tests niet. Gebruik **andere invoer dan in het voorbeeld**,
zodat leerlingen het antwoord niet gewoon kunnen printen.

| `soort` | Controleert | Extra velden |
|---|---|---|
| `input` | Antwoorden met `input()` in variabelen (ook `int(input())`) | `aantal`, `betekenisvol: true` (geen namen als x of a), `metVraag: true` |
| `vraag` | Vraag bij input() met een spatie op het einde | `aantal` |
| `gebruikt` | Er wordt `"plus"`, `"komma"` of `"fstring"` gebruikt in print | `wat` |
| `uitvoer` | Uitvoer is exact gelijk aan de verwachte regels | `invoer`, `verwacht`, optioneel `met: "plus"` |
| `regels` | Bepaalde regels komen voor in de uitvoer (punten per regel) | `invoer`, `regels` |
| `rand` | Eerste en laatste regel bestaan uit één teken (bv. `*`) | `invoer`, `teken` |
| `woorden` | Alle ingevoerde woorden komen in de uitvoer, minstens x regels | `invoer`, `minRegels` |
| `netjes` | Geen dubbele spaties, antwoorden plakken niet aan woorden | `invoer`, `minRegels` |
| `printzin` | Een print van een bepaalde soort geeft de juiste zin (half als de zin fout is) | `wat`, `invoer`, `verwacht` |
| `commentaar` | Commentaarregel met een van de woorden (half zonder die woorden) | `woorden` |
| `regex` | Een patroon staat in de code (voor foutenopdrachten) | `patronen`, optioneel `ofUitvoer: {invoer, verwacht}` |
| `info` | Geen punten: toont de uitvoer als die fout is | `invoer`, `verwacht` |

Voorbeeld:

```js
{ nr: "7.2", label: "uitvoer exact zoals het voorbeeld", punten: 2,
  soort: "uitvoer", invoer: ["sjaal"], verwacht: ["Vandaag 20% korting op sjaal!"] }
```

Een opdracht kleurt groen in het overzicht als de leerling op alle tests de volle punten haalt.

## Een nieuwe toets maken op basis van dit project

1. Kopieer de hele map.
2. Pas `instellingen.js` aan: titel, hoofding, startcode, pdfNaam en **een nieuwe opslagnaam**.
3. Vervang de opdrachten in `vragen.js`.
