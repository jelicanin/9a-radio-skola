const ordinance = "https://narodne-novine.nn.hr/clanci/sluzbeni/full/2022_12_150_2313.html";
const communicationsActAmendment = "https://narodne-novine.nn.hr/clanci/sluzbeni/2026_04_45_523.html";
const iaruPractice = "https://www.iaru-r1.org/on-the-air/eop/";
const iaruGuide = "https://www.iaru-r1.org/wp-content/uploads/2026/07/IARU-Ethics-and-Operating-Procedures-for-the-Radio-Amateur-4th-Ed-v4.2.0_F.pdf";

export const operatingGuide = {
  title: "Operatorska praksa",
  description: "Od prve radioveze do rada preko repetitora i u inozemstvu. Pročitaj kratke primjere i provjeri što bi napravio u eteru.",
  chapters: [
    {
      id: "prije-odasiljanja",
      title: "Prije odašiljanja",
      lead: "Poslušaj kako drugi radioamateri započinju i završavaju razgovor. Svoj prvi poziv možeš uvježbati izvan etera ili u radioklubu.",
      steps: [
        ["Provjeri dozvolu i postavke.", "Prije rada u eteru provjeri smiješ li koristiti postaju te odgovaraju li frekvencija i snaga tvojoj dozvoli i razredu."],
        ["Pronađi mjesto za svoju vrstu rada.", "U planu opsega potraži dio namijenjen govoru ako želiš razgovarati glasom."],
        ["Poslušaj pa pitaj.", "Ako ne čuješ razgovor, pitaj „Je li ova frekvencija u uporabi?” i navedi svoju pozivnu oznaku. Poslušaj odgovor. Ako ga nema, pitaj još jednom i opet poslušaj. Ako se frekvencija koristi, potraži drugu."],
      ],
      rule: {
        text: "U Hrvatskoj uvjete za uporabu postaje uređuje Pravilnik. Njegov Dodatak 1 navodi opsege i ograničenja za pojedini razred. Plan opsega IARU-a pomaže uskladiti vrste rada među operatorima.",
        links: [
          ["Pravilnik · čl. 12. i 16. te Dodatak 1", ordinance],
          ["IARU Regija 1 · planovi opsega", "https://www.iaru-r1.org/on-the-air/band-plans/"],
          ["IARU · provjera frekvencije, § 12.5.2", `${iaruGuide}#page=45`],
        ],
      },
    },
    {
      id: "prva-veza",
      title: "Prva radijska veza",
      lead: "Za prvu govornu vezu dovoljno je jasno pozvati, prepoznati sugovornika i razmijeniti kratko izvješće o prijmu. Govori razgovijetno i ostavi vremena za odgovor.",
      steps: [
        ["Pozovi ili odgovori.", "Na slobodnoj frekvenciji uputi opći poziv CQ i izgovori svoju pozivnu oznaku. Ako odgovaraš na tuđi CQ, reci pozivnu oznaku postaje koju zoveš, zatim svoju."],
        ["Potvrdi sugovornika i razmijeni izvješće.", "Ako si pozvao CQ, ponovi oznaku postaje kojoj odgovaraš. Reci koliko jasno čuješ govor i kolika je jakost signala. Ako nisi siguran u pozivnu oznaku, zamoli sugovornika da je ponovi."],
        ["Završi vezu i napravi zapis.", "Zahvali na vezi i na kraju izgovori svoju pozivnu oznaku. Ako imaš obvezu vođenja dnevnika, upiši propisane podatke o radu postaje."],
      ],
      example: {
        title: "Kako veza zvuči",
        note: "Primjer za vježbu u paru. Izgovorite zamišljene oznake samo izvan etera.",
        rows: [
          ["Postaja A", "CQ, ovdje [oznaka A]. Slušam."],
          ["Postaja B", "[Oznaka A], ovdje [oznaka B]. Prijam."],
          ["Postaja A", "[Oznaka B], ovdje [oznaka A]. Čujem te pet-osam. Prijam."],
          ["Postaja B", "Hvala, čujem te pet-sedam. Hvala na vezi, [oznaka B]."],
          ["Postaja A", "Hvala na vezi, [oznaka A]."],
        ],
      },
      terms: [
        ["CQ", "Opći poziv bilo kojoj postaji."],
        ["QSO", "Radijska veza između postaja."],
        ["RS", "Čitljivost govora (R, od 1 do 5) i jakost signala (S, od 1 do 9). Izvješće 57 znači čitljivost 5 i jakost 7."],
        ["UTC", "Koordinirano svjetsko vrijeme. U dnevnik se vremena početka i završetka upisuju prema UTC-u."],
      ],
      rule: {
        text: "U Hrvatskoj postaja navodi svoju pozivnu oznaku na početku i kraju svake veze. Nositelj dozvole vodi dnevnik pri radu na nepokretnoj lokaciji ili pri radu na plovilu u skladu s propisima o sigurnosti na plovilima.",
        links: [
          ["Pravilnik · čl. 15. i 20.", ordinance],
          ["IARU · odgovor na opći poziv, § 13.3", `${iaruGuide}#page=52`],
        ],
      },
      practice: {
        question: "Namjeravaš pozvati CQ, ali čuješ dio razgovora. Što učiniti prvo?",
        choices: [
          ["Odmah pozvati CQ", "Poziv bi mogao prekinuti vezu. Pričekaj i poslušaj."],
          ["Pričekati i poslušati", "Tako je. Možda si čuo samo jednu postaju. Pričekaj da se veza završi ili potraži drugu frekvenciju."],
          ["Povećati snagu", "Veća snaga ne oslobađa frekvenciju. Pričekaj i poslušaj."],
        ],
        answer: 1,
      },
    },
    {
      id: "repetitori",
      title: "Rad preko repetitora",
      lead: "Repetitor prima signal na jednoj frekvenciji i ponovno ga odašilje na drugoj. Tako povezuje postaje koje se teško čuju izravno.",
      steps: [
        ["Provjeri podatke za taj repetitor.", "Na izlazu repetitora slušaš, a na ulazu odašilješ. Od kluba ili upravitelja saznaj frekvencije, vrstu rada i treba li pristupni ton."],
        ["Slušaj prije javljanja.", "Ako je razgovor u tijeku, pričekaj stanku. Kad se javiš, navedi svoju pozivnu oznaku i ostavi drugima vremena da odgovore."],
        ["Ostavi prostora za druge.", "Nakon sugovornikove predaje pričekaj da signal repetitora utihne ili da se čuje njegov kratki ton. Ako se čujete izravno, dogovorite prikladnu simpleksnu frekvenciju."],
      ],
      example: {
        title: "Koju frekvenciju koristiš?",
        note: "Zamisli da je tvoja postaja već podešena prema objavljenim podacima repetitora.",
        rows: [
          ["Kad slušaš", "Tvoja postaja prima signal na izlazu repetitora."],
          ["Kad govoriš", "Tvoja postaja šalje signal na ulaz repetitora."],
        ],
      },
      terms: [
        ["Pomak", "Razlika između frekvencije ulaza i izlaza repetitora."],
        ["CTCSS", "Continuous Tone-Coded Squelch System. Stalan pristupni ton koji se šalje uz govor. Ako ga repetitor traži, podesi ton prema njegovim objavljenim podacima."],
        ["VHF", "Very High Frequency, odnosno vrlo visoke frekvencije."],
        ["Simpleks", "Izravna veza bez repetitora. U ovom slučaju obje postaje koriste istu frekvenciju."],
      ],
      rule: {
        text: "Klub ili Savez mora imati posebnu dozvolu za repetitor. Kad preko njega radiš svojom postajom, provjeri dopuštenu frekvenciju predaje, vrstu emisije i snagu za svoju dozvolu.",
        links: [
          ["Pravilnik · čl. 12. st. 9. i 10. te čl. 14. st. 5.", ordinance],
          ["IARU · rad preko repetitora, § 19.3", `${iaruGuide}#page=89`],
          ["IARU Regija 1 · planovi opsega VHF i viših frekvencija", "https://www.iaru-r1.org/about-us/committees-and-working-groups/vhf-uhf-shf-committee-c5/vhf-up-bandplanning/"],
        ],
      },
      practice: {
        question: "Govoriš preko repetitora. Na koju frekvenciju tvoja postaja šalje signal?",
        choices: [
          ["Na ulaz repetitora", "Tako je. Repetitor prima tvoj signal na ulazu i ponovno ga odašilje na izlazu."],
          ["Na izlaz repetitora", "Na izlazu repetitora slušaš. Tvoja postaja odašilje na njegov ulaz."],
        ],
        answer: 0,
      },
    },
    {
      id: "dnevnik-i-oznake",
      title: "Dnevnik i pozivne oznake",
      lead: "Pozivna oznaka govori koja postaja odašilje. Dnevnik bilježi kada i kako je postaja radila.",
      steps: [
        ["Izgovori cijelu pozivnu oznaku.", "Navedi je na početku i na kraju veze. U duljoj vezi ponovno se identificiraj prema pravilu iz članka 15. stavka 3."],
        ["Zabilježi odašiljanje.", "Kad vodiš obvezni dnevnik, zapiši datum, početak i kraj u UTC-u, opseg ili točnu frekvenciju, vrstu emisije, snagu i podatak o operatoru. Dodaj lokaciju i pozivnu oznaku druge postaje ako ste ih razmijenili."],
        ["Pripremi zapis za čitanje i ispis.", "Označi stranice dnevnika rednim brojevima. Čuvaj ga najmanje 12 mjeseci od zadnjeg zapisa odašiljanja. Ako ga vodiš elektronički, osiguraj da ga možeš ispisati."],
      ],
      example: {
        title: "Primjer zapisa u dnevniku",
        note: "Izmišljena veza za vježbu bilježenja. U stvarni dnevnik upiši stvarne podatke.",
        rows: [
          ["Datum i vrijeme", "24. studenoga 2026. · 14:03–14:06 UTC"],
          ["Opseg, emisija i snaga", "2 m · F3E (analogni FM govor) · 5 W"],
          ["Druga postaja", "[pozivna oznaka sugovornika] · Osijek"],
          ["Operator", "[podatak o radioamateru koji je upravljao postajom]"],
        ],
      },
      terms: [
        ["UTC", "Koordinirano svjetsko vrijeme. Ako sat pokazuje lokalno vrijeme, prije zapisa provjeri vremenski pomak."],
        ["FM", "Frekvencijska modulacija. Za prijenos govora mijenja se frekvencija nosivog signala."],
        ["F3E", "Oznaka emisije za jedan kanal analognog govora s frekvencijskom modulacijom."],
      ],
      rule: {
        text: "Nositelj dozvole vodi dnevnik pri radu na nepokretnoj lokaciji ili pri radu na plovilu u skladu s propisima o sigurnosti na plovilima. Članak 20. propisuje sadržaj zapisa za svako odašiljanje u tom opsegu obveze.",
        links: [["Pravilnik · čl. 15. i 20. te Dodatak 1, odjeljak 2.3.2", ordinance]],
      },
      practice: {
        question: "U kojem vremenu u dnevnik upisuješ početak i kraj odašiljanja?",
        choices: [
          ["U lokalnom vremenu", "Hrvatski pravilnik traži UTC. Lokalno vrijeme može se razlikovati ovisno o sezoni i mjestu."],
          ["U UTC-u", "Tako je. UTC omogućuje čitanje istog vremena bez pretpostavke o vremenskoj zoni."],
        ],
        answer: 1,
      },
    },
    {
      id: "smetnje-i-hitnost",
      title: "Smetnje i hitne situacije",
      lead: "Kad se govor izgubi u smetnjama, najprije poslušaj što se događa. Poziv u pomoć ima prednost pred redovitim razgovorom.",
      steps: [
        ["Razlikuj smetnje od prirodnog šuma.", "Preklapanje druge postaje može prekriti govor. Pucketanje tijekom nevremena primjer je prirodne smetnje. Sam zvuk često nije dovoljan za sigurno utvrđivanje uzroka."],
        ["Smanji smetnje koje stvaraš.", "Ako se preklapaš s drugom vezom, prestani odašiljati. Pričekaj ili s vlastitim sugovornikom dogovori prelazak na drugu slobodnu, dopuštenu frekvenciju."],
        ["Reagiraj na poziv u pomoć.", "Kad čuješ poziv u pomoć zbog nesreće ili opasnosti, odmah prekini svoje dotadašnje odašiljanje i javi se postaji koja traži pomoć. Kad treba dojaviti hitan slučaj službama, u Hrvatskoj nazovi 112. Reci da si dojavu primio radijem. Navedi što znaš o mjestu događaja i potrebnoj pomoći te slijedi upute operatera."],
      ],
      terms: [
        ["QRM", "Oznaka za smetnje od drugih signala, primjerice preklapanje druge postaje."],
        ["QRN", "Oznaka za prirodne, često atmosferske smetnje, primjerice pucketanje od grmljavine."],
      ],
      rule: {
        text: "Članak 19. stavak 3. propisuje odgovor na primljeni poziv u pomoć. Ograničenja sadržaja uređuje članak 18. Pravilnika, koji za iznimku upućuje na članak 59. Zakona. Za velike nesreće i druge slučajeve iz članka 59. stavka 5. vrijede i posebne obveze iz stavka 6. Pravilnik u amaterskim komunikacijama zabranjuje uporabu signala SOS i MAYDAY.",
        links: [
          ["Pravilnik · čl. 18. i čl. 19. st. 3.", ordinance],
          ["Zakon · čl. 59. st. 5. i 6., izmjena iz 2026.", communicationsActAmendment],
          ["Ravnateljstvo civilne zaštite · broj 112", "https://civilna-zastita.gov.hr/broj-112/81"],
          ["IARU · postupanje u hitnim situacijama, § 3.1.1", `${iaruGuide}#page=13`],
        ],
      },
      practice: {
        question: "Tijekom redovite veze čuješ poziv u pomoć. Koja je prva radnja?",
        choices: [
          ["Dovršiti redoviti razgovor", "Poziv u pomoć ima prednost. Odmah prekini vlastito odašiljanje."],
          ["Odmah prekinuti svoje odašiljanje", "Tako je. Nakon toga uspostavi vezu s postajom koja je zatražila pomoć."],
        ],
        answer: 1,
      },
    },
    {
      id: "dx-split-i-pileup",
      title: "DX, split i pileup",
      lead: "Kad mnogo postaja zove istu udaljenu postaju, čekanje i pažljivo slušanje povećavaju šansu da se pozivi čuju.",
      steps: [
        ["Saznaj koga postaja proziva.", "Poslušaj njezinu pozivnu oznaku i upute. Ako traži određenu postaju, područje ili dio oznake koji se na tebe ne odnosi, čekaj sljedeću priliku."],
        ["Razdvoji prijam i predaju.", "U split radu slušaš gdje DX postaja odašilje, a zoveš ondje gdje ona kaže da sluša. Prije predaje provjeri obje postavke i dopuštenje za svoju predajnu frekvenciju."],
        ["Zovi u prikladnom trenutku.", "Pričekaj kraj tekuće veze i poziv da se jave druge postaje. Pošalji punu pozivnu oznaku jednom. U govoru upotrijebi međunarodnu tablicu za slovkanje. Zatim slušaj odgovor."],
      ],
      example: {
        title: "Dvije frekvencije u split radu",
        note: "F₁ i F₂ ovdje su oznake za dvije različite frekvencije.",
        rows: [
          ["F₁", "DX postaja ovdje odašilje. Ti ovdje slušaš."],
          ["F₂", "DX postaja ovdje sluša. Ti ovdje zoveš kada dođeš na red."],
        ],
      },
      terms: [
        ["DX", "Udaljena postaja ili veza na većoj udaljenosti."],
        ["Pileup", "Više postaja koje pokušavaju uspostaviti vezu s istom postajom."],
        ["Split", "Rad na različitim frekvencijama za prijam i predaju."],
        ["QRZ?", "Operator je čuo da ga netko zove i traži da ta postaja ponovi svoju oznaku."],
      ],
      rule: {
        title: "Operatorska praksa",
        text: "Na DX klasteru možeš pronaći dojavu o aktivnosti. Pozivnu oznaku i upute ipak provjeri slušanjem postaje. Poziv dok traje tuđa razmjena može prikriti odgovor koji svi čekaju.",
        links: [
          ["IARU Regija 1 · pravila ponašanja u DX radu", "https://www.iaru-r1.org/on-the-air/spectrum-abuse/dx-code-of-conduct/"],
          ["IARU · rad u pileupu, § 15", `${iaruGuide}#page=70`],
        ],
      },
      practice: {
        question: "DX postaja odašilje na F₁ i kaže da sluša na F₂. Gdje šalješ poziv?",
        choices: [
          ["Na F₂, kad je red za poziv", "Tako je. Na F₁ slušaš upute, a na F₂ zoveš ako ti je predaja ondje dopuštena."],
          ["Na F₁, gdje čujem postaju", "Na F₁ slušaš. DX postaja je rekla da pozive prima na F₂."],
        ],
        answer: 0,
      },
    },
    {
      id: "rad-u-inozemstvu",
      title: "Rad u inozemstvu",
      lead: "Prije putovanja provjeri priznaje li odredište tvoju dozvolu za privremeni rad i pod kojim uvjetima.",
      steps: [
        ["Pronađi preporuku za svoj razred.", "Hrvatski razred A povezan je s preporukom T/R 61-01, a razred P s preporukom ECC/REC/(05)06 za početničku dozvolu."],
        ["Provjeri pravila odredišta.", "U provedbenim podacima CEPT-a i kod nadležnog regulatora provjeri priznaje li odredište tvoj razred, koliko posjet smije trajati i trebaš li lokalnu dozvolu."],
        ["Zapiši uvjete prije rada.", "Ako radiš prema primjenjivoj preporuci CEPT-a, dodaj propisani prefiks odredišta ispred svoje oznake. Odvoji ga kosom crtom u telegrafiji ili izgovori stroke u govoru. Provjeri i dopuštene opsege, vrste emisija i snagu te ponesi tražene dokumente."],
      ],
      example: {
        title: "Provjera prije puta",
        note: "Primjer odluke za radioamatera hrvatskog P razreda koji želi odašiljati na odmoru.",
        rows: [
          ["Pitanje za regulatora", "Priznajete li hrvatsku početničku dozvolu posjetiteljima i pod kojim uvjetima?"],
          ["Ako uvjeti nisu jasni", "Zatraži potvrdu prije prvog odašiljanja ili se raspitaj o lokalnoj dozvoli."],
        ],
      },
      terms: [
        ["CEPT", "Europska konferencija poštanskih i telekomunikacijskih uprava."],
        ["Primjena preporuke", "Podatak o tome provodi li država ili područje preporuku i koje uvjete pritom primjenjuje."],
      ],
      rule: {
        title: "Dozvole i pravila odredišta",
        text: "Hrvatski pravilnik navodi CEPT preporuku za svaki hrvatski razred. Za odašiljanje na putovanju mjerodavni su uvjeti koje primjenjuje odredište.",
        links: [
          ["Pravilnik · čl. 12. st. 5. i 6.", ordinance],
          ["CEPT · T/R 61-01 za A razred i podaci o primjeni", "https://docdb.cept.org/document/925"],
          ["CEPT · ECC/REC/(05)06 za P razred i podaci o primjeni", "https://docdb.cept.org/document/1024"],
        ],
      },
      practice: {
        question: "Imaš hrvatsku dozvolu P razreda. Što provjeriš prije odašiljanja u drugoj državi?",
        choices: [
          ["Samo valjanost u Hrvatskoj", "Valjanost domaće dozvole je važna. Za odašiljanje provjeri i pravila odredišta."],
          ["Priznaje li odredište moj razred", "Tako je. Provjeri i pozivnu oznaku, opsege, snagu i zahtijevane dokumente."],
        ],
        answer: 1,
      },
    },
  ],
  sources: [
    ["HAKOM · amaterske radijske postaje i dozvole", "https://www.hakom.hr/hr/amaterske-radijske-postaje/3363"],
    ["IARU Regija 1 · etika i operatorski postupci", iaruPractice],
    ["ON4WW · Operatorska vještina (2007.), hrvatski prijevod Martina, 9A2JK", "https://www.on4ww.be/OperatingPracticeCroatian.html"],
  ],
};
