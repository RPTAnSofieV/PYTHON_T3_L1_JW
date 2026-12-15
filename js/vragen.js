/* =====================================================================
   DE OPDRACHTEN VAN DE TOETS
   ---------------------------------------------------------------------
   Elke opdracht staat tussen { en }. Een nieuwe opdracht voeg je toe
   door onderaan een blok te kopiëren, een nieuw id te geven en de
   velden aan te passen. Zie LEESMIJ.md voor alle mogelijkheden.

   Belangrijk:
   - Geef elke opdracht een eigen id en verander een bestaand id nooit:
     het werk van de leerlingen wordt per id bewaard.
   - De punten van "eisen" en van "tests" moeten samen gelijk zijn aan
     "punten". Klopt dat niet, dan toont de pagina een rode melding.
   ===================================================================== */
window.VRAGEN = [

  /* ---------------------------------------------------------------- 1 */
  {
    id: 1,
    bestand: "begroeting.py",
    titel: "Welkom in de webshop",
    punten: 4,
    opgave: "Een webshop wil elke klant persoonlijk begroeten. Schrijf een programma dat de voornaam van de klant vraagt en hem of haar daarna welkom heet.",
    // Voorbeeld: ["vraag", "wat de gebruiker typt"] of "een regel uitvoer"
    voorbeeld: [["Wat is je voornaam? ", "Noor"], "Hallo Noor, welkom in onze webshop!"],
    // Wat de leerling ziet als beoordelingscriteria: [nummer, tekst, punten]
    eisen: [
      ["1.1", "Vraag de voornaam met input() en bewaar het antwoord in een variabele met een betekenisvolle naam.", 1],
      ["1.2", "Stel een duidelijke vraag en zet een spatie na het vraagteken.", 1],
      ["1.3", "Toon de begroeting met +.", 1],
      ["1.4", "Zorg dat de uitvoer exact overeenkomt met het voorbeeld, met alle spaties en leestekens.", 1]
    ],
    startcode: "",     // code die al in het vak staat (leeg = leeg vak)
    invoer: "Noor",    // wat al in het vak Invoer staat
    // Hoe de computer verbetert (de leerling ziet dit niet)
    tests: [
      { nr: "1.1", label: "input() in een variabele met een betekenisvolle naam", punten: 1, soort: "input", aantal: 1, betekenisvol: true },
      { nr: "1.2", label: "duidelijke vraag met een spatie na het vraagteken", punten: 1, soort: "vraag", aantal: 1 },
      { nr: "1.3", label: "begroeting met +", punten: 1, soort: "gebruikt", wat: "plus" },
      { nr: "1.4", label: "uitvoer exact zoals het voorbeeld", punten: 1, soort: "uitvoer", invoer: ["Lina"], verwacht: ["Hallo Lina, welkom in onze webshop!"] }
    ]
  },

  /* ---------------------------------------------------------------- 2 */
  {
    id: 2,
    bestand: "fouten.py",
    titel: "Fouten in de bestelling",
    punten: 6,
    opgave: "Het bestelprogramma hieronder bevat zes fouten. Verbeter ze, zodat het programma werkt zoals in het voorbeeld. Tip: voer je programma na elke verbetering opnieuw uit en lees de foutmelding.",
    voorbeeld: [["Wat is je naam? ", "Noor"], ["Welk product wil je kopen? ", "laptop"], ["In welke winkel koop je het? ", "Tech Store"], "Hallo Noor", "Je koopt een laptop", "Je winkel is Tech Store"],
    eisen: [
      ["2.1", "Verbeter de zes fouten. Je krijgt 1 punt per verbeterde fout.", 6]
    ],
    startcode:
`naam = input"Wat is je naam? "
product = input(Welk product wil je kopen?)
winkel input("In welke winkel koop je het? ")
print("Hallo" + naam)
print("Je koopt een " product)
print("Je winkel is " + Winkel)
`,
    invoer: "Noor\nlaptop\nTech Store",
    // Bij "regex" krijgt de leerling het punt als het patroon in de code staat,
    // of als het hele programma de verwachte uitvoer geeft (ofUitvoer).
    tests: (() => {
      const ok = { invoer: ["Sam", "smartphone", "Elektro Gent"], verwacht: ["Hallo Sam", "Je koopt een smartphone", "Je winkel is Elektro Gent"] };
      return [
        { nr: "2.1.1", label: "fout 1: haakjes rond de vraag bij naam", punten: 1, soort: "regex", ofUitvoer: ok,
          patronen: [String.raw`naam\s*=\s*input\s*\(\s*"Wat is je naam\?\s*"\s*\)`] },
        { nr: "2.1.2", label: "fout 2: aanhalingstekens rond de vraag bij product", punten: 1, soort: "regex", ofUitvoer: ok,
          patronen: [String.raw`product\s*=\s*input\s*\(\s*"Welk product wil je kopen\?\s*"\s*\)`] },
        { nr: "2.1.3", label: "fout 3: =-teken bij winkel", punten: 1, soort: "regex", ofUitvoer: ok,
          patronen: [String.raw`winkel\s*=\s*input\s*\(`] },
        { nr: "2.1.4", label: "fout 4: spatie na Hallo", punten: 1, soort: "regex", ofUitvoer: ok,
          patronen: [String.raw`print\s*\(\s*"Hallo "\s*\+\s*naam\s*\)`, String.raw`print\s*\(\s*"Hallo"\s*,\s*naam\s*\)`, String.raw`print\s*\(\s*f"Hallo \{naam\}"\s*\)`] },
        { nr: "2.1.5", label: "fout 5: + (of komma) tussen tekst en product", punten: 1, soort: "regex", ofUitvoer: ok,
          patronen: [String.raw`"Je koopt een "\s*\+\s*product`, String.raw`"Je koopt een"\s*,\s*product`, String.raw`f"Je koopt een \{product\}"`] },
        { nr: "2.1.6", label: "fout 6: winkel met een kleine letter", punten: 1, soort: "regex", ofUitvoer: ok,
          patronen: [String.raw`"Je winkel is "\s*\+\s*winkel\s*\)`, String.raw`"Je winkel is"\s*,\s*winkel\s*\)`, String.raw`f"Je winkel is \{winkel\}"`] },
        { nr: "", label: "Volledige test (Sam, smartphone, Elektro Gent)", punten: 0, soort: "info", invoer: ok.invoer, verwacht: ok.verwacht }
      ];
    })()
  },

  /* ---------------------------------------------------------------- 3 */
  {
    id: 3,
    bestand: "drie_manieren.py",
    titel: "Drie manieren",
    punten: 7,
    opgave: "Schrijf een programma dat vraagt naar het favoriete bedrijf van de gebruiker en wat dat bedrijf verkoopt. Toon daarna dezelfde zin drie keer: eerst met komma’s, dan met +, dan met een f-string.",
    voorbeeld: [["Wat is je favoriete bedrijf? ", "Colruyt"], ["Wat verkoopt dat bedrijf? ", "voeding"],
      "Mijn favoriete bedrijf is Colruyt en het verkoopt voeding.",
      "Mijn favoriete bedrijf is Colruyt en het verkoopt voeding.",
      "Mijn favoriete bedrijf is Colruyt en het verkoopt voeding."],
    eisen: [
      ["3.1", "Vraag het favoriete bedrijf en wat het verkoopt, en bewaar elk antwoord in een variabele.", 1],
      ["3.2", "Toon de zin met komma’s.", 2],
      ["3.3", "Toon de zin met +.", 2],
      ["3.4", "Toon de zin met een f-string.", 2]
    ],
    startcode: "",
    invoer: "Colruyt\nvoeding",
    tests: [
      { nr: "3.1", label: "twee vragen, elk antwoord in een variabele", punten: 1, soort: "input", aantal: 2 },
      { nr: "3.2", label: "zin met komma’s", punten: 2, soort: "printzin", wat: "komma", invoer: ["Lego", "speelgoed"], verwacht: "Mijn favoriete bedrijf is Lego en het verkoopt speelgoed." },
      { nr: "3.3", label: "zin met +", punten: 2, soort: "printzin", wat: "plus", invoer: ["Lego", "speelgoed"], verwacht: "Mijn favoriete bedrijf is Lego en het verkoopt speelgoed." },
      { nr: "3.4", label: "zin met een f-string", punten: 2, soort: "printzin", wat: "fstring", invoer: ["Lego", "speelgoed"], verwacht: "Mijn favoriete bedrijf is Lego en het verkoopt speelgoed." }
    ]
  },

  /* ---------------------------------------------------------------- 4 */
  {
    id: 4,
    bestand: "visitekaartje.py",
    titel: "Een zakelijk visitekaartje",
    punten: 5,
    opgave: "Schrijf een programma dat vier vragen stelt: voornaam, achternaam, bedrijf en functie. Toon daarna een zakelijk visitekaartje zoals in het voorbeeld.",
    voorbeeld: [["Wat is je voornaam? ", "Noor"], ["Wat is je achternaam? ", "Peeters"], ["Bij welk bedrijf werk je? ", "Peeters & Co"], ["Wat is je functie? ", "zaakvoerder"],
      "**************************", "Naam: Noor Peeters", "Bedrijf: Peeters & Co", "Functie: zaakvoerder", "**************************"],
    eisen: [
      ["4.1", "Stel de vier vragen en bewaar elk antwoord in een eigen variabele.", 2],
      ["4.2", "Toon een lijn sterretjes boven en onder het kaartje.", 1],
      ["4.3", "Toon voornaam en achternaam op één regel, met een spatie ertussen.", 1],
      ["4.4", "Toon het bedrijf en de functie, telkens met het juiste woord ervoor.", 1]
    ],
    startcode: "",
    invoer: "Noor\nPeeters\nPeeters & Co\nzaakvoerder",
    tests: [
      { nr: "4.1", label: "vier vragen, elk antwoord in een eigen variabele", punten: 2, soort: "input", aantal: 4 },
      { nr: "4.2", label: "lijn sterretjes boven en onder", punten: 1, soort: "rand", teken: "*", invoer: ["Lina", "Maes", "Bakkerij Maes", "verkoopster"] },
      { nr: "4.3", label: "Naam: voornaam achternaam", punten: 1, soort: "regels", invoer: ["Lina", "Maes", "Bakkerij Maes", "verkoopster"], regels: ["Naam: Lina Maes"] },
      { nr: "4.4", label: "Bedrijf: … en Functie: …", punten: 1, soort: "regels", invoer: ["Lina", "Maes", "Bakkerij Maes", "verkoopster"], regels: ["Bedrijf: Bakkerij Maes", "Functie: verkoopster"] }
    ]
  },

  /* ---------------------------------------------------------------- 5 */
  {
    id: 5,
    bestand: "kassa.py",
    titel: "Rekent de kassa?",
    punten: 4,
    opgave: "Een winkel wil weten hoeveel stuks hij in twee dagen verkocht. Schrijf een programma dat vraagt hoeveel stuks er vandaag verkocht zijn en dat aantal daarna twee keer na elkaar toont met +.",
    voorbeeld: [["Hoeveel stuks verkocht je vandaag? ", "15"], "1515"],
    eisen: [
      ["5.1", "Vraag het aantal verkochte stuks en bewaar het antwoord in een variabele.", 1],
      ["5.2", "Toon het aantal twee keer na elkaar met +, zodat de uitvoer 1515 is.", 1],
      ["5.3", "Leg onderaan in een commentaarregel (#) uit waarom er geen 30 verschijnt.", 2]
    ],
    startcode: "",
    invoer: "15",
    tests: [
      { nr: "5.1", label: "aantal vragen en bewaren", punten: 1, soort: "input", aantal: 1 },
      { nr: "5.2", label: "aantal twee keer na elkaar met +", punten: 1, soort: "uitvoer", invoer: ["17"], verwacht: ["1717"], met: "plus" },
      { nr: "5.3", label: "uitleg in een commentaarregel", punten: 2, soort: "commentaar", woorden: [String.raw`\bstr\b`, "string", "tekst"] }
    ]
  },

  /* ---------------------------------------------------------------- 6 */
  {
    id: 6,
    bestand: "reclame.py",
    titel: "Een reclameboodschap",
    punten: 6,
    opgave: "Een winkel wil reclame maken. Schrijf een programma dat vier vragen stelt: de naam van de winkel, een product, een stad en een prijs. Toon daarna een reclameboodschap van minstens drie zinnen waarin alle antwoorden voorkomen.",
    voorbeeld: [["Geef de naam van een winkel: ", "Bakkerij Jonas"], ["Geef een product: ", "croissants"], ["Geef een stad: ", "Tielt"], ["Geef een prijs in euro: ", "2"],
      "Nieuw bij Bakkerij Jonas in Tielt!", "Koop nu onze croissants voor maar 2 euro.", "Bakkerij Jonas: lekker en voordelig!"],
    eisen: [
      ["6.1", "Stel de vier vragen duidelijk en bewaar elk antwoord in een variabele.", 2],
      ["6.2", "Gebruik minstens één f-string.", 2],
      ["6.3", "Toon minstens drie zinnen waarin alle antwoorden voorkomen, met correcte spaties en leestekens.", 2]
    ],
    startcode: "",
    invoer: "Bakkerij Jonas\ncroissants\nTielt\n2",
    tests: [
      { nr: "6.1", label: "vier duidelijke vragen, elk antwoord in een variabele", punten: 2, soort: "input", aantal: 4, metVraag: true },
      { nr: "6.2", label: "minstens één f-string", punten: 2, soort: "gebruikt", wat: "fstring" },
      { nr: "6.3a", label: "minstens drie zinnen met alle antwoorden", punten: 1, soort: "woorden", invoer: ["Fietsplus", "helmen", "Brugge", "45"], minRegels: 3 },
      { nr: "6.3b", label: "correcte spaties en leestekens", punten: 1, soort: "netjes", invoer: ["Fietsplus", "helmen", "Brugge", "45"], minRegels: 3 }
    ]
  }

  /* ----------------------------------------------------------------
     NIEUWE OPDRACHT? Zet een komma na de } hierboven en plak dit blok
     eronder (zonder de commentaarregels met de streepjes) en pas alles aan.

  {
    id: 7,
    bestand: "korting.py",
    titel: "Korting berekenen",
    punten: 3,
    opgave: "Schrijf een programma dat de naam van een product vraagt en meldt dat er korting is.",
    voorbeeld: [["Welk product? ", "jas"], "Vandaag 20% korting op jas!"],
    eisen: [
      ["7.1", "Vraag het product en bewaar het in een variabele.", 1],
      ["7.2", "Toon de zin exact zoals in het voorbeeld.", 2]
    ],
    startcode: "",
    invoer: "jas",
    tests: [
      { nr: "7.1", label: "product vragen en bewaren", punten: 1, soort: "input", aantal: 1 },
      { nr: "7.2", label: "uitvoer exact zoals het voorbeeld", punten: 2, soort: "uitvoer", invoer: ["sjaal"], verwacht: ["Vandaag 20% korting op sjaal!"] }
    ]
  }
  ---------------------------------------------------------------- */
];
