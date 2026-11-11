export function createAboutPage(homeHtml) {
  const content = `<main>
        <h1>O projektu</h1>
        <p>9A Radio škola neovisna je učilica za pripremu radioamaterskog ispita A i P razreda.</p>
        <h2>Kako učiti?</h2>
        <p>U učenju i vježbanju nakon odgovora vidiš točan odgovor i dostupno objašnjenje. Pitanja možeš odabrati po području i ponavljati pogrešne odgovore.</p>
        <p>Probni ispit rješava se na vrijeme. Rezultat možeš pregledati nakon svakog područja i na kraju ispita.</p>
        <h2>Ispitni materijali</h2>
        <p>Pitanja, ponuđeni odgovori i oznake točnih odgovora potječu iz ispitnih materijala Hrvatskog radioamaterskog saveza. Objašnjenja upućuju na HRS-ove i druge stručne izvore.</p>
        <p><a href="https://www.hamradio.hr/kako-postati-radioamater/" target="_blank" rel="noopener noreferrer">Službene ispitne informacije i materijali HRS-a</a></p>
        <p>9A Radio škola entuzijastički je projekt za pomoć pri učenju. Nije službena aplikacija HRS-a i nije povezana s Hrvatskim radioamaterskim savezom.</p>
      </main>`;
  return homeHtml
    .replace(
      /<title>[^<]*<\/title>/,
      "<title>O projektu | 9A Radio škola</title>",
    )
    .replace(
      /(<meta\s+name="description"\s+content=")[^"]*(")/,
      "$1Saznaj više o 9A Radio školi, izvorima ispitnih pitanja i pripremi za radioamaterski ispit.$2",
    )
    .replace(
      /<div id="app">[\s\S]*?<\/div>/,
      `<div id="app">\n      ${content}\n    </div>`,
    );
}
