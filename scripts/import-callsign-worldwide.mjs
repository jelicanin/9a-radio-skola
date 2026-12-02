import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const checkedOn = '2026-11-26';
const snapshot = '2026-11-14';
const countryFiles = 'country-files';
const ituAllocations = 'itu-appendix-42';
const ituBulletin = 'itu-operational-bulletin-1350';
const unInventory = 'un-m49';
const ofcom = 'ofcom-amateur';
const ofcomHomecoming = 'ofcom-homecoming-2014';
const comreg = 'comreg-amateur';
const bundesnetzagentur = 'bnetza-rufzeichenplan';
const frenchCallsigns = 'fr-indicatifs-amateur';
const croatianCallsigns = 'hr-amateur-ordinance';
const slovenianCallsigns = 'si-akos-amateur';
const bosnianCallsigns = 'ba-rak-amateur';
const mauritianCallsigns = 'mu-icta-amateur';
const kenyanCallsigns = 'ke-ca-amateur';
const australianCallsigns = 'au-acma-amateur';
const austrianCallsigns = 'at-ris-amateur-assignments';
const austrianCeptVisitors = 'at-ris-cept-visitors';
const southGeorgiaCallsigns = 'gs-amateur-policy';
const saintHelenaCallsigns = 'sh-amateur-form';
const caymanCallsigns = 'ky-ofreg-amateur';
const newZealandCallsigns = 'nz-rsm';
const costaRicanCallsigns = 'cr-micitt-amateur';
const honduranCallsigns = 'hn-conatel-amateur';
const uruguayanCallsigns = 'uy-ursec-amateur';
const belizeanCallsigns = 'bz-puc-amateur';
const slovakCallsigns = 'sk-ru-amateur';
const argentineCallsigns = 'ar-enacom-amateur';
const argentineSpecialRegistry = 'ar-enacom-special-2026';
const panamanianCallsigns = 'pa-mingob-amateur';
const peruvianCallsigns = 'pe-mtc-amateur';
const ecuadorianCallsigns = 'ec-arcotel-amateur';
const colombianCallsigns = 'co-mintic-amateur';
const chileanCallsigns = 'cl-subtel-amateur';
const belgianPersonal = "be-bipt-personal";
const belgianClubs = "be-bipt-clubs";
const estonianCallsigns = "ee-riigi-teataja-amateur";
const lithuanianCallsigns = "lt-rrt-amateur";
const polishCallsigns = "pl-uke-amateur";
const romanianCallsigns = "ro-ancom-amateur";
const norwegianPersonal = "no-nkom-callsign-guide";
const norwegianLicenceGuide = "no-nkom-licence-guide";
const swedishCallsigns = 'se-pts-annex-c-2026';
const swedishFro = 'se-fro-sl-families';
const mozambicanCallsigns = "mz-decree-19-2022";
const barbadosCallsigns = "bb-telecoms-handbook";
const barbadosVisitors = "bb-telecoms-visitor";
const dutchCaribbeanCallsigns = "bq-rdi-amateur";
const curacaoCallsigns = "cw-gobiernu-amateur";
const dominicanCallsigns = "do-indotel-amateur";
const dominicaCallsigns = "dm-ntrc-amateur";
const saintLuciaCallsigns = "lc-ntrc-amateur";
const trinidadCallsigns = "tt-tatt-amateur";
const vietnameseCallsigns = 'vn-itu-ob1350';
const thaiCallsigns = 'th-itu-ob1350';
const singaporeCallsigns = 'sg-itu-ob1350';
const indonesianCallsigns = 'id-komdigi-amateur';
const philippinesEventCallsigns = 'ph-ntc-special-amateur';
const bhutaneseCallsigns = 'bt-bicma-amateur';
const sriLankanCallsigns = 'lk-trc-amateur';
const emiratesCallsigns = 'ae-tdra-amateur';
const qatariCallsigns = 'qa-cra-amateur';
const arrlPrefixHistory = 'arrl-prefix-cross-references';
const canadaStandard = 'ised-rbr-4';
const canadaEvents = 'ised-ric-9';
const anatelAmateur = 'anatel-3448';
const fccGuantanamo = 'fcc-guantanamo';
const fccRegionalAssignment = 'fcc-regional-assignment';
const fccAmateurFormats = 'us-fcc-amateur-formats';
const mexicanEventCallsigns = 'mx-ift-amateur-events';
const venezuelanCallsigns = 've-amateur-gazette';
const iaruMemberSocieties = 'iaru-member-societies';
const swissCallsigns = 'ch-bakom-amateur';
const swissListenerCallsigns = 'ch-uska-listener';
const liechtensteinCallsigns = 'li-ak-amateur';
const dutchCallsigns = 'nl-rdi-amateur';
const spanishCallsigns = 'es-boe-amateur';
const malteseCallsigns = 'mt-amateur-regulations';
const azoresCallsigns = 'pt-azores-22-2026';
const portugueseReported = 'pt-itu-1350';
const portugueseFullVisitors = 'pt-cept-full-visitors';
const portugueseNoviceVisitors = 'pt-cept-novice-visitors';
const cyprusEventCallsigns = 'cy-cars-amateur-events';
const greekCallsigns = 'gr-amateur-gazette';
const malaysianCallsigns = 'my-mcmc-individual-callsigns';
const malaysianSpecialCallsigns = 'my-mcmc-special-callsigns';
const chineseCallsigns = 'cn-miit-amateur-order-67';
const hongKongCallsigns = 'hk-ofca-amateur-callsigns';
const taiwaneseCallsigns = 'tw-ncc-amateur-callsigns';
const palauanCallsigns = 'pw-prc-amateur-callsigns';
const marshallIslandsCallsign = 'mh-documented-v73';
const nauruActivation = 'nr-iota-activation';
const samoaGuestCallsign = 'ws-documented-5w0';
const arrlDxccCurrent = 'arrl-dxcc-current';
const finnishCallsigns = 'fi-traficom-amateur';
const finnishDefenceClubs = 'fi-sral-oi';
const finnishAnniversaryCallsigns = 'fi-traficom-of-2021';
const andorranCallsigns = 'ad-amateur-regulation';
const albanianCallsigns = 'al-akep-amateur';
const serbianCallsigns = 'rs-ratel-amateur';
const montenegrinCallsigns = 'me-ekip-amateur';
const macedonianCallsigns = 'mk-aek-amateur';
const luxembourgCallsigns = 'lu-ilr-f26-2';
const grenadianCallsigns = 'gd-gcars-amateur';
const saintKittsCallsigns = 'kn-ntrc-amateur-registry';
const turksCaicosCallsigns = 'tc-amateur-licence-form';
const haitiEventCallsigns = 'ht-radio-club-event';
const ceptUsIndicators = 'us-cept-operating-indicators';
const fccTerritoryAssignments = 'us-fcc-territorial-assignments';
const armenianCallsigns = 'am-psrc-amateur';
const georgianCallsigns = 'ge-comcom-amateur';
const kazakhCallsigns = 'kz-amateur-regulations';
const uzbekCallsigns = 'uz-cemc-y079';
const latvianCallsigns = 'lv-amateur-radio-regulations';
const azerbaijanContest = 'az-amateur-society-contest';
const bangladeshSociety = 'bd-arsb-station';
const southSudanOperation = 'ss-arrl-z81';
const saudiSpaceContact = 'sa-cst-hz0';
const biokoOperation = 'gq-operator-dxpedition-2025';
const comorianIota = 'km-iota-d60';
const chadianOperation = 'td-operator-tt1';
const somaliOperation = 'so-puntland-2018';
const russianCallsigns = 'ru-amateur-order-4';
const russianGeographicCallsigns = 'ru-amateur-order-74';
const ukrainianCallsigns = 'ua-nkek-regulation';
const moldovanCallsigns = 'md-arcom-amateur';
const turkishCallsigns = 'tr-kegm-amateur';
const belarusianCallsigns = 'by-belgie-amateur';
const tajikCallsigns = 'tj-tarl-call-areas';
const tajikVisitors = 'tj-tarl-visitors';
const iaruQslBureaus = 'iaru-qsl-bureaus';
const algerianAmateurUnion = 'dz-aru-amateur';
const southAfricanRadioLeague = 'za-sarl-rae';
const africanExpeditions = 'africa-idt-operations';
const liberianExpedition = 'lr-idt-a82';
const togoleseOperation = 'tg-5v7-operation';
const eritreaExpedition = 'er-gdxf-operations';
const sierraLeoneExpedition = 'sl-9l5-operation';
const yemenOperation = 'ye-arrl-2024';
const moldovanAssignmentAreas = [
  ['1', 'Kišinjev, Orhei i okolica', 'Kišinjev, Călărași, Criuleni, Dubăsari, Hâncești, Ialoveni, Nisporeni, Orhei te područja Dubăsari i Grigoriopol na lijevoj obali'],
  ['2', 'Bender, Tiraspol i okolica', 'Anenii Noi, Căușeni, Ștefan Vodă, Bender, Tiraspol i Slobozia'],
  ['3', 'Bălți, Ungheni i Rîbnița', 'Sîngerei, Bălți, Ungheni, Fălești, Florești, Telenești, Șoldănești, Rezina, Camenca i Rîbnița'],
  ['4', 'Briceni, Soroca i okolica', 'Briceni, Dondușeni, Drochia, Edineț, Ocnița, Râșcani i Soroca'],
  ['5', 'Cahul, Gagauzija i okolica', 'Basarabeasca, Cahul, Cantemir, Cimișlia, Leova, Taraclia i Gagauzija'],
];
const tajikAssignmentAreas = [
  ['4', 'gorno-badakhshan', 'Gorski Badahšan'],
  ['5', 'kulob', 'Područje Kuloba'],
  ['6', 'qurghonteppa', 'Područje Qurghonteppe'],
  ['7', 'sughd', 'Oblast Sughd'],
  ['8', 'dushanbe', 'Grad Dušanbe'],
  ['9', 'dushanbe-region', 'Područje Dušanbea'],
];
const belarusianAssignmentAreas = [
  ['1', 'minsk-city', 'Grad Minsk'],
  ['2', 'minsk-region', 'Minska oblast'],
  ['3', 'brest', 'Brestska oblast'],
  ['4', 'grodno', 'Grodnjenska oblast'],
  ['6', 'vitebsk', 'Vitepska oblast'],
  ['7', 'mogilev', 'Mogiljovska oblast'],
  ['8', 'gomel', 'Gomeljska oblast'],
];
const sierraLeoneAssignmentAreas = [
  ['1', 'western', 'Zapadno područje Sijera Leonea'],
  ['2', 'northern', 'Sjeverno područje Sijera Leonea'],
  ['3', 'southern', 'Južno područje Sijera Leonea'],
  ['4', 'eastern', 'Istočno područje Sijera Leonea'],
];
const mongolianCallsigns = 'mn-crc-amateur';
const timorExpedition = 'tl-lagunaria-2023';
const sahrawiAmateurClub = 'eh-sahrawi-club';
const turkishAssignmentAreas = [
  ['2', 'Ankara, Kocaeli i okolica', 'Ankara, Bartın, Bilecik, Bolu, Düzce, Eskişehir, azijski Istanbul, Karabük, Kırıkkale, Kocaeli, Sakarya, Yalova i Zonguldak'],
  ['3', 'Izmir, Bursa i okolica', 'Balıkesir, Bursa, azijski Çanakkale, Izmir i Manisa'],
  ['4', 'Antalya, Aydın i okolica', 'Afyon, Antalya, Aydın, Burdur, Denizli, Isparta, Kütahya, Muğla i Uşak'],
  ['5', 'Adana, Konya i okolica', 'Adana, Aksaray, Hatay, Karaman, Konya, Mersin, Nevşehir, Niğde i Osmaniye'],
  ['6', 'Samsun, Tokat i okolica', 'Amasya, Çankırı, Çorum, Kastamonu, Kırşehir, Samsun, Sinop, Tokat i Yozgat'],
  ['7', 'Trabzon, Kayseri i okolica', 'Bayburt, Erzincan, Giresun, Gümüşhane, Kayseri, Ordu, Sivas, Trabzon i Tunceli'],
  ['8', 'Diyarbakır, Gaziantep i okolica', 'Adıyaman, Bingöl, Diyarbakır, Elazığ, Gaziantep, Kahramanmaraş, Kilis, Malatya, Mardin, Şanlıurfa i Şırnak'],
  ['9', 'Erzurum, Van i okolica', 'Ağrı, Ardahan, Artvin, Batman, Bitlis, Erzurum, Hakkâri, Iğdır, Kars, Muş, Rize, Siirt i Van'],
];
const expectedBigCtyHash = 'edeb0c8e81e0671d7c48e87e512705781ff2e9a7965d1202508d587d5820fac1';
const cldrVersion = '48.2.0';
const cldrHashes = {
  hr: 'bb7f643684b21aff3dd38f09895103f000e6d38124712de9292c885924526d81',
  en: '158c1d575308f7e46912edbeda435c8fe2ef5dad280798231f3a432e406b1807',
};

const geographicNotes = {
  '1A': 'Radijski entitet sa sjedištem u Rimu. Oznaka se koristi u amaterskim vezama, a ITU je ne dodjeljuje kao međunarodnu seriju.',
  '1S': 'Otočje ima više podnositelja teritorijalnih zahtjeva. Povijesne i posebne aktivacije koriste različite serije.',
  'CE9': 'Antarktičke postaje koriste pozivne oznake različitih administracija. Prefiks može uputiti na područje ili administraciju, ovisno o postaji.',
  'E4': 'Radioamaterska uporaba u Palestini. ITU u međunarodnoj tablici za Palestinu navodi raspon E4A – E4Z.',
  'gr-athos': 'Pojedinačne aktivacije Svete Gore obuhvaćene su zapisima punih pozivnih oznaka.',
  'EH': 'S0 je zabilježen u amaterskoj uporabi u Zapadnoj Sahari. Serija nije dodijeljena u tablici ITU-a.',
  'KP': 'P5 je dokumentiran pri posebno odobrenim aktivacijama. U pregledanim izvorima nije potvrđena redovna dodjela aktualnih osobnih amaterskih oznaka.',
  'SS': 'Z8 je serija dodijeljena Južnom Sudanu. Radioamaterske aktivacije evidentira Country Files.',
  'XK': 'Z6 je u amaterskoj uporabi na Kosovu prema lokalnoj regulativi. ITU tu seriju nije dodijelio nijednoj državi članici.',
  'AW-P4': 'Aruba. P43 i P49 koriste se za redovne dozvole. P40 i P41 namijenjeni su posebnim događajima, a /P4 može biti dodatak za strane operatore.',
  'IO': 'Pozivne oznake u izvoru odnose se na postaje na otočju Chagos, ponajprije na otoku Diego Garcia.',
  'us-kure': 'Atol Kure pripada sjeverozapadnim Havajskim otocima. U programu DXCC vodi se kao zaseban radijski entitet.',
};

const austrianAssignmentAreas = [
  ['at-vienna', 'Beč', 'Wien'],
  ['at-salzburg', 'Salzburg (savezna zemlja)', 'Salzburg'],
  ['at-lower-austria', 'Donja Austrija', 'Niederösterreich'],
  ['at-burgenland', 'Gradišće', 'Burgenland'],
  ['at-upper-austria', 'Gornja Austrija', 'Oberösterreich'],
  ['at-styria', 'Štajerska (Austrija)', 'Steiermark'],
  ['at-tyrol', 'Tirol', 'Tirol'],
  ['at-carinthia', 'Koruška (Austrija)', 'Kärnten'],
  ['at-vorarlberg', 'Vorarlberg', 'Vorarlberg'],
];

const azoreanIslands = [
  ['santa-maria', 'Santa Maria'],
  ['sao-miguel', 'São Miguel'],
  ['terceira', 'Terceira'],
  ['graciosa', 'Graciosa'],
  ['sao-jorge', 'São Jorge'],
  ['pico', 'Pico'],
  ['faial', 'Faial'],
  ['flores', 'Flores'],
  ['corvo', 'Corvo'],
];

const placeAliases = {
  ...Object.fromEntries(azoreanIslands.map(([id, place]) => ['pt-azores-' + id, [place]])),
  'br-df': ['Distrito Federal', 'Brasília'],
  'aq-terre-adelie': ['Terre Adélie'],
  'tf-grande-glorieuse': ['Grande Glorieuse'],
  'tf-juan-de-nova': ['Juan de Nova'],
  'tf-amsterdam': ['Île Amsterdam'],
  ...Object.fromEntries(austrianAssignmentAreas.map(([id, , name]) => [id, [name]])),
  'CD': ['DR Kongo', 'Demokratska Republika Kongo', 'Kongo-Kinshasa'],
  'CG': ['Republika Kongo', 'Kongo-Brazzaville'],
  'CZ': ['Češka Republika'],
  'DE': ['Savezna Republika Njemačka'],
  'GB': ['UK', 'Velika Britanija', 'Ujedinjena Kraljevina'],
  'CI': ['Bjelokosna Obala'],
  'MK': ['Makedonija'],
  'MM': ['Mjanmar', 'Burma'],
  'NL': ['Holandija'],
  'PS': ['Palestinska područja', 'Palestinsko područje'],
  'SZ': ['Esvatini', 'Svazi', 'Swaziland'],
  'TR': ['Turska', 'Türkiye'],
  'US': ['SAD', 'USA', 'Sjedinjene Američke Države'],
  'VA': ['Sveta Stolica'],
  'XK': ['Republika Kosovo'],
  'ZA': ['JAR', 'Južnoafrička Republika'],
  'AX': ['Alandski otoci', 'Åland'],
  'IO': ['Otočje Chagos', 'Diego Garcia'],
  'us-kure': ['Havaji', 'Hōlanikū'],
  'ru-perm-krai': ['Perm Krai', 'Perm'],
  'ru-komi': ['Komi Republic', 'Komi'],
  'mu-st-brandon': ['St Brandon', 'Cargados Carajos'],
  'au-ashmore-cartier': ['Ashmore and Cartier Islands'],
  'au-coral-sea': ['Coral Sea Islands'],
  'bq-sint-eustatius': ['Sint Eustatius', 'Statia'],
  'cl-islands-x': ['Sala y Gómez', 'Salas y Gómez', 'San Félix', 'San Ambrosio'],
  'aq-ecuador-maldonado': ['Ekvador', 'Ecuador', 'Estación Pedro Vicente Maldonado'],
};

const countryNameOverrides = {
  CI: 'Obala Bjelokosti',
  GB: 'Ujedinjeno Kraljevstvo',
  IO: 'Otočje Chagos',
  PS: 'Palestina',
  SZ: 'Esvatini',
  TR: 'Turska',
  US: 'Sjedinjene Američke Države',
  ZA: 'Južnoafrička Republika',
  AM: 'Armenija',
};

const ukRegionLocators = {
  'gb-eng': ['E', 'X'],
  'gb-nir': ['I', 'N'],
  'gb-sct': ['M', 'S'],
  'gb-wls': ['W', 'C'],
  'GG': ['U', 'P'],
  'IM': ['D', 'T'],
  'JE': ['J', 'H'],
};

const ukPersonalFamilies = [
  ['Full', ['G0', 'G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8', 'M0', 'M1', 'M5']],
  ['Intermediate', ['M8', 'M9']],
  ['Foundation', ['M3', 'M6', 'M7']],
];

const germanPrefixes = ['DA', 'DB', 'DC', 'DD', 'DF', 'DG', 'DH', 'DJ', 'DK', 'DL', 'DM', 'DN', 'DO', 'DP', 'DQ', 'DR'];
const germanPrefixNotes = {
  DN: 'DN9 je osobna oznaka razreda N. Ranije dodijeljene oznake za obuku iz skupine DN vrijede do 31. prosinca 2028.',
  DP: 'Njemačka dodjeljuje oznake DP i postajama izvan svojeg teritorija. Za lokaciju je potreban cijeli oblik oznake i kontekst.',
};

// French Annex II treats TO and TX as shared temporary-event families.
const frenchStandardFamilies = [
  ['FR', 'F'], ['fr-corsica', 'TK'], ['GP', 'FG'], ['YT', 'FH'], ['BL', 'FJ'],
  ['NC', 'FK'], ['MQ', 'FM'], ['PF', 'FO'], ['PM', 'FP'], ['RE', 'FR'],
  ['MF', 'FS'], ['WF', 'FW'], ['GF', 'FY'],
];
const frenchEventAreas = {
  TO: ['GP', 'GF', 'MQ', 'YT', 'BL', 'MF', 'PM', 'RE'],
  TX: ['cp-clipperton', 'NC', 'PF', 'TF', 'WF'],
};

const australianAssignmentAreas = [
  ['au-act', 'Teritorij glavnoga grada Australije'],
  ['au-nsw', 'Novi Južni Wales'],
  ['au-vic', 'Victoria'],
  ['au-qld', 'Queensland'],
  ['au-sa', 'Južna Australija'],
  ['au-wa', 'Zapadna Australija'],
  ['au-tas', 'Tasmanija'],
  ['au-nt', 'Sjeverni teritorij Australije'],
];
const vk9Areas = ['CC', 'CX', 'NF', 'HM', 'au-coral-sea', 'au-ashmore-cartier', 'au-mellish', 'au-willis'];

// Anatel Ato 3448, Table II. The last field is the inclusive first-suffix-letter range for PU.
const brazilFederalUnits = [
  ['ac', 'Acre', ['PT8'], 'JL'],
  ['al', 'Alagoas', ['PP7'], 'AD'],
  ['ap', 'Amapá', ['PQ8'], 'GI'],
  ['am', 'Amazonas', ['PP8'], 'AC'],
  ['ba', 'Bahia', ['PY6'], 'JY'],
  ['ce', 'Ceará', ['PT7'], 'MP'],
  ['df', 'Savezni distrikt Brazila', ['PT2'], 'AE'],
  ['es', 'Espírito Santo', ['PP1'], 'AI'],
  ['go', 'Goiás', ['PP2'], 'FH'],
  ['ma', 'Maranhão', ['PR8'], 'MO'],
  ['mt', 'Mato Grosso', ['PY9'], 'OY'],
  ['ms', 'Mato Grosso do Sul', ['PT9'], 'AN'],
  ['mg', 'Minas Gerais', ['PY4'], 'AY'],
  ['pb', 'Paraíba', ['PR7'], 'EH'],
  ['pr', 'Paraná', ['PY5'], 'MY'],
  ['pa', 'Pará', ['PY8'], 'WY'],
  ['pe', 'Pernambuco', ['PY7'], 'RY'],
  ['pi', 'Piauí', ['PS8'], 'PS'],
  ['rj', 'Rio de Janeiro', ['PY1'], 'JY'],
  ['rn', 'Rio Grande do Norte', ['PS7'], 'IL'],
  ['rs', 'Rio Grande do Sul', ['PY3'], 'AY'],
  ['ro', 'Rondônia', ['PW8'], 'DF'],
  ['rr', 'Roraima', ['PV8'], 'TV'],
  ['sc', 'Santa Catarina', ['PP5'], 'AL'],
  ['sp', 'São Paulo', ['PY2', 'PR2'], 'KY'],
  ['se', 'Sergipe', ['PP6'], 'AI'],
  ['to', 'Tocantins', ['PQ2'], 'IJ'],
];

// Table IV. ZV–ZZ apply to all nine groups. The extra P families are listed for class A.
const brazilSpecialByDigit = [
  ['1', 'PQ PR PS PT PV PW PX', 'Espírito Santo i Rio de Janeiro'],
  ['2', 'PS PW PX', 'Savezni distrikt, Goiás, São Paulo i Tocantins'],
  ['3', 'PP PQ PR PS PT PV PW PX', 'Rio Grande do Sul'],
  ['4', 'PP PQ PR PS PT PV PW PX', 'Minas Gerais'],
  ['5', 'PQ PR PS PT PV PW PX', 'Paraná i Santa Catarina'],
  ['6', 'PQ PR PS PT PV PW PX', 'Bahia i Sergipe'],
  ['7', 'PQ PV PW PX', 'Alagoas, Ceará, Paraíba, Pernambuco i Rio Grande do Norte'],
  ['8', 'PX', 'Acre, Amapá, Amazonas, Maranhão, Pará, Piauí, Rondônia i Roraima'],
  ['9', 'PP PQ PR PS PV PW PX', 'Mato Grosso i Mato Grosso do Sul'],
];

const reviewedAdditionalAreas = [
  ...azoreanIslands.map(([id, place]) => ['pt-azores-' + id, 'Otok ' + place, portugueseReported]),
  ...brazilFederalUnits.map(([id, place]) => ['br-' + id, place, anatelAmateur]),
  ['aq-terre-adelie', 'Zemlja Adélie', frenchCallsigns],
  ['tf-grande-glorieuse', 'Otok Grande Glorieuse', 'fr-gdxf-glorieuse-2024'],
  ['tf-juan-de-nova', 'Otok Juan de Nova', 'fr-gdxf-juan-2016'],
  ['tf-amsterdam', 'Otok Amsterdam', 'fr-rac-amsterdam-2014'],
  ['ru-perm-krai', 'Permski kraj', russianGeographicCallsigns],
  ['ru-komi', 'Republika Komi', russianGeographicCallsigns],
  ...austrianAssignmentAreas.map(([id, place]) => [id, place, austrianCallsigns]),
  ...australianAssignmentAreas.map(([id, place]) => [id, place, australianCallsigns]),
  ['aq-australian-antarctic-territory', 'Australski antarktički teritorij', australianCallsigns],
  ['mu-st-brandon', 'Saint Brandon', mauritianCallsigns],
  ['tz-mainland', 'Kontinentalna Tanzanija', ituBulletin],
  ['tz-zanzibar', 'Zanzibar', ituBulletin],
  ['au-coral-sea', 'Otoci Koraljnog mora', australianCallsigns],
  ['au-ashmore-cartier', 'Otoci Ashmore i Cartier', australianCallsigns],
  ['aq-british-antarctic-territory', 'Britanski Antarktički Teritorij', southGeorgiaCallsigns],
  ['ky-grand-cayman', 'Veliki Kajman', caymanCallsigns],
  ['ky-little-cayman', 'Mali Kajman', caymanCallsigns],
  ['ky-cayman-brac', 'Cayman Brac', caymanCallsigns],
  ['bq-sint-eustatius', 'Sveti Eustazije', dutchCaribbeanCallsigns],
  ['bq-saba', 'Saba', dutchCaribbeanCallsigns],
  ['it-pantelleria', 'Pantelleria', ituBulletin],
  ['it-aeolian', 'Liparski otoci', ituBulletin],
  ['it-ustica', 'Ustica', ituBulletin],
  ['it-aegadian', 'Egadski otoci', ituBulletin],
  ['my-peninsular', 'Poluotočna Malezija', malaysianCallsigns],
  ['my-sabah-labuan', 'Sabah i Labuan', malaysianCallsigns],
  ['my-sarawak', 'Sarawak', malaysianCallsigns],
  ['jp-kanto', 'Kantō', 'jarl'],
  ['al-sazan', 'Otok Sazan', albanianCallsigns],
  ['um-kingman-reef', 'Greben Kingman', ceptUsIndicators],
  ...moldovanAssignmentAreas.map(([digit, place]) => ['md-district-' + digit, place, moldovanCallsigns]),
  ...tajikAssignmentAreas.map(([, id, place]) => ['tj-' + id, place, tajikCallsigns]),
  ...belarusianAssignmentAreas.map(([, id, place]) => ['by-' + id, place, belarusianCallsigns]),
  ...sierraLeoneAssignmentAreas.map(([, id, place]) => ['sl-' + id, place, ituBulletin]),
  ['tr-islands', 'Turski otoci', turkishCallsigns],
  ...turkishAssignmentAreas.map(([digit, place]) => ['tr-district-' + digit, place, turkishCallsigns]),
  ['cl-islands-x', 'Sala y Gómez, San Félix i San Ambrosio', chileanCallsigns],
  ['aq-ecuador-maldonado', 'Postaja Maldonado na Antarktici', ecuadorianCallsigns],
];

// ISED RBR-4, Schedule V. VE0 is listed separately for international voyages.
const canadianRegions = [
  ['ca-ns', 'Nova Škotska', 'Nova Scotia', ['VE1', 'VA1']],
  ['ca-qc', 'Québec', 'Quebec', ['VE2', 'VA2']],
  ['ca-on', 'Ontario', 'Ontario', ['VE3', 'VA3']],
  ['ca-mb', 'Manitoba', 'Manitoba', ['VE4', 'VA4']],
  ['ca-sk', 'Saskatchewan', 'Saskatchewan', ['VE5', 'VA5']],
  ['ca-ab', 'Alberta', 'Alberta', ['VE6', 'VA6']],
  ['ca-bc', 'Britanska Kolumbija', 'British Columbia', ['VE7', 'VA7']],
  ['ca-nt', 'Sjeverozapadni teritoriji', 'Northwest Territories', ['VE8']],
  ['ca-nb', 'Novi Brunswick', 'New Brunswick', ['VE9']],
  ['ca-newfoundland', 'Newfoundland', 'Newfoundland', ['VO1']],
  ['ca-labrador', 'Labrador', 'Labrador', ['VO2']],
  ['ca-yt', 'Yukon', 'Yukon Territory', ['VY1']],
  ['ca-pe', 'Otok princa Edwarda', 'Prince Edward Island', ['VY2']],
  ['ca-nu', 'Nunavut', 'Nunavut', ['VY0']],
];

// ISED RIC-9, Table I. These families reuse the digit of the ordinary prefix.
const canadianEventFamilies = {
  VE: ['CG', 'CK', 'VX', 'XM', 'VC'],
  VA: ['CF', 'CJ', 'VG', 'XL', 'VB'],
  VO: ['CH', 'CY', 'XJ', 'XN', 'VD'],
  VY: ['CI', 'CZ', 'XK', 'XO', 'VF'],
};

function canadianRegionInfo(placeInfo, id, name, english) {
  const info = placeInfo(id, name);
  return {...info, aliases: unique([...info.aliases, english]).filter((alias) => alias !== info.place)};
}

// Anatel Ato 3448, Tables III and V and sections 12.10.5–12.10.8.
const brazilOceanicRegions = [
  ['A', 'aq-brazil', 'Brazilske postaje na Antarktici', ['Brazil', 'Brazilian Antarctic stations']],
  ['F', 'br-noronha', 'Fernando de Noronha', []],
  ['M', 'br-martim-vaz', 'Otoci Martim Vaz', ['Trindade i Martim Vaz', 'Ilhas de Martim Vaz']],
  ['R', 'br-rocas', 'Atol Rocas', ['Atol das Rocas', 'Fernando de Noronha (DXCC)']],
  ['S', 'br-peter-paul', 'Otočje Svetog Petra i Pavla', ['Penedos de São Pedro e São Paulo']],
  ['T', 'br-trindade', 'Otok Trindade', ['Trindade i Martim Vaz', 'Ilha de Trindade']],
];
const fccTerritorialRows = new Set(['us-alaska', 'us-hawaii', 'AS', 'GU', 'MP', 'PR', 'VI']);
const fccTerritorialNote = 'Pri FCC-ovoj dodjeli područje se utvrđuje prema regiji poštanske adrese. Za stvarno mjesto rada potreban je dodatni kontekst.';

const ctyBrazilOceanic = new Set(['PY0F', 'PY0S', 'PY0T']);
const brazilSpecialPrefixes = ['PP', 'PQ', 'PR', 'PS', 'PT', 'PV', 'PW', 'PX'];
const brazilSpecialShared = ['ZV', 'ZW', 'ZX', 'ZY', 'ZZ'];

function brazilRegionInfo(placeInfo, id, name, aliases) {
  const info = placeInfo(id, name);
  return {...info, aliases: unique([...info.aliases, ...aliases])};
}

const referenceMarkers = {
  '4U1I': ['Oznaka radijskog entiteta pri sjedištu ITU-a. Dokumentirane su pojedinačne posebne postaje.'],
  '4U1U': ['Oznaka radijskog entiteta pri sjedištu UN-a. Dokumentirane su pojedinačne posebne postaje.'],
  '*4U1V': ['Oznaka entiteta za natjecateljsko bodovanje. Uporaba ovisi o pravilima natjecanja.'],
  'BS7': ['Oznaka radijskog entiteta za rijetke posebne aktivacije grebena.'],
};

const historicalSouthAfricanPlaces = {
  'za-h5': 'Bophuthatswana',
  'za-s4': 'Ciskei',
  'za-s8': 'Transkei',
  'za-v9': 'Venda',
};

const allocationOnly = {
  HM: 'HMA – HMZ',
  P6: 'P6A – P6Z',
  P7: 'P7A – P7Z',
  P8: 'P8A – P8Z',
  P9: 'P9A – P9Z',
};

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function readTerritoryInventory(html) {
  const inventory = new Map();
  for (const row of html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)) {
    const columns = [...row[1].matchAll(/<td>\s*([\s\S]*?)\s*<\/td>/g)].map((match) => match[1]);
    if (columns[1] !== 'World') continue;
    const [m49, iso, alpha3] = columns.slice(9, 12);
    if (!/^\d{3}$/.test(m49) || !/^[A-Z]{2}$/.test(iso) || !/^[A-Z]{3}$/.test(alpha3)) {
      throw new Error('Invalid UN M49 record');
    }
    inventory.set(iso, {m49, iso, alpha3});
  }
  if (inventory.size !== 248) throw new Error(`Expected 248 M49 areas, got ${inventory.size}. Review source changes.`);
  // The UN M49 table groups Taiwan under China. Taiwan is an ISO 3166 entry and radio entity.
  inventory.set('TW', {m49: '158', iso: 'TW', alpha3: 'TWN'});
  return inventory;
}

export function parseCountryFiles(raw) {
  return raw.trim().split(';').map((record) => record.trim()).filter(Boolean).map((record) => {
    const [header, ...body] = record.split(/\r?\n/);
    const columns = header.split(':').map((field) => field.trim());
    if (columns.length !== 9) throw new Error(`Unrecognized CTY header: ${header}`);
    const [name, , , , , , , key] = columns;
    const patterns = body.join('').split(',').map((token) => token.trim())
      .filter((token) => token && !token.startsWith('='))
      .map((token) => {
        const [prefix] = token.split(/[([<{~]/, 1);
        if (!/^[A-Z0-9]+$/.test(prefix)) throw new Error(`Unrecognized CTY prefix: ${prefix}`);
        return {prefix, zoneOverride: token !== prefix};
      });
    return {name, key, patterns};
  });
}

function readPlaceMappings(input) {
  const places = new Map();
  for (const row of input.split(/\r?\n/)) {
    if (!row || row.startsWith('#')) continue;
    const [key, id, name] = row.split('|');
    if (!key || !id || places.has(key)) throw new Error(`Invalid Croatian place mapping: ${row}`);
    places.set(key, {id, name});
  }
  return places;
}

function makePlaceInfo(hr, en) {
  return (id, explicitName) => {
    const iso = id.length === 2 ? id : id.split('-')[0].toUpperCase();
    const place = explicitName || countryNameOverrides[id] || hr[id];
    if (!place) throw new Error(`No Croatian place name for ${id}`);
    const aliases = unique([
      ...(placeAliases[id] ?? []),
      id.length === 2 && en[id],
      id.length > 2 && iso.length === 2 && (countryNameOverrides[iso] || hr[iso]),
    ]).filter((alias) => alias !== place);
    return {id, place, aliases, ...(iso.length === 2 && iso !== 'XK' ? {iso} : {})};
  };
}

export function normalizeFamilies(cty) {
  const territoriesByPrefix = new Map();
  for (const entity of cty) {
    for (const {prefix} of entity.patterns) {
      if (!territoriesByPrefix.has(prefix)) territoriesByPrefix.set(prefix, new Set());
      territoriesByPrefix.get(prefix).add(entity.key);
    }
  }
  return cty.map((entity) => ({
    ...entity,
    patterns: entity.patterns.filter(({prefix, zoneOverride}) => {
      if (!zoneOverride || prefix.length <= 2) return true;
      for (let length = prefix.length - 1; length >= 1; length -= 1) {
        const broader = territoriesByPrefix.get(prefix.slice(0, length));
        if (broader) return broader.size !== 1 || !broader.has(entity.key);
      }
      return true;
    }),
  }));
}

function makeRows(cty, placeMappings, placeInfo) {
  const rows = new Map();
  const places = new Map();
  const brazilRegions = new Map(brazilOceanicRegions.map(([code, id, name, aliases]) => [
    code, brazilRegionInfo(placeInfo, id, name, aliases),
  ]));

  function addRow(info, prefix, status, trainable, sourceId, notes, details) {
    const id = `${info.id.toLowerCase()}-${prefix.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    rows.set(id, {
      id,
      prefix,
      place: info.place,
      territoryId: info.id,
      ...(info.iso ? {iso: info.iso} : {}),
      ...(info.aliases.length ? {aliases: info.aliases} : {}),
      ...(notes ? {notes} : {}),
      trainable,
      sourceId,
      status,
      ...details,
    });
  }

  for (const entity of cty) {
    const mapping = placeMappings.get(entity.key);
    if (!mapping) throw new Error(`No Croatian place mapping for ${entity.key}`);
    const info = placeInfo(mapping.id, mapping.name);
    info.aliases = unique([...info.aliases, entity.name]).filter((alias) => alias !== info.place);
    places.set(info.id, info);

    if (!entity.patterns.length) {
      const [detail] = referenceMarkers[entity.key] || [];
      addRow(
        info,
        entity.key.replace(/^\*/, '').toUpperCase(),
        'contextual',
        false,
        countryFiles,
        detail || 'Oznaka radijskog entiteta u DXCC/CTY evidenciji. U pregledanom izvoru dostupne su pojedinačne pozivne oznake, bez zasebne obitelji prefiksa.',
        {kind: 'entity'},
      );
      continue;
    }

    for (const {prefix} of entity.patterns) {
      if (ctyBrazilOceanic.has(entity.key)) {
        // Install CTY forms first so the regulator-confirmed families can replace their metadata.
        const area = brazilRegions.get(prefix.match(/0Z?([AFMRST])$/)?.[1]);
        const note = area
          ? 'CTY navodi taj obrazac. Anatel ga ne navodi kao važeći oblik za to područje u Tablicama III i V ili odredbama 12.10.7 i 12.10.8.'
          : 'CTY navodi taj obrazac za DXCC područje Fernando de Noronha. Oblik bez završnog slova područja sam po sebi ne određuje lokaciju prema Anatelovu aktu 3448.';
        addRow(area || placeInfo('BR'), prefix, 'unverified', false, countryFiles, note);
        continue;
      }
      if (info.id === 'cu-guantanamo' && prefix === 'KG4') {
        addRow(info, prefix, 'contextual', true, fccGuantanamo,
          'U.S. Navy dodjeljuje blok KG4AA – KG4ZZ amaterskim postajama u zaljevu Guantánamo. Taj oblik ima točno dva slova iza broja. Za sam prefiks KG4 treba provjeriti sufiks.');
        continue;
      }
      const note = geographicNotes[info.id] || geographicNotes[entity.key];
      if (info.id === 'KP') {
        if (prefix === 'P5') addRow(info, prefix, 'contextual', true, 'arrl-dprk', note);
        else if (allocationOnly[prefix]) {
          addRow(info, prefix, 'allocation', false, ituAllocations,
            `${allocationOnly[prefix]} pripada međunarodnoj dodjeli. Amaterska uporaba te serije nije potvrđena.`,
            {kind: 'allocation'});
        }
        continue;
      }
      // Ofcom allows G and M cores throughout their licensing territory.
      if (info.id === 'gb-eng' && (prefix === 'G' || prefix === 'M')) continue;
      const sourceId = info.id === 'XK' ? 'arkep'
        : info.id === 'us-kure' && prefix === 'KH7K' ? 'arrl-kure' : countryFiles;
      const scoped = entity.key.startsWith('*') || info.id.length > 2 || Boolean(note);
      const territorialNote = fccTerritorialRows.has(info.id) ? fccTerritorialNote : undefined;
      addRow(info, prefix, scoped ? 'contextual' : 'amateur', true, sourceId, note || territorialNote);
    }
  }

  for (const [id, name] of reviewedAdditionalAreas) places.set(id, placeInfo(id, name));

  const southGeorgia = placeInfo('GS');
  addRow(southGeorgia, 'VP0', 'contextual', true, southGeorgiaCallsigns,
    'Ofcom je dodijelio VP0 Južnoj Georgiji i Južnim Sendvičkim otocima te Britanskom Antarktičkom Teritoriju. Za razlikovanje je potreban cijeli oblik oznake ili podatak o postaji.');
  for (const [id, suffix] of [['gs-south-georgia', 'G'], ['gs-south-sandwich', 'S']]) {
    const prefix = 'VP0' + suffix;
    addRow(southGeorgia, prefix, 'contextual', true, southGeorgiaCallsigns,
      'Pravila za cijelo područje Južne Georgije i Južnih Sendvičkih otoka uz VP0 dopuštaju sufiks od dva ili tri slova koji počinje s G ili S.');
    addRow(places.get(id), prefix, 'contextual', false, countryFiles,
      'Country Files razlikuje ta dva radijska entiteta. Pravila za izdavanje dozvola dopuštaju oba oblika na razini cijelog teritorija.');
  }
  addRow(places.get('aq-british-antarctic-territory'), 'VP0', 'contextual', false, southGeorgiaCallsigns,
    'Ofcom je dodijelio VP0 i Britanskom Antarktičkom Teritoriju. U izvješću regulatora za 2025. priprema načina izdavanja dozvola još je u tijeku.');
  addRow(places.get('FK'), 'VP8', 'amateur', true, southGeorgiaCallsigns,
    'VP8 je serija Falklandskih otoka. Za uporabu falklandske dozvole izvan otoka vrijede pravila drugog područja.');
  addRow(places.get('sh-st-helena'), 'ZD7', 'contextual', true, saintHelenaCallsigns,
    'Službeni obrazac za amatersku dozvolu na Svetoj Heleni koristi seriju ZD7.');
  addRow(places.get('PN'), 'VP6', 'contextual', true, ituBulletin,
    'ITU navodi VP6 za Pitcairn i pripadajuće otoke Henderson, Ducie i Oeno. Sam prefiks ne razlikuje pojedini otok.');
  addRow(places.get('IO'), 'VQ9', 'contextual', true, ituBulletin,
    'ITU navodi oblik VQ9 s tri slova iza broja za postaje na otočju Chagos, uključujući Diego Garciju.');

  const cayman = places.get('KY');
  addRow(cayman, 'ZF', 'contextual', true, caymanCallsigns,
    'Kajmanski regulator navodi više lokalnih oblika ZF. Posjetitelji prema preporuci CEPT-a koriste i ZF/ ispred svoje matične pozivne oznake.');
  addRow(cayman, 'ZF2', 'contextual', true, caymanCallsigns,
    'OfReg izdaje ZF2 posjetiteljima i rezidentima koji dobiju lokalnu amatersku dozvolu.');
  for (const [id, prefix] of [['ky-grand-cayman', 'ZF1'], ['ky-little-cayman', 'ZF8'], ['ky-cayman-brac', 'ZF9']]) {
    addRow(places.get(id), prefix, 'contextual', true, caymanCallsigns,
      'OfReg dodjeljuje ovaj oblik domaćim operatorima prema adresi glavne postaje.');
  }

  rows.delete('mu-agalega-3b7');
  for (const [id, prefix] of [['mu-agalega', '3B6'], ['mu-st-brandon', '3B7'], ['MU', '3B8'], ['mu-rodrigues', '3B9']]) {
    const area = places.get(id);
    addRow(area, prefix, 'amateur', true, mauritianCallsigns,
      'Mauricijski regulator ICTA propisuje ovaj mjesni prefiks za redovne i posebne amaterske oznake. Posjetitelj ga može upotrijebiti ispred svoje matične oznake prema dozvoli.');
    addRow(area, prefix + 'B', 'contextual', true, mauritianCallsigns,
      'Dodatno slovo B označava format dozvole razreda B za ovo područje.');
  }

  const kenya = places.get('KE');
  addRow(kenya, '5Y', 'contextual', true, kenyanCallsigns,
    'Kenijski regulator koristi 5Y sa znamenkom od 2 do 9 za radijske klubove.');
  addRow(kenya, '5Z', 'amateur', true, kenyanCallsigns,
    'Kenijski regulator koristi 5Z za osobne amaterske oznake. Posjetiteljska oznaka može početi s 5Z/ prema izdanoj dozvoli.');
  for (const [prefix, licence] of [['5Z1', 'Foundation'], ['5Z2', 'Intermediate'], ['5Z4', 'Full']]) {
    addRow(kenya, prefix, 'amateur', true, kenyanCallsigns, `Kenijski regulator navodi ovaj oblik za dozvolu razreda ${licence}.`);
  }
  addRow(kenya, '5Z5', 'unverified', false, ituBulletin,
    'Kenijska tablica ITU-a navodi ovu seriju za eksperimentalne postaje.');

  for (const [id, prefix, notes] of [
    ['BW', 'A22', 'Tablica ITU-a navodi A22 za amaterske postaje u Bocvani.'],
    ['MA', 'CN2', 'Jedna od dviju amaterskih serija koje za Maroko navodi tablica ITU-a.'],
    ['MA', 'CN8', 'Jedna od dviju amaterskih serija koje za Maroko navodi tablica ITU-a.'],
    ['MG', '5R8', 'Tablica ITU-a navodi 5R8 za amaterske postaje na Madagaskaru.'],
    ['MW', '7Q7', 'Tablica ITU-a navodi 7Q7 za amaterske postaje u Malaviju.'],
    ['NA', 'V50', 'Tablica ITU-a navodi V50 za namibijske amaterske postaje s ograničenom dozvolom.'],
    ['NA', 'V51', 'Tablica ITU-a navodi V51 za namibijske amaterske postaje s punom dozvolom.'],
    ['SC', 'S79', 'Tablica ITU-a navodi S79 za amaterske postaje na Sejšelima.'],
    ['TZ', '5H', 'Tablica ITU-a navodi 5H3 za kopneni dio Tanzanije i 5H1 za Zanzibar.'],
    ['tz-mainland', '5H3', 'Tablica ITU-a povezuje 5H3 s kopnenim dijelom Tanzanije.'],
    ['tz-zanzibar', '5H1', 'Tablica ITU-a povezuje 5H1 sa Zanzibarom.'],
    ['UG', '5X5', 'Tablica ITU-a navodi 5X5 za amaterske postaje u Ugandi.'],
    ['ZM', '9J2', 'Tablica ITU-a navodi 9J2 za amaterske postaje u Zambiji.'],
    ['FJ', '3D2', 'Tablica ITU-a navodi 3D2 s dvoslovnim završetkom za amaterske postaje na Fidžiju.'],
    ['TO', 'A3', 'Za amaterske postaje na Tongi tablica ITU-a navodi uži oblik A35 s dva završna slova.'],
    ['TO', 'A35', 'Tablica ITU-a navodi A35 s dvoslovnim završetkom za amaterske postaje na Tongi.'],
  ]) {
    addRow(places.get(id), prefix, 'amateur', true, ituBulletin, notes);
  }
  for (let digit = 1; digit <= 9; digit += 1) {
    addRow(places.get('ZW'), 'Z2' + digit, 'amateur', true, ituBulletin,
      'Tablica ITU-a navodi raspon Z21AA do Z29ZZ za amaterske postaje u Zimbabveu.');
  }

  const allDigits = '0123456789';
  const digitsOneToNine = '123456789';
  // ITU OB 1350 reports formats supplied by the administrations. National rules take precedence.
  for (const [id, stems, digits, notes, status = 'amateur'] of [
    ['BG', ['LZ'], digitsOneToNine, 'Tablica navodi LZ sa znamenkama od 1 do 9 i završetkom do tri slova.'],
    ['CZ', ['OK'], '1234567', 'Tablica ITU-a za redovne amaterske postaje navodi OK, znamenku i jedno do tri slova.'],
    ['CZ', ['OL'], allDigits, 'Prema tablici ITU-a, OL se rabi za natjecateljske i izvanredne amaterske oznake.', 'contextual'],
    ['DK', ['5P', '5Q', 'OU', 'OV', 'OZ'], allDigits, 'U danskoj amaterskoj seriji iza znamenke slijedi do četiri znaka, od kojih je posljednji slovo.'],
    ['FO', ['OY'], digitsOneToNine, 'Tablica ITU-a navodi OY, znamenku od 1 do 9 i jedno do tri slova.'],
    ['GL', ['OX'], digitsOneToNine, 'Tablica ITU-a navodi OX, znamenku od 1 do 9 i dva ili tri slova.'],
    ['HU', ['HA', 'HG'], allDigits, 'Iza HA ili HG slijedi znamenka od 0 do 9. Završetak ima najviše četiri znaka, a posljednji je slovo.'],
    ['IS', ['TF'], '', 'U tablici ITU-a nakon TF slijede područna znamenka i jedno do tri slova. Za početničku dozvolu zadnje je slovo N.'],
    ['SE', ['SA', 'SH', 'SI', 'SJ', 'SK', 'SL', 'SM'], '', 'ITU navodi ovu amatersku seriju za Švedsku.'],
    ['SE', ['7S', '8S'], '', 'ITU navodi ovu seriju kao iznimni amaterski oblik.', 'contextual'],
    ['DZ', ['7X'], '02345', 'Za amatersku seriju ITU navodi znamenke 0, 2, 3, 4 i 5 s dva ili tri završna slova.'],
    ['GH', ['9G'], '', 'ITU navodi 9G1 za domaće i 9G5 za strane radioamatere.'],
    ['SN', ['6W'], '1', 'Tablica navodi amaterski raspon 6W1AA – 6W1ZZ.'],
    ['TN', ['3V'], '8', 'Tablica ITU-a navodi 3V8 s dva završna slova za amaterske postaje.'],
    ['BH', ['A9'], allDigits, 'ITU navodi A9, znamenku od 0 do 9 i dva do četiri završna znaka, od kojih je posljednji slovo.'],
    ['IR', ['EP'], digitsOneToNine, 'Za iranske amaterske postaje tablica navodi EP1AA – EP9ZZ.'],
    ['IQ', ['YI'], '1', 'Za iračke amaterske postaje tablica navodi YI1 s tri završna slova.'],
    ['JO', ['JY'], digitsOneToNine, 'ITU navodi amaterski raspon JY1AA – JY9ZZ.'],
    ['KR', ['HL'], digitsOneToNine, 'Vlastite amaterske oznake u tablici počinju s HL i znamenkom od 1 do 9, uz dva ili tri završna slova.'],
    ['LB', ['OD'], '5', 'ITU navodi OD5 s dva slova na kraju za amaterske postaje.'],
    ['OM', ['A4'], '012345678', 'Tablica navodi A40AA – A48ZZ za amaterske postaje u Omanu.'],
    ['BO', ['CP'], digitsOneToNine, 'Znamenka označuje jedan od devet departmana. Iza nje slijede dva slova.'],
    ['SV', ['YS'], '1234', 'ITU i nacionalni materijal navode ovu znamenku za El Salvador. Za točna područja provjeri važeću nacionalnu tablicu.'],
    ['GT', ['TG'], '456789', 'Kod ove serije znamenka označuje skupinu departmana, a slijede dva završna slova.'],
    ['NI', ['YN'], digitsOneToNine, 'ITU za Nikaragvu navodi područnu znamenku te dva ili tri završna slova.'],
    ['PY', ['ZP'], digitsOneToNine, 'Za redovne amaterske postaje znamenka označuje područje, a prvo završno slovo ne može biti I, O ili Q.'],
    ['GY', ['8R'], '123', 'ITU navodi ovu seriju za amaterske i eksperimentalne postaje u Gvajani. Slijede tri slova.', 'contextual'],
    ['SR', ['PZ'], '23456789', 'Tablica navodi ovu seriju za amaterske i eksperimentalne postaje u Surinamu.', 'contextual'],
  ]) {
    for (const stem of stems) {
      for (const digit of ['', ...digits]) addRow(places.get(id), stem + digit, status, true, ituBulletin, notes);
    }
  }

  for (const [id, prefix, notes, status = 'amateur'] of [
    ['BN', 'V85', 'U tablici ITU-a ovaj oblik ima dva ili tri završna slova za HF/VHF ili jedno za VHF.'],
    ['CZ', 'OK0', 'Tablica ITU-a navodi poseban amaterski oblik OK0 s dva ili tri završna slova.', 'contextual'],
    ['CZ', 'OK8', 'ITU navodi OK8 za strane radioamatere.', 'contextual'],
    ['GH', '9G1', 'Tablica navodi ovaj oblik za domaće radioamatere u Gani.'],
    ['GH', '9G5', 'Tablica navodi ovaj oblik za strane radioamatere u Gani.', 'contextual'],
    ['KR', 'HL0', 'ITU navodi ovaj oblik za amaterske skupine, s dva ili tri završna slova.', 'contextual'],
    ['PY', 'ZP0', 'ITU navodi znamenku 0 za amaterske postaje u posebnim prilikama.', 'contextual'],
    ['VU', 'YJ8', 'Redovna amaterska serija Vanuatua u tablici ITU-a.'],
    ['VU', 'YJ8N', 'ITU u tablici navodi ovaj oblik za početnike.', 'contextual'],
    ['VU', 'YJ8V', 'ITU u tablici navodi ovaj oblik za ograničenu dozvolu na VHF-u.', 'contextual'],
  ]) {
    addRow(places.get(id), prefix, status, true, ituBulletin, notes);
  }

  for (const [id, prefix] of [
    ['CZ', 'OK9'], ['DZ', '7X6'], ['DZ', '7X7'], ['GH', '9G2'], ['SN', '6V3'], ['TN', 'TS8'],
    ['KR', '6M2'], ['KR', '6N2'], ['LB', 'OD9'], ['OM', 'A49'],
  ]) {
    addRow(places.get(id), prefix, 'unverified', false, ituBulletin,
      'Ovaj je oblik u tablici ITU-a naveden za eksperimentalne postaje.');
  }
  for (const digit of '56789') {
    addRow(places.get('SV'), 'YS' + digit, 'contextual', false, ituBulletin,
      'Tablica ITU-a navodi i ovu znamenku. Domaći izvor opisuje drukčiju podjelu područja, pa je taj oblik ovdje za provjeru izvora.');
  }
  const israel = places.get('IL');
  for (const prefix of ['4X', '4Z', '4X1', '4X4', '4X6', '4X8', '4Z1', '4Z4', '4Z5', '4Z7', '4Z9']) {
    addRow(israel, prefix, 'amateur', true, ituBulletin,
      'Jedna od amaterskih serija prijavljenih ITU-u za Izrael. Puni prijavljeni oblik ima dva ili tri završna slova.');
  }

  const belize = places.get('BZ');
  addRow(belize, 'V3', 'amateur', true, belizeanCallsigns, 'Belizeanski regulator razlikuje serije V31 i V32 prema razredu dozvole.');
  addRow(belize, 'V31', 'amateur', true, belizeanCallsigns, 'PUC dodjeljuje V31 razredu General.');
  addRow(belize, 'V32', 'amateur', true, belizeanCallsigns, 'PUC dodjeljuje V32 razredu Technician.');

  const costaRica = places.get('CR');
  addRow(costaRica, 'TI', 'amateur', true, costaRicanCallsigns, 'Kostarikanski pravilnik navodi TI i znamenku područja pri dodjeli.');
  addRow(costaRica, 'TI0', 'contextual', true, costaRicanCallsigns, 'Ovu seriju koristi radioamaterska udruga prema članku 21.');
  for (const [index, province] of ['San José', 'Cartago', 'Heredia', 'Alajuela', 'Limón', 'Guanacaste', 'Puntarenas'].entries()) {
    addRow(costaRica, 'TI' + (index + 2), 'amateur', true, costaRicanCallsigns,
      `U članku 9. znamenka pri dodjeli odgovara području ${province}.`);
  }
  addRow(places.get('cr-cocos'), 'TI9', 'contextual', true, costaRicanCallsigns,
    'Pravilnik propisuje posebnu dodjelu za otok Cocos i dopuštenje za ulazak na otok.');
  for (const [id, prefix] of [['CR', 'TE'], ['cr-cocos', 'TE9']]) {
    addRow(places.get(id), prefix, 'contextual', false, countryFiles,
      'Oblik se pojavljuje u ranijim ili općim izvorima. Posebni pravilnik za amaterske postaje navodi oblike TI za ovu uporabu.');
  }

  const honduras = places.get('HN');
  addRow(honduras, 'HR', 'amateur', true, honduranCallsigns, 'CONATEL razlikuje redovne serije prema razredu i području postaje.');
  addRow(honduras, 'HQ', 'contextual', true, honduranCallsigns, 'CONATEL navodi HQ za početnike i za posebno odobrene događaje, uz različite sufikse.');
  addRow(honduras, 'HR0', 'contextual', true, honduranCallsigns, 'CONATEL navodi HR0 za javne i privatne organizacije.');
  for (const digit of digitsOneToNine) {
    addRow(honduras, 'HR' + digit, 'amateur', true, honduranCallsigns, 'Znamenka označuje područje, a sufiks ovisi o razredu dozvole.');
    addRow(honduras, 'HQ' + digit, 'contextual', true, honduranCallsigns,
      'Za početnički razred slijede tri slova. Posebna prigodna oznaka ima drukčiji oblik.');
  }

  const uruguay = places.get('UY');
  addRow(uruguay, 'CX', 'amateur', true, uruguayanCallsigns,
    'URSEC navodi CX za redovne oznake i određene posebne dodjele.');
  for (const digit of digitsOneToNine) {
    addRow(uruguay, 'CX' + digit, 'amateur', true, uruguayanCallsigns,
      'U redovnoj seriji prvo završno slovo ovisi o području prebivališta ili postaje prema kategoriji.');
  }
  addRow(uruguay, 'CX0', 'contextual', true, uruguayanCallsigns, 'URSEC navodi ovo kao izdvojeno područje dodjele za institucije i posebne namjene.');
  for (const prefix of ['CV', 'CW']) {
    addRow(uruguay, prefix, 'contextual', true, uruguayanCallsigns,
      'URSEC dopušta ovaj oblik za posebne amaterske oznake. Iza prefiksa slijedi znamenka od 0 do 9.');
  }

  const argentina = places.get('AR');
  for (const stem of ['LU', 'LW', 'AY', 'AZ']) {
    addRow(argentina, stem, 'amateur', true, argentineCallsigns,
      'ENACOM navodi ovu seriju među redovnim argentinskim pozivnim oznakama.');
    for (const digit of allDigits) {
      addRow(argentina, stem + digit, 'amateur', true, ituBulletin,
        'ITU navodi znamenku od 0 do 9. U prijavljenom obrascu prvo završno slovo označuje pokrajinu.');
    }
  }

  for (const [prefix, example] of [
    ['L2', 'L26M'],
    ['L3', 'L33M'],
    ['L4', 'L41DZ'],
    ['L5', 'L50HLK'],
    ['L6', 'L64D'],
    ['L7', 'L74V'],
    ['L8', 'L81M'],
    ['L9', 'L90DT'],
    ['LO', 'LO7H'],
    ['LP', 'LP7F'],
    ['LQ', 'LQ3H'],
    ['LR', 'LR5E'],
    ['LS', 'LS1E'],
    ['LT', 'LT4A'],
    ['LV', 'LV2D'],
  ]) {
    addRow(argentina, prefix, 'contextual', true, argentineSpecialRegistry,
      'ENACOM je u registru od 16. rujna 2026. zabilježio posebnu amatersku oznaku ' + example + '.',
      {documentedUse: true});
  }
  addRow(argentina, 'L1', 'unverified', false, countryFiles,
    'Country Files navodi ovaj oblik. Nema ga u pregledanom registru posebnih oznaka ENACOM-a ni u popisu međunarodnih serija za Argentinu.');

  const panama = places.get('PA');
  for (const stem of ['3E', '3F', 'H3', 'H8', 'H9', 'HO', 'HP']) {
    addRow(panama, stem, 'amateur', true, panamanianCallsigns,
      'Panamski propis za amaterske postaje koristi međunarodnu seriju Paname, područnu znamenku i jedno do tri slova.');
  }
  for (const digit of digitsOneToNine) {
    addRow(panama, 'HP' + digit, 'amateur', true, panamanianCallsigns,
      'Znamenka označuje područje uobičajenog rada postaje prema člancima 24. i 25.');
  }
  addRow(panama, 'HP0', 'contextual', true, panamanianCallsigns,
    'Znamenka 0 predviđena je za privremene pozivne oznake udruženja za natjecanja ili posebne aktivnosti.');

  const peru = places.get('PE');
  addRow(peru, 'OA', 'amateur', true, peruvianCallsigns, 'Peruanski MTC dodjeljuje amaterske oznake s brojem radijskog područja.');
  for (const digit of digitsOneToNine) {
    addRow(peru, 'OA' + digit, 'amateur', true, peruvianCallsigns,
      'MTC u članku 28. navodi devet domaćih radijskih područja. ITU bilten navodi amaterski oblik OA s područnom znamenkom.');
  }
  addRow(peru, '4T', 'contextual', true, ituBulletin, 'ITU navodi posebne privremene amaterske dodjele s ovim prefiksom.');
  for (const stem of ['OB', 'OC']) {
    addRow(peru, stem, 'allocation', false, ituAllocations,
      'Međunarodna dodjela za Peru. Pregledani izvori za redovne amaterske postaje navode oblik OA.');
  }

  const ecuador = places.get('EC');
  for (const [stem, status, notes] of [
    ['HC', 'amateur', 'ARCOTEL propisuje HC za redovne amaterske oznake uz broj područja.'],
    ['HD', 'contextual', 'ARCOTEL dodjeljuje HD za odobrene posebne događaje.'],
  ]) {
    addRow(ecuador, stem, status, true, ecuadorianCallsigns, notes);
    for (const digit of '1234567') addRow(ecuador, stem + digit, status, true, ecuadorianCallsigns, notes);
    addRow(places.get('ec-galapagos'), stem + '8', status, true, ecuadorianCallsigns,
      notes + ' Znamenka 8 odnosi se na Galápagos.');
  }
  addRow(places.get('aq-ecuador-maldonado'), 'HC9', 'contextual', true, ecuadorianCallsigns,
    'ARCOTEL navodi područje 9 za ekvadorsku postaju Maldonado na Antarktici.');

  const colombia = places.get('CO');
  const colombianAreaZero = 'Znamenka 0 pokriva kolumbijska otočna područja i pomorsku pokretnu službu. Za razlikovanje otoka treba dodatni podatak.';
  for (const [stem, status, notes] of [
    ['HJ', 'amateur', 'Kolumbijski drugi razred dozvole koristi HJ.'],
    ['HK', 'amateur', 'Kolumbijski prvi i napredni razred te registrirane udruge mogu koristiti HK.'],
    ['5J', 'contextual', 'Ministarstvo može privremeno odobriti ovaj oblik za posebne događaje.'],
    ['5K', 'contextual', 'Ministarstvo može privremeno odobriti ovaj oblik za posebne događaje.'],
  ]) {
    addRow(colombia, stem, status, true, colombianCallsigns, notes);
    for (const digit of digitsOneToNine) {
      addRow(colombia, stem + digit, status, true, colombianCallsigns,
        notes + ' Znamenka označuje propisano područje.');
    }
    addRow(colombia, stem + '0', 'contextual', true, colombianCallsigns, notes + ' ' + colombianAreaZero,
      {aliases: unique([...colombia.aliases, 'San Andrés', 'Providencia', 'Malpelo'])});
    addRow(places.get('co-san-andres'), stem + '0', 'contextual', false, colombianCallsigns, colombianAreaZero);
  }
  for (const prefix of ['HJ0M', 'HK0M']) {
    addRow(places.get('co-malpelo'), prefix, 'contextual', false, countryFiles,
      'Country Files povezuje ovaj oblik s otokom Malpelo. Za stvarnu lokaciju provjeri punu pozivnu oznaku i okolnosti veze.');
  }

  const chile = places.get('CL');
  const chileanAreaZero = 'Znamenka 0 obuhvaća više otočnih područja i svemirske postaje. Prvo slovo otočnog sufiksa razlikuje područja.';
  for (const [stem, licence] of [['CA', 'Novicio'], ['CD', 'Aspirante'], ['CE', 'General'], ['XQ', 'Superior']]) {
    const notes = `SUBTEL navodi ovaj prefiks za razred ${licence}.`;
    addRow(chile, stem, 'amateur', true, chileanCallsigns, notes);
    for (const digit of '12345678') {
      addRow(chile, stem + digit, 'amateur', true, chileanCallsigns, notes + ' Znamenka označuje područje prema tablici.');
    }
    addRow(chile, stem + '9', 'contextual', true, chileanCallsigns,
      'Područje 9 uključuje čileansku pokrajinu Antártica Chilena, u kojoj je i Cabo de Hornos.');
    addRow(chile, stem + '0', 'contextual', true, chileanCallsigns, chileanAreaZero);
    for (const [area, letter] of [['cl-easter', 'Y'], ['cl-juan-fernandez', 'Z'], ['cl-islands-x', 'X']]) {
      addRow(places.get(area), stem + '0' + letter, 'contextual', true, chileanCallsigns,
        `Čileanski pravilnik navodi ${letter} kao početak sufiksa za ovo područje.`);
    }
  }
  for (const stem of ['3G', 'CB', 'XR']) {
    addRow(chile, stem, 'contextual', true, chileanCallsigns,
      'Posebna oznaka prema odobrenju SUBTEL-a. Puni oblik ovisi o namjeni.');
  }
  addRow(chile, 'CC', 'unverified', false, countryFiles,
    'Country Files povezuje ovaj oblik s Čileom. U pregledanom popisu amaterskih serija SUBTEL-a taj oblik nije naveden.');
  for (const row of rows.values()) {
    const { territoryId, prefix } = row;
    const broadEaster = territoryId === 'cl-easter' && prefix.endsWith('0');
    const narrowX = territoryId === 'cl-san-felix';
    const unresolvedZ = territoryId === 'cl-juan-fernandez' && !/^(CA|CD|CE|XQ)0Z$/.test(prefix);
    if (!broadEaster && !narrowX && !unresolvedZ) continue;
    const notes = narrowX
      ? 'Country Files povezuje ovaj oblik sa San Félixom i San Ambrosiom. Čileanski pravilnik slovo X veže i uz Sala y Gómez.'
      : 'Country Files bilježi ovaj oblik. Za točnu otočnu dodjelu usporedi ga s pravilnikom i kontekstom posebne postaje.';
    addRow(places.get(territoryId), prefix, 'contextual', false, countryFiles, notes);
  }

  const belgium = places.get('BE');
  addRow(belgium, 'ON', 'amateur', true, belgianPersonal, 'BIPT dodjeljuje osobne oznake iz serije ON. Znamenka ovisi o razredu certifikata.');
  for (const digit of digitsOneToNine) {
    const licence = digit === '2' ? 'B' : digit === '3' ? 'C' : 'A';
    addRow(belgium, 'ON' + digit, 'amateur', true, belgianPersonal,
      `BIPT navodi ovaj oblik za razred ${licence}, uz dva ili tri završna slova.`);
  }
  addRow(belgium, 'ON0', 'contextual', true, ituBulletin, 'U prijavljenoj belgijskoj tablici ITU-a ON0 je oblik za automatske amaterske postaje.');
  for (const prefix of ['OP', 'OQ', 'OR', 'OS', 'OT']) {
    addRow(belgium, prefix, 'contextual', true, belgianClubs,
      'BIPT dopušta ovaj prefiks registriranim klubovima za odobrene događaje.');
  }

  addRow(belgium, 'OO', 'contextual', true, 'be-bipt-short-callsigns',
    'BIPT navodi OO kao dodatnu kratku oznaku na zahtjev. Iza prefiksa slijede jedna znamenka i jedno završno slovo.');

  const estonia = places.get('EE');
  addRow(estonia, 'ES', 'amateur', true, estonianCallsigns, 'Estonska oznaka počinje s ES, a zatim dolazi broj područja i sufiks.');
  for (const digit of '012345678') {
    addRow(estonia, 'ES' + digit, 'amateur', true, estonianCallsigns,
      'Broj se odnosi na registrirano područje postaje prema estonskoj tablici.');
  }
  addRow(estonia, 'ES9', 'contextual', true, estonianCallsigns, 'Oblik je namijenjen estonskom radioamaterskom savezu za uporabu na državnoj razini.');

  const lithuania = places.get('LT');
  addRow(lithuania, 'LY', 'amateur', true, lithuanianCallsigns, 'Litavske osobne, klupske i prigodne oznake koriste LY. Oblik završetka ovisi o vrsti dodjele.');
  addRow(lithuania, 'LY0', 'contextual', true, lithuanianCallsigns, 'U propisanom obrascu za repetitore i radiofarove iza LY0 dolaze tri slova.');

  for (const prefix of ['HF', 'SN', 'SO', 'SP', 'SQ', 'SR', '3Z']) {
    const automatic = prefix === 'SR';
    const notes = automatic
      ? 'UKE dodjeljuje SR postajama bez operatora, poput repetitora i radiofarova.'
      : 'Prema UKE-u iza prefiksa slijedi znamenka od 0 do 9 i sufiks koji završava slovom.';
    addRow(places.get('PL'), prefix, automatic ? 'contextual' : 'amateur', true, polishCallsigns, notes);
    for (const digit of allDigits) {
      addRow(places.get('PL'), prefix + digit, automatic ? 'contextual' : 'amateur', true, polishCallsigns, notes);
    }
  }

  for (const prefix of ['YO', ...[...'23456789'].map((digit) => 'YO' + digit)]) {
    addRow(places.get('RO'), prefix, 'amateur', true, romanianCallsigns,
      'ANCOM koristi YO za stalne oznake osobnih i klupskih postaja. Znamenka označuje područje registracije.');
  }
  for (const prefix of ['YO0', 'YO1', 'YP', 'YQ', 'YR']) {
    addRow(places.get('RO'), prefix, 'contextual', true, romanianCallsigns,
      'ANCOM navodi ovaj oblik za posebnu pozivnu oznaku.');
  }

  const norway = places.get('NO');
  addRow(norway, 'LA', 'amateur', true, norwegianLicenceGuide,
    'Nkom navodi LA sa znamenkom i tri završna slova kao jedan oblik osobne oznake pune dozvole. Serija LA obuhvaća i klupske oznake.');
  addRow(norway, 'LB', 'amateur', true, norwegianPersonal, 'Nkom za redovne osobne dodjele pune dozvole navodi LB, znamenku i dva slova.');
  addRow(norway, 'LC', 'amateur', true, norwegianLicenceGuide,
    'LC sa znamenkom i tri završna slova koristi ograničena norveška dozvola. Kratki oblik LC sa znamenkom i jednim slovom služi natjecanjima.');
  for (const digit of allDigits) {
    addRow(norway, 'LA' + digit, 'amateur', true, norwegianLicenceGuide,
      'Nkom navodi oblik LA sa znamenkom od 0 do 9 i tri završna slova za punu dozvolu. Dodjelu razmatra pojedinačno.');
    addRow(norway, 'LB' + digit, 'amateur', true, norwegianPersonal,
      'Oblik redovne osobne dodjele pune dozvole u uputi Nkom-a.');
    addRow(norway, 'LC' + digit, 'amateur', true, norwegianLicenceGuide,
      'Iza ove znamenke slijede tri slova kod ograničene norveške dozvole. Kratki natjecateljski oblik ima jedno završno slovo.');
  }
  for (const letter of 'DEFGHIJKLMN') {
    addRow(norway, 'L' + letter, 'amateur', true, 'nkom',
      'Pravilnik navodi raspon LA–LN za amaterski rad na norveškom kopnu. Taj raspon sam po sebi ne određuje namjenu pojedinog prefiksa.');
  }
  addRow(places.get('sj-jan-mayen'), 'JX', 'contextual', true, 'nkom', 'Norveški pravilnik navodi JX za Jan Mayen.');

  const mozambique = places.get('MZ');
  addRow(mozambique, 'C9', 'amateur', true, mozambicanCallsigns, 'Nacionalni dekret propisuje C9 i područnu znamenku između 1 i 7.');
  for (const [index, area] of ['grad i pokrajina Maputo', 'Gaza i Inhambane', 'Sofala i Manica', 'Zambézia', 'Tete', 'Nampula', 'Cabo Delgado i Niassa'].entries()) {
    addRow(mozambique, 'C9' + (index + 1), 'amateur', true, mozambicanCallsigns,
      `Tablica I navodi područje: ${area}.`);
  }

  for (const [id, prefix, notes] of [
    ['BI', '9U5', 'ITU bilten navodi 9U5 s dva završna slova za amaterske postaje.'],
    ['CV', 'D44', 'Prijavljeni amaterski raspon u ITU biltenu je D44AA – D44ZZ.'],
    ['GA', 'TR8', 'Prijavljeni amaterski raspon u ITU biltenu je TR8AA – TR8ZZ.'],
    ['GM', 'C53', 'ITU bilten navodi C53 s dva završna slova kao jedan dokumentirani amaterski oblik.'],
    ['RW', '9X5', 'ITU bilten navodi 9X5 s dva završna slova kao jedan dokumentirani amaterski oblik.'],
    ['MR', '5T5', 'ITU bilten navodi 5T5 s dva završna slova za amaterske postaje.'],
    ['ST', 'S92', 'ITU bilten navodi amaterski oblik S92 s dva završna slova.'],
    ['CI', 'TU2', 'ITU bilten navodi amaterski raspon TU2AA – TU2ZZ.'],
    ['CM', 'TJ1', 'ITU bilten navodi TJ1 s dva završna slova kao jedan dokumentirani amaterski oblik.'],
    ['SZ', '3DA0', 'ITU bilten navodi ovaj oblik s dva završna slova za punu amatersku dozvolu.'],
    ['SZ', '3DA1', 'ITU bilten navodi ovaj oblik s dva završna slova za ograničenu amatersku dozvolu.'],
    ['DJ', 'J28', 'ITU bilten navodi ovaj oblik s dva završna slova za stalnu amatersku dozvolu.'],
    ['SX', 'PJ7', 'ITU bilten navodi ovaj oblik s dva ili tri završna slova u Sint Maartenu.'],
  ]) {
    addRow(places.get(id), prefix, 'amateur', true, ituBulletin, notes);
  }
  for (const digit of digitsOneToNine) {
    addRow(places.get('BJ'), 'TY' + digit, 'amateur', true, ituBulletin,
      'ITU bilten navodi TY sa znamenkom od 1 do 9 i dva završna slova.');
  }
  addRow(places.get('DJ'), 'J20', 'contextual', true, ituBulletin, 'ITU navodi dva završna slova za privremenu dozvolu ili tri za poseban događaj.');
  addRow(places.get('MR'), '5T2', 'unverified', false, ituBulletin, 'Dvoslovni završetak uz 5T2 naveden je u ITU biltenu za eksperimentalne postaje.');
  for (const prefix of ['ZR8', 'ZS8', 'ZU8']) {
    addRow(places.get('za-marion'), prefix, 'contextual', true, ituBulletin,
      'U prijavljenoj tablici ITU-a znamenka 8 u ovoj seriji označuje područje otoka Marion.');
  }

  const barbados = places.get('BB');
  addRow(barbados, '8P', 'amateur', true, barbadosCallsigns, 'Na Barbadosu broj u amaterskoj oznaci razlikuje razrede i posjetitelje.');
  for (const [prefix, licence] of [['8P4', 'Foundation'], ['8P5', 'Intermediate'], ['8P6', 'Advanced']]) {
    addRow(barbados, prefix, 'amateur', true, barbadosCallsigns, `Službeni priručnik navodi ovaj oblik za razred ${licence}, s jednim do tri završna slova.`);
  }
  addRow(barbados, '8P9', 'contextual', true, barbadosVisitors,
    'Barbados ovu seriju uz dva završna slova pridržava radioamaterima u posjetu koji žive izvan države.');

  for (const [id, prefix] of [['bq-bonaire', 'PJ4'], ['bq-sint-eustatius', 'PJ5'], ['bq-saba', 'PJ6']]) {
    addRow(places.get(id), prefix, 'amateur', true, dutchCaribbeanCallsigns,
      'Regulator razlikuje otoke po broju. U redovnom obliku slijede dva ili tri slova.');
  }
  for (const prefix of ['PJ5', 'PJ6']) {
    addRow(places.get('bq-saba-eustatius'), prefix, 'contextual', false, countryFiles,
      'Zajedničko područje u katalogu Country Files. U propisu se Saba i Sveti Eustazije razlikuju po prefiksu.');
  }

  addRow(places.get('CW'), 'PJ2', 'amateur', true, curacaoCallsigns,
    'Pravilnik Curaçaa navodi dva ili tri završna slova za redovne oznake, a jedno za posebne odobrene postaje ili natjecanja.');

  const dominican = places.get('DO');
  addRow(dominican, 'HI', 'amateur', true, dominicanCallsigns, 'INDOTEL propisuje HI i znamenku područja ili posebne namjene.');
  addRow(dominican, 'HI0', 'contextual', true, dominicanCallsigns, 'INDOTEL navodi HI0 za eksperimentalne i znanstvene postaje i posebne događaje.');
  for (const [prefix, area] of [['HI1', 'Beata i Alto Velo'], ['HI2', 'Catalina, Catalinita i Saona']]) {
    addRow(dominican, prefix, 'amateur', true, dominicanCallsigns, `Propis navodi otoke: ${area}.`);
  }
  for (const digit of '3456789') addRow(dominican, 'HI' + digit, 'amateur', true, dominicanCallsigns,
    'INDOTEL navodi ovu znamenku za postaje na istočnom dijelu otoka Hispaniola.');

  const dominica = places.get('DM');
  addRow(dominica, 'J7', 'amateur', true, dominicaCallsigns, 'NTRC razvrstava pozivne oznake prema broju iza prefiksa J7.');
  for (const [digit, notes, status = 'contextual'] of [
    ['0', 'Posebni događaji.'],
    ['1', 'Komunikacije u izvanrednim okolnostima.'],
    ['2', 'Početna dozvola za državljane.', 'amateur'],
    ['3', 'Opća dozvola za državljane.', 'amateur'],
    ['4', 'Napredna dozvola za državljane.', 'amateur'],
    ['5', 'Dozvole za skupine i klubove.'],
    ['6', 'Početna dozvola za rezidente bez državljanstva ili posjetitelje.'],
    ['7', 'Dozvole za postaje ili repetitore.'],
    ['8', 'Opća dozvola za rezidente bez državljanstva ili posjetitelje.'],
    ['9', 'Napredna dozvola za rezidente bez državljanstva ili posjetitelje.'],
  ]) {
    addRow(dominica, 'J7' + digit, status, true, dominicaCallsigns, notes);
  }

  const saintLucia = places.get('LC');
  addRow(saintLucia, 'J6', 'amateur', true, saintLuciaCallsigns, 'NTRC razvrstava pozivne oznake prema broju iza prefiksa J6.');
  for (const [digit, notes, status = 'contextual'] of [
    ['0', 'Napredna dozvola za državljane.', 'amateur'],
    ['1', 'Komunikacije u izvanrednim okolnostima.'],
    ['2', 'Dozvole za postaje.'],
    ['4', 'Posebni događaji.'],
    ['5', 'Početna dozvola za rezidente bez državljanstva.'],
    ['6', 'Početna dozvola za državljane.', 'amateur'],
    ['7', 'Opća dozvola za rezidente bez državljanstva.'],
    ['8', 'Dozvole za redovite posjetitelje.'],
    ['9', 'Opća dozvola za državljane.', 'amateur'],
  ]) {
    addRow(saintLucia, 'J6' + digit, status, true, saintLuciaCallsigns, notes);
  }
  addRow(saintLucia, 'J63', 'unverified', false, saintLuciaCallsigns, 'NTRC u tablici vodi J63 kao nedodijeljen.');

  const cuba = places.get('CU');
  for (const [prefix, category] of [['CL', 'treću'], ['CM', 'drugu'], ['CO', 'prvu']]) {
    addRow(cuba, prefix, 'amateur', true, 'cu-mincom-77-2022',
      `Kubanski pravilnik propisuje ${prefix} za ${category} kategoriju. Iza prefiksa slijede znamenka područja i završna slova.`);
  }
  addRow(cuba, 'T4', 'contextual', true, 'cu-mincom-77-2022',
    'Kubanskom radioamaterskom savezu (FRC) ova se serija posebno odobrava za natjecanja, ekspedicije i obljetnice.');

  const nicaragua = places.get('NI');
  addRow(nicaragua, 'H6', 'contextual', true, 'rsgb',
    'RSGB ovu obitelj navodi uz Nikaragvu. ITU za redovne oznake navodi YN. Pojedinačne dodjele iz serije H6 još traže potvrdu.');
  addRow(nicaragua, 'H7', 'contextual', true, 'ni-h7dx-operator',
    'Ekspedicijski dnevnik bilježi rad postaje H7DX iz Nikaragve 2002. Propis zasebno navodi H7/ ispred oznake gostujućeg operatora.',
    {documentedUse: true});
  addRow(nicaragua, 'H7/', 'contextual', false, 'ni-telcor-aa-14-98',
    'TELCOR navodi H7/ ispred matične pozivne oznake odgovarajućeg gostujućeg operatora.', {operatingIndicator: true});
  addRow(nicaragua, 'HT', 'contextual', true, 'ni-cqww-2008-ht2n',
    'Organizator natjecanja CQ WW bilježi oznaku HT2N za Nikaragvu u rezultatima iz 2008.', {documentedUse: true});

  const trinidad = places.get('TT');
  addRow(trinidad, '9Y', 'amateur', true, trinidadCallsigns,
    'TATT navodi 9Y4 za napredni razred i 9Y5 za radijske komunikacije u izvanrednim okolnostima.');
  addRow(trinidad, '9Z', 'amateur', true, trinidadCallsigns,
    'TATT navodi 9Z3 za osnovni i 9Z4 za napredni razred. Druge znamenke mogu označavati radiofarove, repetitore ili gostujući rad.');
  for (const [prefix, status, notes] of [
    ['9Z3', 'amateur', 'TATT navodi ovaj oblik za osnovni razred.'],
    ['9Z4', 'amateur', 'TATT navodi ovaj oblik za napredni razred.'],
    ['9Y4', 'amateur', 'TATT navodi ovaj oblik za napredni razred, uključujući klubove prema uvjetima u tablici.'],
    ['9Z2', 'contextual', 'TATT navodi ovaj oblik za radiofarove.'],
    ['9Z6', 'contextual', 'TATT navodi ovaj oblik za repetitore.'],
    ['9Y5', 'contextual', 'TATT navodi ovaj oblik za komunikacije u izvanrednim okolnostima.'],
    ['9Z9', 'contextual', 'TATT navodi ovaj oblik za odgovarajuće povratnike s osnovnom uzajamno priznatom dozvolom.'],
    ['9Y9', 'contextual', 'TATT navodi ovaj oblik za odgovarajuće povratnike s naprednom uzajamno priznatom dozvolom.'],
  ]) {
    addRow(trinidad, prefix, status, true, trinidadCallsigns, notes);
  }

  const mexico = places.get('MX');
  const mexicoAmateur = 'ITU bilten navodi ovaj oblik za amaterske postaje u Meksiku.';
  for (const prefix of ['XE', 'XE0', 'XE1', 'XE2', 'XE3', 'XF', 'XF0', 'XF1', 'XF2', 'XF3']) {
    addRow(mexico, prefix, 'amateur', true, ituBulletin, mexicoAmateur);
  }
  addRow(mexico, 'XF4', 'contextual', true, ituBulletin,
    'ITU bilten povezuje XF4 s meksičkim otočnim područjem 4 uz više saveznih država. Za točan otok potreban je podatak o postaji.');
  for (const prefix of ['XA', 'XB', 'XC', 'XD', 'XG', 'XH', 'XI', '4A', '4B', '4C', '6D', '6E', '6F', '6J']) {
    addRow(mexico, prefix, 'contextual', true, ituBulletin,
      'ITU bilten navodi ovaj početak za posebne amaterske događaje u Meksiku. Potpuna oznaka uključuje znamenku i završna slova.');
  }
  for (const prefix of ['6G', '6H', '6I']) {
    addRow(mexico, prefix, 'contextual', true, mexicanEventCallsigns,
      'Meksički regulator opisuje serije 6D–6J za posebne događaje i natjecanja. Ovaj dokument potvrđuje namjenu serije, uz zasebno odobrenje za svaki događaj.');
  }
  for (const row of rows.values()) {
    if (row.territoryId !== 'mx-revillagigedo') continue;
    addRow(places.get(row.territoryId), row.prefix, 'contextual', false, countryFiles,
      'Country Files povezuje ovaj oblik s otočjem Revillagigedo. Za potvrdu pojedinog otočja treba puna oznaka ili podatak o aktivaciji.');
  }

  const venezuela = places.get('VE');
  for (const [prefix, notes] of [
    ['YV', 'Venecuelanski pravilnik navodi YV za razred B.'],
    ['YY', 'Venecuelanski pravilnik navodi YY za razred A.'],
    ['4M', 'Venecuelanski pravilnik navodi 4M za posebne događaje.'],
    ['YW', 'Venecuelanski pravilnik navodi YW za posebne događaje.'],
  ]) {
    const ordinary = prefix === 'YV' || prefix === 'YY';
    addRow(venezuela, prefix, ordinary ? 'amateur' : 'contextual', true, venezuelanCallsigns, notes);
    for (const digit of digitsOneToNine) {
      addRow(venezuela, prefix + digit, 'contextual', true, venezuelanCallsigns,
        notes + ' Znamenka označava radijsko područje dodjele.');
    }
  }
  addRow(venezuela, 'YX', 'contextual', true, ituBulletin,
    'ITU bilten navodi YX sa znamenkom i tri završna slova među amaterskim oblicima u Venezueli.');
  const aves = places.get('ve-aves');
  addRow(aves, 'YV0', 'contextual', true, venezuelanCallsigns,
    'U pravilniku broj 0 označava otok Aves. Za rad s otoka vrijede posebni uvjeti.');
  for (const prefix of ['4M0', 'YW0', 'YX0', 'YY0']) {
    addRow(aves, prefix, 'contextual', false, countryFiles,
      'Country Files povezuje ovaj oblik s otokom Aves. Ograničenja dozvole i podatak o aktivaciji važni su za potvrdu pojedinog oblika.');
  }

  addRow(places.get('JM'), '6Y5', 'amateur', true, ituBulletin,
    'ITU bilten navodi jamajčanski raspon 6Y5AA – 6Y5ZZ za amaterske i eksperimentalne postaje.');
  addRow(places.get('BS'), 'C6A', 'amateur', true, iaruMemberSocieties,
    'Ovaj oblik koriste aktivne amaterske postaje Bahama navedene kod nacionalne udruge članice IARU-a.');
  for (const digit of '23456789') {
    addRow(places.get('BS'), 'C6' + digit, 'contextual', false, ituBulletin,
      'ITU bilten navodi ovaj raspon za amaterske i eksperimentalne postaje. Za današnje uvjete dodjele ovog oblika treba potvrda regulatora.');
  }

  const switzerland = places.get('CH');
  addRow(switzerland, 'HB', 'amateur', true, swissCallsigns,
    'Švicarski regulator razlikuje osobne pozivne oznake HB3 i HB9.');
  addRow(switzerland, 'HB3', 'amateur', true, swissCallsigns, 'BAKOM navodi ovaj oblik za početni razred Novice.');
  addRow(switzerland, 'HB9', 'amateur', true, swissCallsigns, 'BAKOM navodi ovaj oblik za razred CEPT i za klubove.');
  for (const digit of '125678') {
    addRow(switzerland, 'HB' + digit, 'contextual', true, swissCallsigns, 'BAKOM navodi ovaj oblik za amaterska natjecanja.');
  }
  addRow(switzerland, 'HB4', 'contextual', true, swissCallsigns,
    'BAKOM ovaj oblik pridržava klubovima i postajama povezanima s vojskom.');
  addRow(switzerland, 'HE', 'contextual', false, swissListenerCallsigns,
    'USKA koristi HE za slušateljske oznake. Te oznake ne označavaju amaterske odašiljačke postaje.');

  const liechtenstein = places.get('LI');
  addRow(liechtenstein, 'HB0', 'amateur', true, liechtensteinCallsigns,
    'Ured za komunikacije navodi HB0 s dva ili tri završna slova. Serija se dodjeljuje iz švicarskog bloka.');
  addRow(liechtenstein, 'HB0Y', 'amateur', true, liechtensteinCallsigns,
    'Ured za komunikacije navodi HB0Y s još dva slova za početnu dozvolu Novice.');
  addRow(liechtenstein, 'HE0', 'unverified', false, countryFiles,
    'Ovaj oblik navodi Country Files. U pregledanoj uputi ureda za komunikacije za Lihtenštajn navedena je serija HB0.');

  const netherlands = places.get('NL');
  for (const prefix of ['PA', 'PB', 'PC', 'PD', 'PE', 'PF', 'PG', 'PH']) {
    const licence = prefix === 'PD' ? 'Novice' : 'Full';
    const ordinary = `RDI navodi ovaj oblik za razred ${licence}. Uobičajene dodjele imaju znamenku 0–5 ili 7–9. Znamenka ne određuje područje unutar Nizozemske.`;
    addRow(netherlands, prefix, 'amateur', true, dutchCallsigns, ordinary);
    for (const digit of '012345789') addRow(netherlands, prefix + digit, 'amateur', true, dutchCallsigns, ordinary);
    addRow(netherlands, prefix + '6', 'contextual', true, dutchCallsigns,
      'RDI koristi ovu znamenku za posebne dodjele. Za takve dodjele može se upotrijebiti i više znamenaka.');
  }
  addRow(netherlands, 'PI', 'contextual', true, dutchCallsigns,
    'RDI namjenjuje oblike serije PI repetitorima, organizacijama, školama, radiofarovima i drugim posebnim dodjelama.');
  for (const [digits, purpose] of [['12368', 'repetitore'], ['4', 'udruge i zaklade'], ['5', 'obrazovne ustanove'], ['7', 'radiofarove']]) {
    for (const digit of digits) addRow(netherlands, 'PI' + digit, 'contextual', true, dutchCallsigns, `RDI navodi ovaj oblik za ${purpose}.`);
  }
  addRow(netherlands, 'PI9', 'contextual', false, dutchCallsigns,
    'RDI navodi ovaj oblik za ostalu uporabu amaterskih pojaseva koja zahtijeva zasebno dopuštenje.');

  const spain = places.get('ES');
  const spanishDistricts = new Map([['6', 'es-balearic'], ['8', 'es-canary'], ['9', 'es-ceuta-melilla']]);
  const spanishDistrict = 'Znamenka označava područje prebivališta pri dodjeli. Operator može raditi i iz drugog područja.';
  for (const prefix of ['EA', 'EB', 'EC', 'ED']) {
    const ordinary = prefix !== 'ED';
    const status = ordinary ? 'amateur' : 'contextual';
    const purpose = ordinary ? 'Španjolski pravilnik navodi ovaj oblik za osobne i kolektivne postaje.'
      : 'Španjolski pravilnik navodi ED za automatske postaje bez operatora i za privremene dodjele.';
    addRow(spain, prefix, status, true, spanishCallsigns, purpose);
    for (const digit of digitsOneToNine) {
      const areaId = spanishDistricts.get(digit);
      const area = areaId ? places.get(areaId) : spain;
      addRow(area, prefix + digit, 'contextual', true, spanishCallsigns, purpose + ' ' + spanishDistrict,
        areaId ? {assignmentArea: true} : undefined);
    }
  }
  for (const [prefix, notes] of [
    ['EE', 'Privremena dodjela za događaje uz zadržavanje ostatka redovne pozivne oznake.'],
    ['EF', 'Privremena dodjela za događaje uz zadržavanje ostatka redovne pozivne oznake.'],
    ['EG', 'Privremeni oblik za natjecanja i druge događaje.'],
    ['EH', 'Privremeni oblik za natjecanja i druge događaje.'],
    ['AM', 'Privremeni oblik za događaje od nacionalnog značenja.'],
    ['AN', 'Privremeni oblik za događaje od nacionalnog značenja.'],
    ['AO', 'Privremeni oblik za međunarodne događaje. Španjolski radioamateri mogu ga rabiti i izvan područja državnog suvereniteta.'],
  ]) {
    addRow(spain, prefix, 'contextual', true, spanishCallsigns, notes);
    for (const [digit, id] of spanishDistricts) {
      const keepsDistrict = prefix === 'EE' || prefix === 'EF';
      addRow(places.get(id), prefix + digit, 'contextual', keepsDistrict, keepsDistrict ? spanishCallsigns : countryFiles,
        keepsDistrict ? notes + ' ' + spanishDistrict : notes + ' Za potvrdu konkretne aktivacije treba puni oblik oznake.',
        keepsDistrict ? {assignmentArea: true} : undefined);
    }
  }

  const malta = places.get('MT');
  addRow(malta, '9H', 'amateur', true, malteseCallsigns, 'Malteški propis razlikuje aktualne, ranije i privremene dodjele prema znamenki.');
  for (const [prefix, area] of [['9H2', 'Malti'], ['9H7', 'Gozu']]) {
    addRow(malta, prefix, 'amateur', true, malteseCallsigns,
      `Od 1. lipnja 2019. ovaj se oblik dodjeljuje prema registriranoj adresi na ${area}.`);
  }
  for (const [prefix, area] of [['9H1', 'Malti'], ['9H4', 'Gozu'], ['9H5', 'Malti ili Gozu']]) {
    addRow(malta, prefix, 'contextual', true, malteseCallsigns,
      `Oblik dodijeljen prije 1. lipnja 2019. prema adresi na ${area}. Propis više ne predviđa nove dodjele u toj seriji.`);
  }
  addRow(malta, '9H3', 'contextual', true, malteseCallsigns, 'Privremene dozvole za strane radioamatere prema uvjetima u propisu.');
  addRow(malta, '9H6', 'contextual', true, malteseCallsigns, 'Privremene dozvole za natjecanja, pokuse ili posebne događaje.');

  const portugal = places.get('PT');
  const azores = places.get('pt-azores');
  const madeira = places.get('pt-madeira');
  addRow(azores, 'CU', 'amateur', true, azoresCallsigns,
    'Portugalski zakon propisuje dodjele CU1–CU9 novim radioamaterima na Azorima, prema otoku.');
  for (const [index, [id]] of azoreanIslands.entries()) {
    const island = places.get('pt-azores-' + id);
    addRow(azores, 'CU' + (index + 1), 'amateur', true, azoresCallsigns,
      'Zakon propisuje otočnu dodjelu CU1–CU9 novim radioamaterima na Azorima. ITU tablica povezuje ovu znamenku s ovim otokom.',
      {territoryId: island.id, place: island.place, aliases: island.aliases, assignmentArea: true, parentTerritoryId: azores.id});
  }
  for (const prefix of ['CQ', 'CR', 'CS', 'CT']) {
    addRow(portugal, prefix, 'amateur', true, portugueseReported,
      'Ovaj se početak pojavljuje u portugalskim amaterskim oznakama prijavljenim ITU-u. Znamenka i vrsta postaje daju uži kontekst.');
  }
  const portugueseReportedForms = [
    [portugal, 'CQ0', 'contextual', 'ITU navodi oblik za repetitore amaterskih udruga na kopnu.'],
    [azores, 'CQ1', 'contextual', 'ITU navodi oblik za repetitore amaterskih udruga na Azorima.'],
    [madeira, 'CQ2', 'contextual', 'ITU navodi oblik za repetitore amaterskih udruga na Madeiri.'],
    [portugal, 'CS0 CS1 CS5 CS6 CT6', 'contextual', 'ITU tablica navodi ove oblike za postaje amaterskih udruga na kopnu izvan repetitorske serije.'],
    [azores, 'CS4', 'contextual', 'ITU navodi oblik za postaje amaterskih udruga na Azorima.'],
    [madeira, 'CS3', 'contextual', 'ITU navodi oblik za postaje amaterskih udruga na Madeiri.'],
    [azores, 'CT8 CS8 CR8 CU0', 'contextual', 'Ovo je stariji oblik za Azore u tablici ITU-a. Zakon 22/2026 za nove radioamatere propisuje otočne dodjele CU1–CU9.'],
    [portugal, 'CT1 CT2 CT4 CT5', 'contextual', 'ITU tablica navodi ove oblike za starije kategorije A, B ili C na kopnu.'],
    [madeira, 'CT3', 'contextual', 'ITU tablica navodi ovaj oblik za starije kategorije A, B i C na Madeiri.'],
    [portugal, 'CQ7 CR5 CR6 CS2', 'contextual', 'ITU tablica navodi ove oblike za povremene oznake, primjerice natjecanja, i eksperimentalne postaje na kopnu.'],
    [azores, 'CQ8 CR1 CR2', 'contextual', 'ITU tablica navodi ove oblike za povremene oznake, primjerice natjecanja, i eksperimentalne postaje na Azorima.'],
    [madeira, 'CQ3 CQ9 CR3', 'contextual', 'ITU tablica navodi ove oblike za povremene oznake, primjerice natjecanja, i eksperimentalne postaje na Madeiri.'],
  ];
  for (const [area, forms, status, notes] of portugueseReportedForms) {
    for (const prefix of forms.split(' ')) {
      addRow(area, prefix, status, true, portugueseReported, notes);
    }
  }
  for (const [index, area] of [portugal, azores, madeira].entries()) {
    if (area !== azores) {
      const location = area === portugal ? 'portugalskom kopnu' : 'Madeiri';
      for (const [family, category] of [['CT', 1], ['CS', 2], ['CR', 3]]) {
        addRow(area, family + (index + 7), 'amateur', true, portugueseReported,
          `ITU tablica navodi osobnu oznaku kategorije ${category} na ${location}.`);
      }
    }
    addRow(area, 'CR0', 'contextual', true, portugueseReported,
      'ITU prijavljuje zajednički oblik za civilnu zaštitu i službe spašavanja na kopnu, Azorima i Madeiri.');
    addRow(area, 'CT' + (index + 7) + '/', 'contextual', false, portugueseFullVisitors,
      'U CEPT tablici ovo je dodatak ispred matične oznake za posjetitelja s punom CEPT dozvolom na tom području.',
      {operatingIndicator: true});
    addRow(area, 'CS' + (index + 7) + '/', 'contextual', false, portugueseNoviceVisitors,
      'U CEPT tablici ovo je dodatak ispred matične oznake za posjetitelja s početničkom CEPT dozvolom na tom području.',
      {operatingIndicator: true});
  }

  addRow(places.get('CY'), '5B4', 'amateur', true, ituBulletin,
    'ITU bilten navodi raspon od 5B4AAA do 5B4ZZZ za amaterske postaje na Cipru.');
  for (const prefix of ['C4', 'H2', 'P3']) {
    addRow(places.get('CY'), prefix, 'contextual', true, cyprusEventCallsigns,
      'Ciparska amaterska udruga navodi ovaj oblik za privremene dozvole za natjecanja i posebne događaje.');
  }
  addRow(places.get('cy-uk-bases'), 'ZC4', 'contextual', true, ituBulletin,
    'ITU bilten navodi ZC4 s tri završna slova za britanska područja Akrotiri i Dhekelia.');

  addRow(places.get('IT'), '4U', 'contextual', false, ituAllocations,
    'ITU je dodijelio seriju 4UA–4UZ Ujedinjenim narodima. Pojedine postaje u Italiji pripadaju toj seriji.');
  addRow(places.get('it-pelagie'), 'IG9', 'contextual', true, ituBulletin,
    'ITU bilten navodi IG9 za Pelagijske otoke.');
  addRow(places.get('it-pelagie'), 'IH9', 'unverified', false, ituBulletin,
    'Country Files grupira IH9 uz IG9. U tablici ITU-a IH9 označava Pantelleriju.');
  addRow(places.get('it-pantelleria'), 'IH9', 'contextual', true, ituBulletin,
    'ITU bilten navodi IH9 za Pantelleriju.');
  for (const [id, prefix, area] of [
    ['it-sardinia', 'IS0', 'Sardiniju'],
    ['it-sardinia', 'IM0', 'manje otoke uz Sardiniju'],
    ['it-sicily', 'IT9', 'Siciliju'],
    ['it-aeolian', 'ID9', 'Liparske otoke'],
    ['it-ustica', 'IE9', 'Usticu'],
    ['it-aegadian', 'IF9', 'Egadske otoke'],
  ]) {
    addRow(places.get(id), prefix, 'contextual', true, ituBulletin, `ITU bilten povezuje ovaj oblik s područjem koje obuhvaća ${area}.`);
  }
  for (const [prefix, area] of [['ID9', 'Liparske otoke'], ['IE9', 'Usticu'], ['IF9', 'Egadske otoke']]) {
    addRow(places.get('it-sicily'), prefix, 'contextual', false, ituBulletin,
      `Country Files grupira ovaj oblik sa Sicilijom. Tablica ITU-a navodi ${area} kao preciznije područje.`);
  }

  const greece = places.get('GR');
  for (const [prefix, licence] of [['SV', 'razred 1'], ['SY', 'početni razred']]) {
    addRow(greece, prefix, 'amateur', true, greekCallsigns, `Grčki pravilnik navodi ovaj oblik za ${licence}.`);
    for (const [digit, id] of [['5', 'gr-dodecanese'], ['9', 'gr-crete']]) {
      addRow(places.get(id), prefix + digit, 'contextual', true, greekCallsigns,
        `Grčki pravilnik ovom znamenkom označava područje dodjele za ${licence}.`, {assignmentArea: true});
    }
  }

  const malaysia = places.get('MY');
  addRow(malaysia, '9M', 'amateur', true, malaysianCallsigns, 'MCMC koristi ovu seriju za osobne postaje razreda A te za određene posebne namjene.');
  addRow(malaysia, '9W', 'amateur', true, malaysianCallsigns, 'MCMC koristi ovu seriju za osobne postaje razreda B i C te za određene posebne namjene.');
  for (const [digit, id] of [['2', 'my-peninsular'], ['6', 'my-sabah-labuan'], ['8', 'my-sarawak']]) {
    for (const [family, licence] of [['9M', 'A'], ['9W', 'B']]) {
      const prefix = family + digit;
      addRow(places.get(id), prefix, 'contextual', true, malaysianCallsigns,
        `MCMC dodjeljuje ovaj oblik osobnim postajama razreda ${licence} u tom području. Postaja može uz odgovarajuće uvjete raditi i iz drugog područja.`,
        {assignmentArea: true});
      if (digit !== '2') {
        addRow(places.get('my-east'), prefix, 'contextual', false, malaysianCallsigns,
          'Istočna Malezija naziv je šire skupine. MCMC za dodjelu razlikuje Sabah s Labuanom i Sarawak.');
      }
    }
  }
  addRow(malaysia, '9W3', 'amateur', true, malaysianCallsigns, 'MCMC dodjeljuje ovaj oblik osobnim postajama razreda C u cijeloj Maleziji.');
  for (const [prefix, purpose, trainable = true] of [
    ['9M4', 'klubove, repetitore i druge posebne namjene'],
    ['9W4', 'radiofarove, pristupne postaje i pokuse'],
    ['9M4C', 'amaterske klubove'],
    ['9M4R', 'repetitore'],
    ['9M4L', 'postaje na svjetionicima'],
    ['9M4B', 'radiofarove'],
    ['9W4B', 'radiofarove'],
    ['9M4G', 'pristupne postaje'],
    ['9W4G', 'pristupne postaje'],
    ['9M4E', 'eksperimentalne postaje', false],
    ['9W4E', 'eksperimentalne postaje', false],
  ]) {
    addRow(malaysia, prefix, 'contextual', trainable, malaysianSpecialCallsigns,
      `MCMC ovaj oblik navodi za ${purpose}. Duljina i završetak pune oznake ovise o vrsti postaje.`);
  }
  addRow(places.get('spratly'), '9M0', 'contextual', false, malaysianSpecialCallsigns,
    'Malezijski regulator navodi 9M0 s jednim završnim slovom za posebno odobrene amaterske postaje na otočju Spratly.');

  const hongKong = places.get('HK');
  addRow(hongKong, 'VR', 'contextual', true, hongKongCallsigns, 'VR je početak hongkonške serije. Regulator za amaterske postaje navodi VR2.');
  addRow(hongKong, 'VR2', 'amateur', true, hongKongCallsigns,
    'OFCA koristi VR2 za amaterske postaje u Hong Kongu. Dopušteni završeci ovise o vrsti dodjele i provjeri znanja Morseova koda.');
  addRow(places.get('MO'), 'XX9', 'amateur', true, arrlDxccCurrent,
    'ARRL navodi XX9 za amaterske postaje u Makau. Katalog DXCC koristi taj oblik za radijski entitet Makao.');

  const china = places.get('CN');
  const chineseDistricts = [
    'Xinjiang i Tibet', 'Peking', 'Heilongjiang, Jilin i Liaoning', 'Tianjin, Unutarnja Mongolija, Hebei i Shanxi',
    'Šangaj, Shandong i Jiangsu', 'Zhejiang, Jiangxi i Fujian', 'Anhui, Henan i Hubei',
    'Hunan, Guangdong, Guangxi i Hainan', 'Sichuan, Chongqing, Guizhou i Yunnan', 'Shaanxi, Gansu, Ningxia i Qinghai',
  ];
  for (const stationLetter of 'ABCDEFGHIKL') {
    const prefix = 'B' + stationLetter;
    const ordinary = 'MIIT navodi ovaj oblik za redovne amaterske postaje u kontinentalnoj Kini. Iza dvaju slova slijedi znamenka područja.';
    addRow(china, prefix, 'amateur', true, chineseCallsigns, ordinary);
    for (const [digit, district] of chineseDistricts.entries()) {
      addRow(china, prefix + digit, 'amateur', true, chineseCallsigns,
        `MIIT navodi ovu znamenku za područje: ${district}.`);
    }
  }
  for (const [digit, district] of chineseDistricts.entries()) {
    addRow(china, 'B' + digit, 'contextual', false, countryFiles,
      `Skraćena oznaka područja: ${district}. U redovnoj oznaci između slova B i znamenke stoji slovo koje označava vrstu ili seriju postaje.`);
    addRow(china, 'BR' + digit, 'contextual', true, chineseCallsigns,
      `MIIT navodi BR za repetitore i radiofarove. Ova znamenka upućuje na područje: ${district}.`);
  }
  addRow(china, 'BJ', 'contextual', true, chineseCallsigns, 'MIIT koristi BJ za amaterske postaje u svemiru. Propisani broj područja je 1.');
  addRow(china, 'BJ1', 'contextual', true, chineseCallsigns, 'Kineski oblik za amaterske postaje u svemiru. Znamenka 1 dio je formata i ne označava mjesto na Zemlji.');
  addRow(china, 'BR', 'contextual', true, chineseCallsigns, 'MIIT koristi BR za amaterske repetitore i radiofarove.');
  for (const prefix of ['BS', 'BT', 'BY', 'BZ']) {
    addRow(china, prefix, 'contextual', false, chineseCallsigns,
      'MIIT vodi ovo slovo serije kao pridržano nacionalnom regulatoru. Za pojedinu uporabu treba provjeriti dodjelu.');
  }
  for (const row of rows.values()) {
    if (row.territoryId !== 'CN' || !/^(3[H-U]|XS)$/.test(row.prefix)) continue;
    addRow(china, row.prefix, 'unverified', false, countryFiles,
      'Country Files navodi ovaj oblik. Pregledani kineski propis za redovne i opisane posebne amaterske postaje koristi oblik koji počinje slovom B.');
  }

  const taiwan = places.get('TW');
  const taiwanDistricts = [
    'privremena postaja', 'Keelung i Yilan', 'Taipei i Novi Taipei', 'Taoyuan i Hsinchu', 'Miaoli i Taichung',
    'Changhua, Nantou i Yunlin', 'Chiayi i Tainan', 'Kaohsiung', 'Pingtung, Taitung i Hualien', 'područja izvan glavnog tajvanskog otoka',
  ];
  for (const letter of 'MNOPQUVWX') {
    const prefix = 'B' + letter;
    addRow(taiwan, prefix, 'amateur', true, taiwaneseCallsigns,
      'Tajvanski propis daje prednost ovom dvoslovnom obliku za amaterske postaje. Slijede znamenka područja ili privremene namjene i završna slova.');
    for (const [digit, place] of taiwanDistricts.entries()) {
      addRow(taiwan, prefix + digit, 'contextual', true, taiwaneseCallsigns,
        `Tajvanski propis ovu znamenku veže uz sljedeće područje ili namjenu: ${place}.`);
    }
  }
  for (const row of rows.values()) {
    if (row.territoryId !== 'tw-pratas') continue;
    addRow(places.get(row.territoryId), row.prefix, 'contextual', false, countryFiles,
      'Country Files povezuje ovaj oblik s otočjem Pratas. Propis znamenku 9 koristi za područja izvan glavnog otoka. Za potvrdu otočja treba puna oznaka ili podatak o aktivaciji.');
  }

  const japan = places.get('JP');
  for (const prefix of ['JA', ...Array.from('EFGHIJKLMNOPQRS', (letter) => 'J' + letter)]) {
    addRow(japan, prefix, 'amateur', true, ituBulletin,
      'ITU bilten navodi ovu japansku amatersku seriju. Iza prefiksa slijede znamenka dodjele i završna slova.');
  }
  const japaneseDistricts = ['Shin’etsu', 'Kantō', 'Tōkai', 'Kinki', 'Chūgoku', 'Shikoku', 'Kyūshū i Okinawa', 'Tōhoku', 'Hokkaidō', 'Hokuriku'];
  for (const [digit, district] of japaneseDistricts.entries()) {
    addRow(japan, 'JA' + digit, 'amateur', true, 'jarl', `JARL navodi ovu znamenku uz područje dodjele: ${district}.`);
    addRow(japan, '7J' + digit, 'contextual', true, ituBulletin, 'ITU bilten navodi ovaj oblik među japanskim amaterskim dodjelama.');
  }
  addRow(japan, '7J', 'amateur', true, ituBulletin, 'ITU bilten navodi japanske amaterske raspone sa serijom 7J.');
  for (const family of ['7K', '7L', '7M', '7N']) {
    addRow(japan, family, 'contextual', true, 'jarl', 'JARL povezuje ovu seriju sa znamenkama 1 do 4 i područjem Kantō.');
    for (const digit of '1234') {
      addRow(places.get('jp-kanto'), family + digit, 'contextual', true, 'jarl',
        'JARL navodi ovaj oblik za područje Kantō. Mjesto s kojeg postaja trenutačno radi može se razlikovati od područja dodjele.',
        {assignmentArea: true});
    }
  }
  for (const family of ['8J', '8N']) {
    addRow(japan, family, 'contextual', true, 'jarl', 'JARL navodi ovaj oblik za japanske posebne ili prigodne postaje.');
    for (const digit of allDigits) {
      addRow(japan, family + digit, 'contextual', true, 'jarl',
        'Ovo je oblik japanskih posebnih ili prigodnih postaja. Oznaka može upućivati na administraciju koja ju je dodijelila.');
    }
  }
  addRow(japan, '8J1', 'contextual', true, 'jarl',
    'JARL navodi 8J1 za posebne japanske postaje. Cijela oznaka i podatak o postaji razlikuju rad iz Japana od rada japanske postaje na Antarktici.');
  addRow(places.get('AQ'), '8J1', 'contextual', true, 'jarl',
    'JARL navodi 8J1 i za japanske amaterske postaje na Antarktici. Za razlikovanje od postaja u Japanu potreban je puni oblik oznake.');
  for (const prefix of ['8K', '8L', '8M']) {
    addRow(japan, prefix, 'contextual', false, countryFiles,
      'Country Files navodi ovu seriju. ITU bilten navodi redovne prigodne raspone 8J i 8N. Uporabu ostalih serija treba provjeriti po dodjeli.');
  }

  addRow(places.get('FM'), 'V63', 'amateur', true, ituBulletin,
    'ITU bilten navodi V63 s dva završna slova za amaterske postaje u Mikroneziji.');
  addRow(places.get('FM'), 'V62X', 'contextual', false, ituBulletin,
    'ITU bilten navodi V62X s dva završna slova za eksperimentalne postaje.');
  const papuaNewGuinea = places.get('PG');
  addRow(papuaNewGuinea, 'P29', 'amateur', true, ituBulletin,
    'ITU bilten navodi ovu obitelj za amaterske postaje u Papui Novoj Gvineji, s različitim oblicima prema vrsti postaje ili dozvole.');
  for (const [letter, purpose] of [['B', 'radiofarove'], ['C', 'klubove'], ['K', 'kombiniranu dozvolu'], ['N', 'početnu dozvolu'], ['R', 'repetitore'], ['Z', 'ograničenu dozvolu']]) {
    addRow(papuaNewGuinea, 'P29' + letter, 'contextual', true, ituBulletin,
      `ITU bilten navodi ovaj oblik s još dva slova za ${purpose}.`);
  }
  addRow(places.get('NR'), 'C2', 'amateur', true, ituBulletin,
    'ITU bilten navodi C2, znamenku razreda i dva završna slova za amaterske postaje u Nauruu.');
  addRow(places.get('WS'), '5W', 'amateur', true, ituBulletin,
    'ITU bilten navodi 5W, znamenku i dva završna slova za amaterske postaje u Samoi.');
  addRow(places.get('SB'), 'H44', 'contextual', true, ituBulletin,
    'ITU bilten navodi H44 s dva završna slova za amaterske i eksperimentalne postaje na Salomonovim Otocima.');
  addRow(places.get('sb-temotu'), 'H40', 'contextual', true, arrlDxccCurrent,
    'ARRL vodi pokrajinu Temotu kao zaseban radijski entitet s oznakom H40.');
  for (const digit of allDigits) {
    const shared = Number(digit) >= 2;
    addRow(places.get('TV'), 'T2' + digit, shared ? 'contextual' : 'amateur', true, ituBulletin,
      `ITU bilten navodi ovaj oblik s dva završna slova za amaterske${shared ? ' i eksperimentalne' : ''} postaje u Tuvaluu.`);
  }
  for (const digit of '456789') {
    addRow(places.get('KI'), 'T3' + digit, 'contextual', true, ituBulletin,
      'ITU bilten ovaj oblik navodi za amaterske i eksperimentalne postaje u Kiribatiju. Za ovaj oblik tablica ne navodi pojedino otočje.');
  }
  for (const [id, prefix, note] of [
    ['KI', 'T30', 'zapadni dio Kiribatija'],
    ['ki-central', 'T31', 'središnji dio Kiribatija'],
    ['ki-east', 'T32', 'istočni dio Kiribatija'],
    ['ki-banaba', 'T33', 'otok Banaba'],
  ]) {
    addRow(places.get(id), prefix, 'contextual', true, arrlDxccCurrent,
      `ARRL u popisu DXCC povezuje ovaj oblik i ${note}.`);
  }

  addRow(places.get('MH'), 'V73', 'contextual', true, marshallIslandsCallsign,
    'Oblik V73 zabilježen je u dozvoli za amatersku postaju koju su 2025. izdali Maršalovi Otoci.');
  addRow(places.get('PW'), 'T8', 'contextual', true, palauanCallsigns,
    'Amaterska serija Palaua. Palau Radio Club opisuje redovne oblike T88 i posebne kratke oblike T8 s dva slova.');
  addRow(places.get('PW'), 'T88', 'amateur', true, palauanCallsigns,
    'Palau Radio Club opisuje T88 s dva završna slova kao redovni oblik amaterske oznake.');
  addRow(places.get('NR'), 'C21', 'contextual', true, nauruActivation,
    'Amaterska aktivacija potvrđuje uporabu C21 na Nauruu. Bilten ITU-a ne navodi značenje pojedine znamenke.');
  addRow(places.get('WS'), '5W0', 'contextual', true, samoaGuestCallsign,
    'Oblik 5W0 zabilježen je u dozvoli izdanoj gostujućem radioamateru na Samoi.');
  addRow(places.get('WS'), '5W1', 'contextual', true, iaruMemberSocieties,
    'IARU bilježi uporabu oblika 5W1 među radioamaterima na Samoi.');

  const finland = places.get('FI');
  addRow(finland, 'OH', 'amateur', true, finnishCallsigns, 'Traficom redovno dodjeljuje ovu amatersku seriju.');
  addRow(finland, 'OG', 'contextual', true, finnishCallsigns, 'Traficom nudi ovaj oblik za pozivne oznake na zahtjev s ograničenim rokom važenja.');
  for (const digit of digitsOneToNine) {
    addRow(finland, 'OH' + digit, 'amateur', true, finnishCallsigns, 'Broj se može zatražiti ili dodijeliti nasumično. Sam broj ne određuje mjesto rada.');
    addRow(finland, 'OG' + digit, 'contextual', true, finnishCallsigns, 'Oblik pozivne oznake na zahtjev. Traficom dopušta znamenke 1–9.');
  }
  addRow(places.get('AX'), 'OH0', 'contextual', true, finnishCallsigns,
    'Traficom znamenku 0 u redovnoj OH seriji dodjeljuje postajama na Ålandskim otocima. Isti se oblik koristi i uz matičnu oznaku posjetitelja.', {assignmentArea: true});
  addRow(places.get('ax-market'), 'OJ0', 'contextual', true, finnishCallsigns,
    'Traficom navodi OJ0 kao oznaku rada na grebenu Märket.', {operatingIndicator: true});
  addRow(finland, 'OI', 'contextual', true, finnishDefenceClubs,
    'Finski radioamaterski savez navodi OI za amaterske klupske postaje povezane s obranom.');
  addRow(finland, 'OF', 'historical', false, finnishAnniversaryCallsigns,
    'Traficom je privremeno dopustio zamjenu OH s OF za stotu obljetnicu finskog radioamaterskog saveza 2021.');
  addRow(places.get('AX'), 'OF0', 'historical', false, finnishAnniversaryCallsigns,
    'Prigodni oblik iz privremene zamjene OH s OF za stotu obljetnicu saveza 2021.');
  addRow(places.get('AX'), 'OG0', 'unverified', false, countryFiles,
    'Country Files bilježi OG0. Aktualna uputa Traficoma za oznake na zahtjev navodi znamenke 1–9.');
  addRow(places.get('AX'), 'OI0', 'unverified', false, countryFiles,
    'Country Files bilježi OI0. Pregledana uputa Traficoma navodi OH0 za Ålandske otoke.');
  addRow(finland, 'OJ', 'contextual', false, finnishCallsigns,
    'Traficom navodi puni oblik OJ0 za greben Märket. Sama dva slova ne određuju područje rada.');

  const andorra = places.get('AD');
  addRow(andorra, 'C3', 'amateur', true, andorranCallsigns, 'Andorski pravilnik razlikuje osobne, klupske, automatske i privremene oblike po znamenki.');
  for (const digit of '123') {
    addRow(andorra, 'C3' + digit, 'amateur', true, andorranCallsigns, 'Andorski pravilnik ovaj oblik namjenjuje osobnim amaterskim dozvolama.');
  }
  addRow(andorra, 'C30', 'contextual', true, andorranCallsigns, 'Andorski pravilnik namjenjuje C30 repetitorima, radiofarovima i drugim automatskim postajama.');
  addRow(andorra, 'C37', 'contextual', true, andorranCallsigns, 'Andorski pravilnik ovaj oblik namjenjuje kolektivnim postajama registriranih amaterskih udruga.');
  for (const digit of '45689') {
    addRow(andorra, 'C3' + digit, 'contextual', true, andorranCallsigns, 'Andorski pravilnik pridržava ovu znamenku posebnim događajima, pokusima i drugim privremenim dodjelama.');
  }

  const albania = places.get('AL');
  addRow(albania, 'ZA', 'amateur', true, albanianCallsigns, 'AKEP propisuje ZA i znamenku radijskog područja dodjele.');
  for (const [index, locality] of ['Tiranu i Drač', 'Fier, Berat i Korçë', 'Vloru, Gjirokastër i Sarandë', 'Krujë i Lezhë', 'Skadar i Kukës'].entries()) {
    addRow(albania, 'ZA' + (index + 1), 'amateur', true, albanianCallsigns,
      `AKEP navodi ovu znamenku za područje koje obuhvaća ${locality}.`);
  }
  addRow(places.get('al-sazan'), 'ZA0', 'contextual', true, albanianCallsigns, 'AKEP navodi poseban oblik ZA0 za otok Sazan.', {assignmentArea: true});

  const serbia = places.get('RS');
  for (const prefix of ['YT', 'YU']) {
    addRow(serbia, prefix, 'amateur', true, serbianCallsigns, 'RATEL-ov pravilnik navodi ovu seriju, iza koje slijede znamenka i jedno do tri slova.');
  }
  const montenegro = places.get('ME');
  addRow(montenegro, '4O', 'amateur', true, montenegrinCallsigns, 'Crnogorski pravilnik navodi 4O, znamenku i jedno do tri završna slova.');
  for (const digit of digitsOneToNine) {
    addRow(montenegro, '4O' + digit, 'amateur', true, montenegrinCallsigns,
      digit === '7' ? 'Pravilnik navodi ovaj broj među redovnim dodjelama, uz posebne oblike za određene operatore razreda A i N.'
        : 'Crnogorski pravilnik navodi ovaj broj među redovnim dodjelama radioamaterima i klubovima.');
  }
  addRow(montenegro, '4O0', 'contextual', true, montenegrinCallsigns,
    'Crnogorski pravilnik navodi oblike za savez i automatske postaje. Završna slova mogu razlikovati repetitore, radiofarove i druge postaje.');
  const northMacedonia = places.get('MK');
  addRow(northMacedonia, 'Z3', 'amateur', true, macedonianCallsigns, 'AEK u amaterskim oznakama navodi Z3, znamenku i jedno do tri završna slova.');
  for (const digit of allDigits) {
    addRow(northMacedonia, 'Z3' + digit, 'amateur', true, macedonianCallsigns, 'Oblik iz tablice amaterskih dodjela AEK-a. Namjena pune oznake ovisi i o završnim slovima.');
  }

  const austria = places.get('AT');
  addRow(austria, 'OE', 'amateur', true, austrianCallsigns,
    'Austrijski pravilnik navodi OE. Znamenka 1–9 označava saveznu zemlju stalne lokacije navedene u dozvoli.');
  for (const [index, [id]] of austrianAssignmentAreas.entries()) {
    const area = places.get(id);
    const prefix = 'OE' + (index + 1);
    addRow(area, prefix, 'amateur', true, austrianCallsigns,
      'Znamenka označava saveznu zemlju stalne lokacije navedene u dozvoli. Operator može raditi i s druge lokacije.',
      {assignmentArea: true});
    addRow(area, prefix + 'X', 'contextual', true, austrianCallsigns,
      'Slovo X iza regionalne znamenke pravilnik navodi za repetitore, radiofarove i druge klupske postaje.',
      {assignmentArea: true});
  }
  addRow(austria, 'OE0', 'contextual', true, austrianCallsigns,
    'Znamenka 0 označava austrijsku postaju koja radi izvan državnog teritorija bilo koje zemlje.');
  addRow(austria, '/OE', 'contextual', false, austrianCallsigns,
    'Za određene vremenski ograničene austrijske dozvole izdane na temelju strane dozvole § 5. st. 6. predviđa /OE iza matične oznake.');
  addRow(austria, 'OE/', 'contextual', false, austrianCeptVisitors,
    'Nositelj strane CEPT dozvole pri radu u Austriji prema § 22. st. 6. stavlja OE/ ispred matične oznake.',
    {operatingIndicator: true});

  const luxembourg = places.get('LU');
  addRow(luxembourg, 'LX', 'amateur', true, luxembourgCallsigns,
    'Luksemburška standardna oznaka počinje s LX, slijede znamenka i dva do četiri završna slova. Znamenka označava vrstu dodjele.');
  for (const [digits, status, notes] of [
    ['0', 'contextual', 'ILR navodi LX0 za automatske postaje, primjerice repetitore i radiofarove.'],
    ['123', 'amateur', 'ILR navodi LX1, LX2 i LX3 za osobne oznake operatora s potvrdom HAREC.'],
    ['45', 'contextual', 'ILR navodi LX4 i LX5 za natjecanja i posebne događaje uz potvrdu HAREC.'],
    ['6', 'amateur', 'ILR navodi LX6 za osobne oznake operatora s potvrdom NOVICE.'],
    ['7', 'amateur', 'ILR navodi LX7 za osobne oznake operatora s potvrdom BASE.'],
    ['9', 'contextual', 'ILR navodi LX9 za klupske postaje i postaje za obuku.'],
  ]) {
    for (const digit of digits) addRow(luxembourg, 'LX' + digit, status, true, luxembourgCallsigns, notes);
  }
  addRow(luxembourg, 'LX8', 'contextual', false, ituBulletin,
    'ITU tablica povezuje LX8 s grupnim postajama. Važeći ILR/F26/2 u članku 3. ne navodi zasebnu namjenu za LX8.');
  for (const [prefix, certificate] of [['LX/', 'HAREC'], ['LX6/', 'NOVICE']]) {
    addRow(luxembourg, prefix, 'contextual', false, luxembourgCallsigns,
      `ILR navodi ${prefix} ispred matične pozivne oznake gostujućeg operatora s potvrdom ${certificate}.`,
      {operatingIndicator: true});
  }
  for (const [id, prefix, notes] of [
    ['MC', '3A', 'U Monaku ITU navodi 3A1 za ograničenu, a 3A2 za opću amatersku dozvolu i klubove.'],
    ['MC', '3A1', 'ITU bilten ovaj oblik navodi za ograničenu amatersku dozvolu u Monaku.'],
    ['MC', '3A2', 'ITU bilten navodi ovaj oblik za opću amatersku dozvolu i za klubove.'],
    ['SM', 'T7', 'ITU za San Marino navodi T72, T77 te stalnu i privremenu klupsku oznaku.'],
    ['SM', 'T72', 'ITU bilten ovaj oblik navodi za VHF i više frekvencije u San Marinu.'],
    ['SM', 'T77', 'ITU bilten ovaj oblik navodi za dozvolu koja pokriva sve amaterske pojaseve u San Marinu.'],
    ['BM', 'VP9', 'ITU bilten navodi VP9 s tri završna slova kao jedan dokumentirani oblik na Bermudima.'],
    ['GI', 'ZB', 'ITU za Gibraltar navodi ZB0, ZB2 i ZB3, svaki s tri završna slova.'],
    ['GI', 'ZB2', 'ITU bilten navodi ZB2 za Gibraltar. Ovaj oblik koristi i lokalno amatersko društvo.'],
  ]) {
    addRow(places.get(id), prefix, 'amateur', true, ituBulletin, notes);
  }
  for (const [prefix, call, purpose] of [['T70', 'T70A', 'klupske'], ['T71', 'T71CE', 'privremene klupske']]) {
    addRow(places.get('SM'), prefix, 'contextual', true, ituBulletin,
      `ITU navodi uporabu oznake ${call} za potrebe ${purpose} postaje u San Marinu.`, {documentedUse: true});
  }
  addRow(places.get('sh-ascension'), 'ZD8', 'contextual', true, ituBulletin,
    'ITU navodi ZD8 s jednim do tri završna slova za otok Ascension.');
  addRow(places.get('sh-tristan'), 'ZD9', 'contextual', true, ituBulletin,
    'ITU navodi ZD9 s jednim do tri završna slova za Tristan da Cunhu i otok Gough.');
  addRow(places.get('GL'), 'XP', 'amateur', true, 'gl-amateur-order-1999',
    'Grenlandski propis navodi OX i XP kao dvije serije koje grenlandska uprava dodjeljuje u amaterske svrhe.');
  addRow(places.get('FO'), 'OW', 'unverified', false, ituBulletin,
    'Country Files povezuje OW s Farskim otocima. U tablici ITU-a za sadašnje amaterske dodjele naveden je OY sa znamenkama od 1 do 9.');
  addRow(places.get('MC'), '3A9', 'contextual', false, ituBulletin, 'ITU bilten navodi 3A9 za eksperimentalne postaje u Monaku.');
  for (const prefix of ['ZB0', 'ZB3']) {
    addRow(places.get('GI'), prefix, 'contextual', true, ituBulletin, 'ITU bilten navodi ovaj oblik u britanskoj tablici za Gibraltar.');
  }

  addRow(places.get('GI'), 'ZG', 'contextual', false, countryFiles,
    'Country Files navodi i ovaj oblik. U pregledanoj britanskoj tablici prijavljene su serije ZB0, ZB2 i ZB3.');

  const grenada = places.get('GD');
  addRow(grenada, 'J3', 'amateur', true, grenadianCallsigns, 'Lokalno amatersko društvo navodi J3 kao amatersku seriju Grenade.');
  for (const [digit, purpose, trainable = true] of [
    ['2', 'repetitore ili eksperimentalne postaje', false],
    ['3', 'početni razred'],
    ['4', 'natjecanja'],
    ['5', 'napredni razred'],
    ['6', 'klupske postaje i nacionalne organizacije'],
    ['7', 'rezidente bez državljanstva'],
    ['8', 'posjetitelje i posebne dodjele'],
    ['9', 'opći razred'],
  ]) {
    addRow(grenada, 'J3' + digit, 'contextual', trainable, grenadianCallsigns, `Grenadsko amatersko društvo navodi ovaj oblik za ${purpose}.`);
  }
  const saintKitts = places.get('KN');
  addRow(saintKitts, 'V4', 'amateur', true, saintKittsCallsigns, 'Registar regulatora bilježi ovu amatersku seriju i više oblika za posjetitelje.');
  addRow(saintKitts, 'V44', 'amateur', true, saintKittsCallsigns, 'NTRC ovaj oblik bilježi u registru domaćih amaterskih postaja.');
  for (const prefix of ['V47', 'V48']) {
    addRow(saintKitts, prefix, 'contextual', true, saintKittsCallsigns, 'NTRC bilježi ovaj oblik među posjetiteljskim dodjelama.');
  }
  const turksCaicos = places.get('TC');
  addRow(turksCaicos, 'VP5', 'amateur', true, turksCaicosCallsigns, 'Službeni obrazac dozvole za rezidente navodi VP5 s tri završna slova.');
  addRow(turksCaicos, 'VQ5', 'contextual', false, ituBulletin,
    'ITU bilten navodi ovaj oblik, zabilježen i u natjecanjima. Trenutačni službeni obrazac za rezidente upotrebljava VP5.');
  addRow(places.get('HT'), 'HH', 'amateur', true, ituBulletin, 'ITU bilten navodi HH, znamenku radijskog područja i dva završna slova.');
  addRow(places.get('HT'), '4V', 'contextual', false, haitiEventCallsigns, 'Radio Club d’Haïti dokumentira ovaj oblik za prigodnu postaju.');
  for (const [id, prefix] of [['AI', 'VP2E'], ['MS', 'VP2M'], ['VG', 'VP2V']]) {
    addRow(places.get(id), prefix, 'amateur', true, ituBulletin,
      'ITU bilten navodi ovaj oblik u britanskoj tablici za prekomorska područja.');
  }
  addRow(places.get('AG'), 'V2', 'amateur', true, iaruMemberSocieties, 'IARU bilježi ovu obitelj kod amaterske udruge Antigve i Barbude.');
  addRow(places.get('AG'), 'V21', 'contextual', true, iaruMemberSocieties, 'IARU bilježi V21 među amaterskim oznakama Antigve i Barbude.');
  addRow(places.get('VC'), 'J8', 'amateur', true, iaruMemberSocieties, 'IARU bilježi ovu obitelj kod lokalne amaterske udruge Svetog Vincenta i Grenadina.');
  for (const prefix of ['J85', 'J88']) {
    addRow(places.get('VC'), prefix, 'contextual', true, iaruMemberSocieties, 'IARU bilježi ovaj oblik kod amaterskih postaja u Svetom Vincentu i Grenadinima.');
  }

  for (const [id, prefix, status, note] of [
    ['CF', 'TL', 'amateur', 'ITU bilten navodi TL8, nakon kojeg slijede dva ili tri slova.'],
    ['CF', 'TL8', 'amateur', 'ITU bilten ovaj oblik navodi za amaterske i eksperimentalne postaje.'],
    ['CG', 'TN8', 'amateur', 'ITU bilten za Republiku Kongo navodi raspon od TN8AA do TN8ZZ.'],
    ['TD', 'TT8', 'contextual', 'ITU bilten za Čad opisuje oblik TT8 s dva završna slova, od kojih je prvo A.'],
    ['TD', 'TT8A', 'contextual', 'U obliku prijavljenom ITU-u nakon TT8A dolazi još jedno slovo.'],
    ['KM', 'D6', 'amateur', 'ITU bilten za amaterske postaje na Komorima navodi D68 i dva završna slova.'],
    ['KM', 'D68', 'amateur', 'Prijavljena amaterska oznaka na Komorima počinje s D68 i završava dvama slovima.'],
    ['EG', 'SU', 'amateur', 'ITU bilten navodi SU, znamenku i dva završna slova za amaterske postaje u Egiptu.'],
    ['ET', 'ET', 'amateur', 'ITU bilten navodi ET3, 9E3 i 9F3 s dvama završnim slovima za amaterske postaje u Etiopiji.'],
    ['ET', '9E', 'amateur', 'ITU bilten navodi ET3, 9E3 i 9F3 s dvama završnim slovima za amaterske postaje u Etiopiji.'],
    ['ET', '9F', 'amateur', 'ITU bilten navodi ET3, 9E3 i 9F3 s dvama završnim slovima za amaterske postaje u Etiopiji.'],
    ['ET', 'ET3', 'amateur', 'ITU bilten navodi ET3, 9E3 i 9F3 s dvama završnim slovima za amaterske postaje u Etiopiji.'],
    ['ET', '9E3', 'amateur', 'ITU bilten navodi ET3, 9E3 i 9F3 s dvama završnim slovima za amaterske postaje u Etiopiji.'],
    ['ET', '9F3', 'amateur', 'ITU bilten navodi ET3, 9E3 i 9F3 s dvama završnim slovima za amaterske postaje u Etiopiji.'],
    ['LS', '7P', 'amateur', 'ITU bilten navodi 7P8 i skupinu do tri završna slova.'],
    ['LS', '7P8', 'amateur', 'Prijavljeni amaterski i eksperimentalni oblik u Lesotu počinje s 7P8.'],
    ['LY', '5A', 'amateur', 'ITU bilten navodi 5A, znamenku i najviše tri slova. Neki su oblici prijavljeni i za eksperimentalne postaje.'],
    ['NE', '5U', 'contextual', 'Jedan oblik prijavljen ITU-u počinje s 5U, znamenkom od 2 do 9 i slovom V.'],
    ['NG', '5N', 'amateur', 'ITU bilten navodi 5N, znamenku radijskog područja i tri slova.'],
    ['SY', 'YK', 'amateur', 'ITU bilten navodi YK, znamenku i jedno do tri slova te YK/ uz matičnu oznaku za pojedinačne gostujuće operatore.'],
    ['SY', '6C', 'contextual', 'ITU bilten navodi obitelj 6C za posebne događaje.'],
    ['LA', 'XW', 'amateur', 'ITU bilten navodi raspon XW8AA–XW8DZ za amaterske postaje u Laosu.'],
    ['LA', 'XW8', 'contextual', 'ITU bilten navodi XW8AA–XW8DZ za amaterske i XW8EA–XW8EZ za eksperimentalne postaje. Završetak određuje vrstu postaje.'],
    ['MM', 'XZ', 'amateur', 'ITU bilten navodi raspon XZ2AA–XZ2ZZ za amaterske i eksperimentalne postaje u Mjanmaru.'],
    ['MM', 'XZ2', 'amateur', 'Prijavljeni raspon za amaterske i eksperimentalne postaje u Mjanmaru je XZ2AA–XZ2ZZ.'],
    ['VA', 'HV', 'amateur', 'ITU bilten navodi HV, znamenku i dva završna slova za amaterske postaje u Vatikanu.'],
  ]) {
    addRow(places.get(id), prefix, status, true, ituBulletin, note);
  }
  addRow(places.get('LA'), 'XW8E', 'contextual', false, ituBulletin, 'Raspon XW8EA–XW8EZ prijavljen je ITU-u za eksperimentalne postaje.');
  for (const digit of allDigits) {
    addRow(places.get('NG'), '5N' + digit, 'amateur', true, ituBulletin,
      'Znamenka u prijavljenom obliku 5N označava radijsko područje. Za amaterske postaje slijede tri slova.');
    addRow(places.get('LY'), '5A' + digit, 'amateur', true, ituBulletin,
      digit === '0' || digit === '1'
        ? 'ITU bilten ovaj oblik navodi među amaterskim oblicima.'
        : 'ITU bilten ovu znamenku navodi u amaterskim i eksperimentalnim oblicima.');
  }
  for (const digit of '23456789') {
    addRow(places.get('NE'), '5U' + digit + 'V', 'contextual', true, ituBulletin,
      'Jedan amaterski i eksperimentalni oblik prijavljen ITU-u. Slijedi još jedno ili dva slova.');
  }
  for (const [digit, purpose] of [
    ['0', 'klupske postaje'], ['1', 'južno područje'], ['2', 'sjeverno područje'], ['3', 'istočno područje'],
    ['4', 'zapadno područje'], ['8', 'radiofarove'], ['9', 'skupine gostujućih radioamatera'],
  ]) {
    addRow(places.get('SY'), 'YK' + digit, 'contextual', true, ituBulletin,
      `ITU bilten navodi ovaj oblik za ${purpose}.`);
  }

  const armenia = places.get('AM');
  addRow(armenia, 'EK', 'amateur', true, armenianCallsigns,
    'Armenski propis navodi EK za domaće oznake i EK/ uz matičnu pozivnu oznaku odobrenog gostujućeg operatora.');
  const georgia = places.get('GE');
  addRow(georgia, '4L', 'amateur', true, georgianCallsigns,
    'Gruzijski propis navodi 4L uz matičnu oznaku gostujućeg operatora te 4L0–4L9 za redovne dodjele.');
  const kyrgyzstan = places.get('KG');
  addRow(kyrgyzstan, 'EX', 'amateur', true, ituBulletin,
    'ITU bilten navodi EX, znamenku i jedno ili dva slova te EX/ uz matičnu oznaku gostujućeg operatora.');
  const kazakhstan = places.get('KZ');
  addRow(kazakhstan, 'UN', 'amateur', true, kazakhCallsigns,
    'Kazahstanski propis navodi UN kao redovnu seriju te UN/ uz matičnu oznaku za rad u posjetu.');
  for (const digit of allDigits) {
    addRow(georgia, '4L' + digit, 'amateur', true, georgianCallsigns,
      'Gruzijski propis ovu znamenku navodi među redovnim dodjelama. Broj ne služi za prepoznavanje regije.');
    addRow(kyrgyzstan, 'EX' + digit, 'amateur', true, ituBulletin,
      'ITU bilten navodi EX, jednu znamenku i jedno ili dva završna slova.');
    addRow(kazakhstan, 'UN' + digit, 'amateur', true, kazakhCallsigns,
      'Znamenka je dio redovne oznake. Područje dodjele kod redovne oznake određuje prvo završno slovo.');
  }
  addRow(kazakhstan, 'UO', 'contextual', false, kazakhCallsigns,
    'Propis predviđa UO nakon iscrpljenja serije UN. Uporaba tog uvjetnog oblika ostaje za provjeru.');
  addRow(kazakhstan, 'UP', 'contextual', true, kazakhCallsigns, 'Kazahstanski propis navodi UP za posebne oznake.');
  addRow(kazakhstan, 'UQ', 'allocation', false, kazakhCallsigns,
    'Propis navodi UQ kao rezervu do posebne odluke.');
  const uzbekistan = places.get('UZ');
  addRow(uzbekistan, 'UK', 'amateur', true, uzbekCallsigns,
    'Uzbekistanski propis navodi UK te UK/ za odobren rad u posjetu. Područje dodjele određuje prvo slovo sufiksa.');
  addRow(uzbekistan, 'UK8', 'contextual', true, uzbekCallsigns,
    'Propis opisuje blok UK8 i prvu dodjelu u njemu. Završna slova razlikuju područje i vrstu postaje.');
  for (const digit of ['7', '9']) {
    addRow(uzbekistan, 'UK' + digit, 'contextual', true, uzbekCallsigns,
      'CEMC navodi ovaj broj kao jedan od sljedećih blokova dodjele iza UK8. Područje određuje prvo završno slovo.');
  }
  for (const prefix of ['UJ', 'UL', 'UM']) {
    addRow(uzbekistan, prefix, 'unverified', false, countryFiles,
      'Country Files navodi ovaj oblik. Pregledani uzbekistanski propis za amaterske dodjele navodi seriju UK.');
  }

  addRow(places.get('LV'), 'YL', 'amateur', true, latvianCallsigns,
    'Latvijski propis navodi YL, znamenku i sufiks čija duljina ovisi o razredu i vrsti dozvole.');
  addRow(places.get('AZ'), '4K0', 'contextual', true, azerbaijanContest,
    'Azerbajdžanski radioamaterski savez bilježi ovaj početak oznake za natjecateljsku ekspediciju 2025.');
  addRow(places.get('BD'), 'S2', 'amateur', true, bangladeshSociety,
    'Radioamatersko društvo Bangladeša objavljuje klupsku oznaku u obitelji S21.');
  addRow(places.get('BD'), 'S21', 'amateur', true, bangladeshSociety,
    'Radioamatersko društvo Bangladeša za klupsku postaju koristi obitelj S21.');
  addRow(places.get('SS'), 'Z81', 'contextual', true, southSudanOperation,
    'ARRL opisuje amatersku aktivaciju u Jubi 2013. s ovim početkom pozivne oznake.');
  addRow(places.get('SA'), 'HZ0', 'contextual', true, saudiSpaceContact,
    'Saudijski regulator CST bilježi ovaj početak oznake za poseban amaterski kontakt sa svemirskom postajom.');
  addRow(places.get('SD'), 'ST2', 'contextual', true, iaruMemberSocieties,
    'U IARU-ovu popisu sudanska radioamaterska udruga ima zabilježenu oznaku iz obitelji ST2.');

  for (const [place, prefix, source] of [
    [armenia, 'EK/', armenianCallsigns],
    [georgia, '4L/', georgianCallsigns],
    [kyrgyzstan, 'EX/', ituBulletin],
    [kazakhstan, 'UN/', kazakhCallsigns],
    [uzbekistan, 'UK/', uzbekCallsigns],
    [places.get('SY'), 'YK/', ituBulletin],
  ]) {
    addRow(place, prefix, 'contextual', false, source,
      'Dokumentirani oblik ispred matične pozivne oznake odobrenog gostujućeg operatora.',
      {operatingIndicator: true});
  }
  addRow(places.get('GQ'), '3C3', 'contextual', true, biokoOperation,
    'Ekspedicijski tim dokumentira amaterski rad iz Malaba na otoku Bioko u rujnu 2025.');
  addRow(places.get('KM'), 'D60', 'contextual', true, comorianIota,
    'IOTA bilježi više amaterskih aktivacija na Komorima s ovim početkom pozivne oznake.');
  addRow(places.get('TD'), 'TT1', 'contextual', true, chadianOperation,
    'Operator je izvijestio o radu iz Čada potkraj 2025. s ovim početkom pozivne oznake.');
  addRow(places.get('SO'), '6O6', 'contextual', true, somaliOperation,
    'Izvještaj ekspedicije opisuje dodjelu oznake i rad iz Garowea u Puntlandu 2018.');

  const ukraine = places.get('UA');
  for (const prefix of ['UR', 'US', 'UT', 'UU', 'UV', 'UW', 'UX', 'UY', 'UZ']) {
    const note = prefix === 'UU'
      ? 'Ukrajinski plan dodjele pridružuje UU0–UU8 Krimu, a UU9 Sevastopolju. Plan opisuje dodjelu.'
      : 'NKEK navodi ovu redovnu seriju. Prvo završno slovo u oznaci pokazuje područje dodjele.';
    addRow(ukraine, prefix, 'amateur', true, ukrainianCallsigns, note);
    for (const digit of allDigits) addRow(ukraine, prefix + digit, 'amateur', true, ukrainianCallsigns, note);
  }
  for (const prefix of ['EM', 'EN', 'EO']) {
    addRow(ukraine, prefix, 'contextual', true, ukrainianCallsigns,
      'Ukrajinski pravilnik navodi ovu seriju za posebne ili skraćene oznake.');
  }
  addRow(ukraine, 'UT/', 'contextual', false, ukrainianCallsigns,
    'Ukrajinski pravilnik navodi oblik UT/ ispred matične oznake gostujućeg operatora.', {operatingIndicator: true});
  addRow(ukraine, 'U5', 'unverified', false, countryFiles,
    'Country Files navodi U5. U pregledanom ukrajinskom pravilniku redovne su serije UR–UZ.');

  for (const [prefix, note] of [
    ['R', 'ITU bilten navodi oblike s jednim ili dvama početnim slovima, ovisno o vrsti postaje i dozvoli.'],
    ['U', 'ITU bilten u ruskoj amaterskoj tablici navodi UA–UI. Puna oznaka i sufiks mogu pobliže odrediti dodjelu.'],
    ['RA', 'ITU bilten navodi serije RA–RZ u više razreda i oblika.'],
    ['UA', 'ITU bilten navodi seriju UA u tablici amaterskih i eksperimentalnih postaja.'],
    ['RR', 'ITU bilten navodi posebne oblike RR sa znamenkom i dvama ili trima slovima za repetitore.'],
    ['RB', 'ITU bilten uz redovne raspone navodi poseban oblik RB sa znamenkom i dvama slovima za radiofarove.'],
  ]) {
    addRow(placeInfo('RU'), prefix, 'contextual', true, ituBulletin, note);
  }

  const russianDirectoryNotes = [
    [/^(?:RF|UH)/, 'Naredba br. 4, t. 8.13., ovu seriju navodi kao pričuvu za posebnu odluku.'],
    [/^RE/, 'Naredba br. 4, t. 8.10., ovu seriju navodi za privremene dodjele određenim stranim operatorima. Ovaj zapis iz CTY-a ostaje za pretraživanje.'],
    [/^UE/, 'Naredba br. 4, t. 8.6.5.3., ovu seriju navodi za privremene oznake događaja. Ovaj zapis iz CTY-a ostaje za pretraživanje.'],
    [/^RI(?!1F)/, 'Naredba br. 4, t. 8.6.5.4., navodi posebne oblike za otoke i ekspedicije. Za precizno područje treba puna oznaka.'],
    [/^U[0-9]/, 'CTY navodi ovaj oblik. Naredba br. 4, t. 8.3., u redovnom obrascu iza U navodi i drugo slovo.'],
  ];
  const russianPermanentSeries = /^(?:R[ACDGJ-OQT-Z]?|U[ABCDFGI])([0289])([FGKX])?$/;
  for (const [id, row] of rows) {
    if (row.iso !== 'RU' || row.sourceId !== countryFiles) continue;

    const reference = russianDirectoryNotes.find(([pattern]) => pattern.test(row.prefix));
    if (reference) {
      rows.set(id, {...row, status: 'contextual', trainable: false, sourceId: russianCallsigns, notes: reference[1]});
      continue;
    }
    const assignment = russianPermanentSeries.exec(row.prefix);
    if (!assignment) continue;
    const [, digit, letter] = assignment;
    if (row.territoryId === 'ru-asia' && !letter) {
      if (digit === '8' || digit === '9') {
        const {id: territoryId, place, aliases} = placeInfo('RU');
        rows.set(id, {...row, territoryId, place, aliases, status: 'amateur', sourceId: russianGeographicCallsigns,
          notes: 'Pri redovnoj dodjeli područje određuju znamenka i prvo slovo iza nje. Na primjer, 8F i 9F upućuju na Permski kraj, a 8X i 9X na Republiku Komi.'});
        continue;
      }
      if (digit === '0') {
        rows.set(id, {...row, status: 'amateur', sourceId: russianGeographicCallsigns,
          notes: 'Redovne dodjele sa znamenkom 0 u Prilogu 2 obuhvaćaju više područja azijskog dijela Rusije. Prvo slovo iza znamenke razlikuje područja, primjerice 0Q za Jakutiju ili 0X za Kamčatku.'});
        continue;
      }
    }
    if (row.territoryId === 'ru-kaliningrad') {
      rows.set(id, {...row, assignmentArea: true, sourceId: russianGeographicCallsigns,
        notes: 'Prilog 2 navodi 2F i 2K za Kalinjingradsku oblast te za nju pridržava redovne serije RA2 i UA2–UI2.'});
    } else if (row.territoryId === 'RU' && (digit === '8' || digit === '9') && letter) {
      const area = places.get(letter === 'X' ? 'ru-komi' : 'ru-perm-krai');
      rows.set(id, {...row, territoryId: area.id, place: area.place, aliases: area.aliases, assignmentArea: true,
        sourceId: russianGeographicCallsigns,
        notes: 'Pri redovnoj dodjeli znamenka i sljedeće slovo označavaju područje povezano s adresom pri dodjeli. Za trenutačnu lokaciju rada treba dodatni podatak.'});
    }
  }
  const franzJosef = places.get('ru-franz-josef');
  for (const prefix of ['RI1F', 'RI1FJ']) {
    addRow(franzJosef, prefix, 'contextual', true, russianGeographicCallsigns,
      'Naredba br. 74 pridržava ovaj oblik postajama na otočju Zemlja Franje Josipa i otoku Viktorija.');
  }
  addRow(places.get('AQ'), 'RI1AN', 'contextual', true, russianGeographicCallsigns,
    'Naredba br. 74 navodi raspon RI1ANA–RI1ANZ za antarktičke ekspedicije. Za takve ekspedicije navodi i zaseban obrazac RI00ANT–RI99ANT.');

  const moldova = places.get('MD');
  addRow(moldova, 'ER', 'amateur', true, moldovanCallsigns,
    'ARCOM navodi ER. Kod redovnih pozivnih oznaka znamenka 1–5 određuje područje dodjele.');
  for (const [digit, , placesInArea] of moldovanAssignmentAreas) {
    addRow(places.get('md-district-' + digit), 'ER' + digit, 'amateur', true, moldovanCallsigns,
      `U ARCOM-ovu području dodjele obuhvaćena su mjesta ili okruzi: ${placesInArea}. Operator može zatražiti zadržavanje oznake nakon preseljenja.`,
      {assignmentArea: true});
  }
  for (const digit of '06789') {
    addRow(moldova, 'ER' + digit, 'contextual', true, moldovanCallsigns,
      'ARCOM ovaj oblik dopušta za posebne namjene. Posebna oznaka može sadržavati i više znamenaka.');
  }
  addRow(moldova, 'ER/', 'contextual', false, moldovanCallsigns,
    'Za određene gostujuće operatore ARCOM navodi ER/ ispred matične oznake.', {operatingIndicator: true});

  const turkey = places.get('TR');
  for (const [prefix, type] of [
    ['TA', 'operatore razreda A'], ['TB', 'operatore razreda B ili C'],
    ['TC', 'privremenu uporabu na natjecanjima i u posebnim prilikama'],
    ['YM', 'organizacije i repetitore'],
  ]) {
    addRow(turkey, prefix, 'amateur', true, turkishCallsigns,
      `Turski pravilnik navodi ovu seriju za ${type}.`);
  }
  for (const prefix of ['TA', 'TB', 'YM']) {
    addRow(places.get('tr-islands'), prefix + '0', 'amateur', true, turkishCallsigns,
      'Prilog 1 turskog pravilnika otocima dodjeljuje znamenku 0.', {assignmentArea: true});
    addRow(places.get('tr-europe'), prefix + '1', 'amateur', true, turkishCallsigns,
      'Prilog 1 turskog pravilnika navodi europski dio kopna. Obuhvaća i europske dijelove Istanbula i Çanakkalea.',
      {assignmentArea: true});
    for (const [digit, , provinces] of turkishAssignmentAreas) {
      addRow(places.get('tr-district-' + digit), prefix + digit, 'amateur', true, turkishCallsigns,
        `Prilog 1 povezuje ovu znamenku s područjem dodjele: ${provinces}.`, {assignmentArea: true});
    }
  }
  addRow(places.get('tr-europe'), 'TC1', 'unverified', false, countryFiles,
    'Country Files povezuje TC1 s europskim dijelom. U turskom pravilniku TC je privremena serija s posebnim pravilima za prigodne oznake.');

  const belarus = places.get('BY');
  for (const prefix of ['EU', 'EW']) {
    addRow(belarus, prefix, 'amateur', true, belarusianCallsigns, 'BelGIE navodi ovu redovnu seriju.');
    for (const [digit, id] of belarusianAssignmentAreas) {
      addRow(places.get('by-' + id), prefix + digit, 'amateur', true, belarusianCallsigns,
        'BelGIE ovu znamenku pridružuje području dodjele redovne pozivne oznake.', {assignmentArea: true});
    }
  }
  addRow(belarus, 'EV', 'contextual', true, belarusianCallsigns,
    'BelGIE navodi EV za posebne oznake. Kod posebnih oblika znamenka ne utvrđuje područje stanovanja.');
  for (const prefix of ['EU5', 'EV5', 'EW5']) {
    addRow(belarus, prefix, 'contextual', true, belarusianCallsigns,
      'BelGIE navodi ovaj oblik za natjecanja i terenske susrete.');
  }
  addRow(belarus, 'EW/', 'contextual', false, belarusianCallsigns,
    'BelGIE navodi EW/ uz matičnu oznaku odobrenog gostujućeg operatora.', {operatingIndicator: true});

  const tajikistan = places.get('TJ');
  addRow(tajikistan, 'EY', 'amateur', true, tajikCallsigns,
    'Tadžikistanski radioamaterski savez objavljuje područja svojih pozivnih oznaka EY.');
  addRow(tajikistan, 'EY1', 'contextual', true, tajikCallsigns,
    'Tadžikistanski radioamaterski savez navodi ovu obitelj za postaje saveza.');
  for (const [digit, id] of tajikAssignmentAreas) {
    const area = places.get('tj-' + id);
    addRow(area, 'EY' + digit, 'amateur', true, tajikCallsigns,
      'Tadžikistanski radioamaterski savez ovom znamenkom označava svoje pozivno područje.', {assignmentArea: true});
    addRow(area, 'EY' + digit + '/', 'contextual', false, tajikVisitors,
      'Savez navodi obitelj EY sa znamenkom područja ispred matične oznake odobrenog gostujućeg operatora.',
      {operatingIndicator: true});
  }
  for (const digit of '023') {
    addRow(tajikistan, 'EY' + digit, 'allocation', false, tajikCallsigns,
      'Tadžikistanski radioamaterski savez navodi ovu obitelj kao rezerviranu.');
  }
  addRow(places.get('TM'), 'EZ', 'contextual', true, iaruQslBureaus,
    'IARU-ov popis QSL ureda povezuje obitelj EZ s Turkmenistanom. Trenutačni postupak redovnih dodjela ostaje za provjeru.');

  for (const [prefix, purpose] of [
    ['XT', 'oznaku XT2 ili XT3 i dva završna slova'],
    ['XT2', 'ovu oznaku s dva završna slova'],
    ['XT3', 'ovu oznaku s dva završna slova'],
  ]) {
    addRow(places.get('BF'), prefix, 'amateur', true, ituBulletin,
      `ITU bilten navodi ${purpose} za amaterske i eksperimentalne postaje.`);
  }
  for (const prefix of ['3X', ...[...allDigits].map((digit) => '3X' + digit)]) {
    addRow(places.get('GN'), prefix, 'amateur', true, ituBulletin,
      'ITU bilten navodi 3X, znamenku i dva završna slova za amaterske postaje u Gvineji.');
  }
  for (const prefix of ['J5', 'J52']) {
    addRow(places.get('GW'), prefix, 'contextual', true, ituBulletin,
      'ITU bilten dokumentira jedan oblik u rasponu J52UAB–J52UAI u Gvineji Bisau.');
  }
  const sierraLeone = places.get('SL');
  addRow(sierraLeone, '9L', 'amateur', true, ituBulletin,
    'ITU bilten navodi 9L, znamenku od 0 do 8 i završna slova za amatersku uporabu.');
  for (const [digit, id] of sierraLeoneAssignmentAreas) {
    addRow(places.get('sl-' + id), '9L' + digit, 'amateur', true, ituBulletin,
      'ITU bilten ovu znamenku pridružuje imenovanom radijskom području.', {assignmentArea: true});
  }
  for (const [digit, note] of [
    ['0', 'male brodove i obalne otoke'], ['6', 'amaterske postaje u općem rasponu'],
    ['7', 'početnički razred'], ['8', 'rad u razredu B na VHF-u i UHF-u'],
  ]) {
    addRow(sierraLeone, '9L' + digit, 'contextual', true, ituBulletin, `ITU bilten navodi ovaj oblik za ${note}.`);
  }
  addRow(sierraLeone, '9L5', 'contextual', true, sierraLeoneExpedition,
    'Ekspedicijski izvještaj dokumentira dodjelu i rad iz Bureha 2024. Znamenka ovdje nema potvrđenu zasebnu regiju.');
  addRow(sierraLeone, '9L/', 'contextual', false, ituBulletin,
    'ITU bilten navodi 9L/ ispred matične pozivne oznake za privremeni rad u posjetu.', {operatingIndicator: true});

  for (const [id, prefix, source, note] of [
    ['AO', 'D2', arrlDxccCurrent, 'ARRL DXCC povezuje obitelji D2 i D3 s Angolom.'],
    ['AO', 'D3', arrlDxccCurrent, 'ARRL DXCC povezuje obitelji D2 i D3 s Angolom.'],
    ['CD', '9Q1', africanExpeditions, 'Ekspedicijski tim dokumentira amaterski rad u Demokratskoj Republici Kongu 2023.'],
    ...['9O', '9P', '9Q', '9R', '9S', '9T'].map((prefix) => [
      'CD', prefix, arrlDxccCurrent, 'ARRL DXCC vodi raspon 9O–9T uz Demokratsku Republiku Kongo.',
    ]),
    ['ER', 'E3', arrlDxccCurrent, 'ARRL DXCC vodi obitelj E3 za Eritreju.'],
    ['ER', 'E30', eritreaExpedition, 'GDXF objavljuje izvještaj amaterske ekspedicije iz Eritreje 2015.'],
    ['EH', 'S0', arrlDxccCurrent, 'ARRL DXCC ovaj oblik povezuje sa Zapadnom Saharom u svojem programu i bilježi da serija S0 nije međunarodno dodijeljena.'],
    ['LR', 'EL', arrlDxccCurrent, 'ARRL DXCC za Liberiju vodi obitelj EL.'],
    ['LR', 'EL2', iaruMemberSocieties, 'IARU navodi ovaj oblik kod liberijske radioamaterske udruge.'],
    ['LR', 'A8', liberianExpedition, 'Ekspedicijski tim dokumentira rad iz Liberije 2019. s obitelji A82.'],
    ['LR', 'A82', liberianExpedition, 'Ekspedicijski tim dokumentira ovaj oblik iz Liberije 2019.'],
    ['ML', 'TZ', arrlDxccCurrent, 'ARRL DXCC vodi ovu amatersku obitelj za Mali.'],
    ['TG', '5V', arrlDxccCurrent, 'ARRL DXCC vodi 5V za Togo.'],
    ['TG', '5V7', togoleseOperation, 'Ekspedicijski dnevnik dokumentira uporabu ovog oblika u Togu 2022.'],
    ['PS', 'E4', arrlDxccCurrent, 'Serija E4A – E4Z međunarodno je dodijeljena. ARRL DXCC vodi amatersku obitelj E4 za Palestinu.'],
    ['AF', 'YA', arrlDxccCurrent, 'ARRL DXCC povezuje ovu amatersku obitelj s Afganistanom.'],
    ['AF', 'T6', arrlDxccCurrent, 'ARRL DXCC povezuje ovu amatersku obitelj s Afganistanom.'],
    ['KH', 'XU', arrlDxccCurrent, 'ARRL DXCC vodi obitelj XU za Kambodžu.'],
    ['TL', '4W', arrlDxccCurrent, 'ARRL DXCC vodi obitelj 4W za Istočni Timor.'],
    ['YE', '7O', arrlDxccCurrent, 'ARRL DXCC vodi obitelj 7O za Jemen.'],
    ['YE', '7O2', yemenOperation, 'ARRL-ov bilten bilježi amaterski rad iz Jemena 2024. s ovim početkom oznake.'],
  ]) {
    addRow(places.get(id), prefix, 'contextual', true, source, note);
  }

  for (const prefix of ['TA', 'TB']) {
    for (const digit of allDigits) {
      const areaId = digit === '0' ? 'tr-islands' : digit === '1' ? 'tr-europe' : 'tr-district-' + digit;
      addRow(places.get(areaId), prefix + digit + '/', 'contextual', false, turkishCallsigns,
        'Pravilnik navodi ovaj oblik prije matične oznake odobrenog gostujućeg operatora uz obostrano priznavanje.',
        {operatingIndicator: true});
    }
  }
  const mongolia = places.get('MN');
  for (const prefix of ['JT', 'JU', 'JV']) {
    addRow(mongolia, prefix, 'amateur', true, mongolianCallsigns,
      'Mongolski propis iza ove serije predviđa znamenku područja i dodijeljena završna slova.');
  }
  addRow(mongolia, 'JT1/', 'contextual', false, mongolianCallsigns,
    'Mongolski propis prikazuje ovaj primjer ispred matične oznake gostujućeg operatora.',
    {operatingIndicator: true});
  addRow(places.get('TL'), '4W8', 'contextual', true, timorExpedition,
    'Ekspedicijski tim dokumentira amaterski rad iz Istočnog Timora 2023. s ovim početkom oznake.');
  addRow(places.get('EH'), 'S01', 'contextual', true, sahrawiAmateurClub,
    'Sahrawi Amateur Radio Club dokumentira klupsku postaju s ovim početkom pozivne oznake.');
  addRow(places.get('ML'), 'TZ6', 'contextual', true, iaruMemberSocieties,
    'IARU navodi ovaj oblik kod radioamaterske udruge Malija.');

  const slovakia = places.get('SK');
  addRow(slovakia, 'OM', 'amateur', true, slovakCallsigns, 'Slovački regulator objavljuje područja i posebne namjene serije OM.');
  for (const digit of '01245678') {
    addRow(slovakia, 'OM' + digit, 'amateur', true, slovakCallsigns,
      'Slovački regulator svojom tablicom veže uobičajenu dodjelu ove znamenke uz skupinu okruga.');
  }
  addRow(slovakia, 'OM3', 'contextual', true, slovakCallsigns, 'Slovački regulator navodi da su te oznake izdavane u prethodnom razdoblju.');
  addRow(slovakia, 'OM9', 'contextual', true, slovakCallsigns, 'Slovački regulator navodi posebne i ispitne postaje uz posebno dopuštenje.');

  for (const row of rows.values()) {
    if (!vk9Areas.includes(row.territoryId) || !/^(AX|VI|VK|VZ)9/.test(row.prefix) || row.prefix === 'VK9') continue;
    const unverified = row.prefix.startsWith('VZ');
    const note = unverified
      ? 'Country Files bilježi ovaj oblik. Australski regulator ne navodi VZ među sadašnjim vrstama amaterskih pozivnih oznaka.'
      : 'Country Files povezuje ovaj oblik s područjem. Iz pozivne oznake bez dodatnog podatka nije moguće pouzdano odrediti otok prema sadašnjim pravilima ACMA-e.';
    addRow(places.get(row.territoryId), row.prefix, unverified ? 'unverified' : 'contextual', false, countryFiles, note);
  }

  const australia = places.get('AU');
  addRow(australia, 'VK', 'amateur', true, australianCallsigns,
    'VK je osnovni australski prefiks. Znamenka od 1 do 8 obično upućuje na područje boravišta pri dodjeli. Operator može zadržati oznaku nakon preseljenja.');
  for (const [index, [id]] of australianAssignmentAreas.entries()) {
    addRow(places.get(id), 'VK' + (index + 1), 'contextual', true, australianCallsigns,
      'ACMA uobičajeno dodjeljuje ovu znamenku prema području boravišta. Postoje iznimke pri dodjeli, a operator može zadržati oznaku nakon preseljenja.',
      {assignmentArea: true});
  }
  const contestFamily = 'Australski regulator navodi ovaj prefiks za amaterska natjecanja.';
  for (const [prefix, notes] of [
    ['AX', 'Prigodni prefiks. U dodijeljenoj oznaci VK se može zamijeniti s AX 26. siječnja, 25. travnja i 17. svibnja.'],
    ['VI', 'Australski regulator navodi ovaj prefiks za posebne događaje.'],
    ['VJ', contestFamily],
    ['VL', contestFamily],
  ]) {
    addRow(australia, prefix, 'contextual', true, australianCallsigns, notes);
  }
  for (const id of vk9Areas) {
    addRow(places.get(id), 'VK9', 'contextual', true, australianCallsigns,
      'VK9 je zajednički niz za rad iz više australskih vanjskih područja. Za točan otok potreban je dodatni podatak.');
  }
  const australianAntarctica = places.get('aq-australian-antarctic-territory');
  for (const [prefix, note] of [
    ['VK0', 'ACMA dodjeljuje VK0 za rad na Australskom antarktičkom teritoriju.'],
    ['AX0', 'Na propisane datume operator na Australskom antarktičkom teritoriju može u dodijeljenoj oznaci zamijeniti VK s AX.'],
  ]) {
    addRow(australianAntarctica, prefix, 'contextual', true, australianCallsigns, note);
    addRow(places.get('AQ'), prefix, 'contextual', false, australianCallsigns, note);
  }
  addRow(places.get('AQ'), 'VI0', 'contextual', false, countryFiles,
    'Country Files bilježi ovaj oblik. Prefiks VI koristi se za posebne događaje. Nije potvrđena stalna antarktička dodjela oblika VI0.');
  for (const [id, prefix] of [['au-lord-howe', 'VK9FL'], ['au-macquarie', 'VK0M'], ['HM', 'VK0H']]) {
    addRow(places.get(id), prefix, 'historical', false, countryFiles,
      'Country Files bilježi stariju vezu s tim područjem. Današnja politika ACMA-e propisuje drukčiji zemljopisni opseg za VK0 i VK9.');
  }

  const newZealand = places.get('NZ');
  addRow(newZealand, 'ZK', 'contextual', true, newZealandCallsigns,
    'RSM dio serije ZK navodi za novozelandske amaterske komunikacije u izvanrednim situacijama (AREC). Podserija ZK3 dodijeljena je Tokelauu, a pojedini drugi oblici služe drugim službama.');
  addRow(newZealand, 'ZL', 'amateur', true, newZealandCallsigns, 'ZL je osnovni novozelandski format amaterske pozivne oznake.');
  addRow(newZealand, 'ZM', 'contextual', true, newZealandCallsigns,
    'Za natjecanja i druge prigodne događaje novozelandska postaja može rabiti ZM umjesto ZL.');
  addRow(newZealand, 'ZL50', 'contextual', true, newZealandCallsigns,
    'RSM navodi ZL10 do ZL100 kao privremene formate za obilježavanje obljetnice rada.');
  addRow(newZealand, 'ZL6', 'contextual', true, newZealandCallsigns,
    'RSM rezervira ovu seriju za amaterske komunikacije posebne namjene uz odobrenje NZART-a.');
  addRow(places.get('NU'), 'E6', 'amateur', true, newZealandCallsigns,
    'Novozelandska tablica navodi međunarodnu dodjelu E6 za Niue i postupno napuštanje serije ZK2.');
  addRow(places.get('NU'), 'ZK2', 'historical', false, newZealandCallsigns,
    'Starija amaterska serija za Niue koja se prema tablici RSM-a postupno napušta nakon dodjele E6.');
  addRow(places.get('TK'), 'ZK3', 'amateur', true, newZealandCallsigns,
    'Novozelandska tablica pozivnih oznaka dodjeljuje podseriju ZK3 Tokelauu.');
  for (const [id, digit, notes] of [
    ['AQ', '5', 'Novozelandska privremena amaterska serija za rad na Antarktici.'],
    ['nz-chatham', '7', 'Novozelandska amaterska serija za otoke Chatham. RSM razlikuje stalne i privremene dozvole.'],
    ['nz-kermadec', '8', 'Novozelandska privremena amaterska serija za otoke Kermadec.'],
    ['nz-subantarctic', '9', 'Novozelandska privremena amaterska serija za subantarktičke otoke.'],
  ]) {
    addRow(places.get(id), 'ZL' + digit, 'contextual', true, newZealandCallsigns, notes);
    addRow(places.get(id), 'ZM' + digit, 'contextual', true, newZealandCallsigns,
      `Prigodni ili natjecateljski oblik serije ZL${digit} za ovo područje.`);
  }

  const vietnam = places.get('VN');
  for (const prefix of ['XV', '3W']) {
    addRow(vietnam, prefix, 'amateur', true, vietnameseCallsigns,
      'U vijetnamskim amaterskim oznakama iza prefiksa slijedi znamenka od 2 do 9 i jedno do četiri slova.');
    for (let digit = 2; digit <= 9; digit++) {
      addRow(vietnam, prefix + digit, 'amateur', true, vietnameseCallsigns,
        'Znamenka označuje područje postaje. Ova tablica ne navodi nazive pojedinih područja.');
    }
  }

  const thailand = places.get('TH');
  const thaiAreaExamples = [
    'Bangkok, Samut Prakan i Nonthaburi', 'Bangkok, Samut Prakan i Nonthaburi',
    'Chon Buri, Rayong i Trat', 'Nakhon Ratchasima, Buriram i Surin',
    'Khon Kaen, Loei i Nong Khai', 'Chiang Mai, Chiang Rai i Lampang',
    'Nakhon Sawan, Tak i Sukhothai', 'Ratchaburi, Phetchaburi i Nakhon Pathom',
    'Phuket, Krabi i Surat Thani', 'Songkhla, Pattani i Yala',
  ];
  for (const prefix of ['HS', 'E2']) {
    addRow(thailand, prefix, 'amateur', true, thaiCallsigns,
      'Iza prefiksa slijedi znamenka područja postaje i dva ili tri slova. Znamenke 0 i 1 pokrivaju istu skupinu pokrajina.');
    for (const [digit, provinces] of thaiAreaExamples.entries()) {
      const example = `Skupina područja uključuje ${provinces}. Izvor sadrži cijeli popis.`;
      addRow(thailand, prefix + digit, 'amateur', true, thaiCallsigns,
        prefix === 'E2' && digit === 2 ? `${example} Raspon E22AAA – E22AZZ namijenjen je eksperimentalnim postajama.` : example);
    }
  }
  addRow(thailand, 'E22A', 'unverified', false, thaiCallsigns,
    'U tablici je raspon E22AAA – E22AZZ namijenjen eksperimentalnim postajama.');

  const singapore = places.get('SG');
  addRow(singapore, '9V', 'amateur', true, singaporeCallsigns,
    'U Singapuru 9V1 označuje redovnu amatersku seriju, a 9V0 se dodjeljuje u posebnim prilikama.');
  addRow(singapore, '9V1', 'amateur', true, singaporeCallsigns,
    'Tablica ITU-a navodi osobne amaterske oznake od 9V1AA do 9V1ZZ.');
  addRow(singapore, '9V0', 'contextual', true, singaporeCallsigns,
    'U posebnim prilikama amaterske postaje koriste 9V0 s dva ili tri slova iza broja.');
  addRow(singapore, '9V2', 'unverified', false, singaporeCallsigns,
    'Tablica ITU-a prikazuje 9V2 kao seriju za eksperimentalne postaje.');
  addRow(singapore, 'S6', 'unverified', false, countryFiles,
    'Country Files povezuje ovaj oblik sa Singapurom. Aktualna amaterska uporaba nije potvrđena u pregledanim službenim izvorima.');

  const indonesia = places.get('ID');
  for (const [level, prefixes] of [['Siaga (General)', ['YD', 'YG']], ['Penggalang (Advanced)', ['YC', 'YF']], ['Penegak (Extra)', ['YB', 'YE']]]) {
    for (const prefix of prefixes) {
      addRow(indonesia, prefix, 'amateur', true, indonesianCallsigns,
        `Indonezijski propis navodi ovaj prefiks za dozvolu razreda ${level}. Nakon njega obično slijedi znamenka područja.`);
    }
  }
  addRow(indonesia, 'YH', 'contextual', true, indonesianCallsigns,
    'Indonezijski propis navodi YH za posebne dozvole, primjerice za obuku, repetitore ili radijske farove.');
  for (const start of ['7', '8']) {
    for (const letter of 'ABCDEFGHI') {
      addRow(indonesia, start + letter, 'contextual', true, indonesianCallsigns,
        'Indonezijska serija za posebnu dozvolu, primjerice za DX ekspediciju, natjecanje ili poseban poziv.');
    }
  }
  for (const prefix of ['PK', 'PL', 'PM', 'PN', 'PO']) {
    addRow(indonesia, prefix, 'unverified', false, countryFiles,
      'Country Files povezuje ovu seriju s Indonezijom. Nacionalni propis o formatu amaterskih oznaka ne navodi tu seriju.');
  }

  const philippines = places.get('PH');
  for (const prefix of ['4D', '4E', '4F', '4G', '4H', '4I']) {
    addRow(philippines, prefix, 'contextual', true, philippinesEventCallsigns,
      'Filipinski regulator dopušta ovaj prefiks uz posebnu amatersku dozvolu za događaj ili oznaku na zahtjev, prema razredu dozvole.');
  }

  for (const [prefix, licence] of [['DU', 'A'], ['DV', 'B'], ['DW', 'C'], ['DY', 'D']]) {
    addRow(philippines, prefix, 'amateur', true, 'ph-ntc-mc-08-08-2003',
      `Filipinska okružnica NTC-a navodi ovu seriju za razred ${licence}.` +
      (prefix === 'DU' ? ' U tablici predanoj ITU-u uz DU su navedeni razredi A, B i C.' : ''));
  }
  for (const prefix of ['DX', 'DZ']) {
    addRow(philippines, prefix, 'contextual', true, 'ph-ntc-mc-08-08-2003',
      'Filipinski regulator navodi ovu seriju za klubove, repetitore, posebne prigode i ekspedicije.');
  }

  const bhutan = places.get('BT');
  addRow(bhutan, 'A5', 'amateur', true, bhutaneseCallsigns,
    'Butanski regulator iza A5 dodaje jednu znamenku prema kategoriji dozvole ili posebnoj prigodi.');
  for (const [digit, notes] of [
    ['0', 'BICMA ovu oznaku navodi za amaterske klubove.'],
    ['1', 'BICMA ovu oznaku navodi za butanske radioamatere.'],
    ['2', 'BICMA ovu oznaku navodi za strane radioamatere s butanskom dozvolom.'],
    ['4', 'BICMA može unaprijed objaviti ovu oznaku za poseban događaj.'],
    ['8', 'BICMA može unaprijed objaviti ovu oznaku za poseban događaj.'],
  ]) {
    addRow(bhutan, 'A5' + digit, 'contextual', true, bhutaneseCallsigns, notes);
  }

  const sriLanka = places.get('LK');
  addRow(sriLanka, '4S', 'amateur', true, sriLankanCallsigns,
    'TRCSL na stranici o ispitima navodi amaterske oblike 4S5, 4S6 i 4S7.');
  for (const [prefix, licence] of [['4S5', 'Novice'], ['4S6', 'General'], ['4S7', 'Advanced']]) {
    addRow(sriLanka, prefix, 'amateur', true, sriLankanCallsigns,
      `TRCSL povezuje ovaj oblik s ispitom za razred ${licence}. Službena tablica ITU-a navodi iste brojeve uz drukčije nazive razreda.`);
  }
  addRow(sriLanka, '4P3', 'unverified', false, ituBulletin,
    'Tablica ITU-a navodi ovu seriju za eksperimentalne postaje na Šri Lanki.');

  addRow(sriLanka, '4P', 'allocation', false, ituBulletin,
    'ITU navodi 4P3 za eksperimentalne postaje. Amaterske obitelji Šri Lanke navedene su pod oznakom 4S.');
  for (const prefix of ['4Q', '4R']) {
    addRow(sriLanka, prefix, 'allocation', false, ituAllocations,
      'ITU ovaj blok dodjeljuje Šri Lanki za više službi. U amaterskoj tablici za Šri Lanku navedena je obitelj 4S.');
  }

  const india = places.get('IN');
  addRow(india, 'VU', 'amateur', true, ituBulletin,
    'ITU navodi VU2 i VU3 za amaterske postaje na kopnu te VU4 i VU7 za otočne postaje.');
  for (const [prefix, example] of [['AT', 'AT1HQ'], ['AU', 'AU5J']]) {
    addRow(india, prefix, 'contextual', true, 'in-dot-amateur-events-2025',
      `Indijski odjel za telekomunikacije bilježi ${example} kao posebno odobrenu amatersku oznaku.`, {documentedUse: true});
  }
  for (const prefix of ['8T', '8U', '8V', '8W', '8X', '8Y', 'AV', 'AW', 'VT', 'VV', 'VW']) {
    addRow(india, prefix, 'allocation', false, ituAllocations,
      'ITU ovaj blok dodjeljuje Indiji za više radijskih službi. Za amatersku uporabu ove obitelji potrebna je zasebna potvrda.');
  }
  addRow(places.get('in-andaman-nicobar'), 'VU4', 'contextual', true, arrlDxccCurrent,
    'ARRL povezuje VU4 s Andamanskim i Nikobarskim otocima. ITU za dio oblika VU4 navodi i eksperimentalne postaje.');
  addRow(places.get('in-lakshadweep'), 'VU7', 'contextual', true, arrlDxccCurrent,
    'ARRL povezuje ovu amatersku obitelj s otočjem Lakshadweep.');

  for (const [id, prefix, notes] of [
    ['IN', 'VU2', 'Jedna od dviju amaterskih serija koje indijska tablica ITU-a navodi za kopneni dio Indije.'],
    ['IN', 'VU3', 'Jedna od dviju amaterskih serija koje indijska tablica ITU-a navodi za kopneni dio Indije.'],
    ['MV', '8Q7', 'Tablica ITU-a navodi 8Q7 za amaterske postaje na Maldivima.'],
    ['NP', '9N1', 'Tablica ITU-a navodi 9N1 za amaterske postaje u Nepalu.'],
    ['KW', '9K2', 'Jedna od amaterskih serija koje za Kuvajt navodi tablica ITU-a.'],
    ['KW', '9K9', 'Tablica ITU-a navodi 9K9 i jedno završno slovo za amaterske postaje u Kuvajtu.'],
  ]) {
    addRow(places.get(id), prefix, 'amateur', true, ituBulletin, notes);
  }
  const pakistan = places.get('PK');
  addRow(pakistan, 'AP', 'amateur', true, ituBulletin,
    'ITU za pakistanske amaterske i eksperimentalne postaje navodi AP2 do AP9 s najviše tri završna slova.');
  for (const prefix of ['6P', '6Q', '6R', '6S', 'AQ', 'AR', 'AS']) {
    addRow(pakistan, prefix, 'allocation', false, ituAllocations,
      'Međunarodni blok dodijeljen Pakistanu za više službi. U pregledanoj amaterskoj tablici nalaze se oblici AP2 do AP9.');
  }
  for (let digit = 2; digit <= 9; digit += 1) {
    addRow(places.get('PK'), 'AP' + digit, 'amateur', true, ituBulletin,
      'Tablica ITU-a navodi raspon AP2 do AP9 za pakistanske amaterske i eksperimentalne postaje.');
  }

  const emirates = places.get('AE');
  addRow(emirates, 'A6', 'amateur', true, emiratesCallsigns,
    'TDRA dodjeljuje amaterske oznake koje počinju s A6 i znamenkom za kategoriju dozvole ili posebnu namjenu.');
  for (const [digit, notes] of [
    ['0', 'Privremeni oblik za posebne događaje i natjecanja.'],
    ['1', 'Oznaka razreda A za državljane Ujedinjenih Arapskih Emirata.'],
    ['2', 'Oznaka za radioamaterski savez, klubove i posebne postaje kao što su repetitori i radijski farovi.'],
    ['3', 'Oznaka za skupine koje rade s posebnih lokacija poput otoka i planina.'],
    ['5', 'Oznaka za određene rezidente, državljane država Vijeća za suradnju u Zaljevu i posjetitelje. Prema sporazumu, posjetitelj može ispred matične oznake dodati A65/.'],
    ['6', 'Posebna kategorija dodjele koju TDRA navodi za istaknute osobe.'],
    ['7', 'Početnički razred B za državljane Ujedinjenih Arapskih Emirata, za VHF.'],
  ]) {
    addRow(emirates, 'A6' + digit, 'contextual', true, emiratesCallsigns, notes);
  }
  addRow(emirates, 'A64', 'unverified', false, emiratesCallsigns, 'TDRA ovu seriju vodi kao rezerviranu.');
  addRow(emirates, 'A68', 'contextual', false, emiratesCallsigns,
    'TDRA ovu seriju navodi za amaterske satelite. Sam početak oznake ne označava zemaljsku lokaciju rada.');
  addRow(emirates, 'A69', 'contextual', false, emiratesCallsigns,
    'TDRA ovu seriju navodi u posebnoj kategoriji koja uključuje kratkovalne slušatelje.');

  const qatar = places.get('QA');
  addRow(qatar, 'A7', 'amateur', true, qatariCallsigns,
    'Katarski regulator u vodiču navodi A7 te znamenku povezanu s područjem ili kategorijom.');
  for (const [digit, notes] of [
    ['1', 'Vodič CRA-a navodi Dohu, a za posjetitelje navodi i oblik A71/ ispred njihove matične oznake.'],
    ['2', 'Vodič CRA-a povezuje broj 2 s područjem Al Rayyan.'],
    ['3', 'Vodič CRA-a povezuje broj 3 s područjem Al Wakrah.'],
    ['4', 'Vodič CRA-a povezuje broj 4 s područjem Al Khor.'],
    ['5', 'Vodič CRA-a navodi rezerviranu seriju za radioamatere s boravištem u Kataru.'],
    ['6', 'Vodič CRA-a povezuje broj 6 s područjem Al Shamal.'],
    ['7', 'Vodič CRA-a povezuje broj 7 s područjem Al Daayen.'],
    ['8', 'Vodič CRA-a povezuje broj 8 s područjem Umm Salal.'],
  ]) {
    addRow(qatar, 'A7' + digit, 'contextual', true, qatariCallsigns, notes);
  }

  const brazil = places.get('BR');
  const brazilOrdinary = new Set(brazilFederalUnits.flatMap(([, , forms]) => forms.map((form) => form.slice(0, 2))));
  for (const prefix of new Set([...brazilOrdinary, ...brazilSpecialPrefixes, ...brazilSpecialShared, 'PU'])) {
    const ordinary = brazilOrdinary.has(prefix) || prefix === 'PU';
    const special = brazilSpecialPrefixes.includes(prefix) || brazilSpecialShared.includes(prefix);
    const notes = ordinary && special
      ? 'Anatel ovaj početak navodi u redovnim i posebnim oznakama. Znamenka i završna slova određuju užu dodjelu.'
      : ordinary
        ? 'Anatel navodi ovu seriju među redovnim amaterskim oznakama. Oblik pune oznake ovisi o razredu i području dodjele.'
        : 'Anatel ovu seriju navodi za posebne amaterske oznake. Područje ovisi o znamenki i, kod oceanskih oblika, sljedećem slovu.';
    addRow(brazil, prefix, ordinary ? 'amateur' : 'contextual', true, anatelAmateur, notes);
  }
  for (const digit of digitsOneToNine) {
    addRow(brazil, 'PU' + digit, 'amateur', true, anatelAmateur,
      'Ovo je brazilski oblik razreda C. Za saveznu jedinicu uz znamenku provjeri prvo slovo završetka.');
  }
  const suffixLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  // Section 12.2 excludes QAA–QZZ from the three-letter class C suffixes.
  for (const [id, , forms, range] of brazilFederalUnits) {
    const area = places.get('br-' + id);
    for (const prefix of forms) {
      addRow(area, prefix, 'amateur', true, anatelAmateur,
        'Anatelova Tablica II navodi redovnu oznaku razreda A i B prema saveznoj jedinici pri dodjeli.',
        {assignmentArea: true});
    }
    const digit = forms[0].slice(-1);
    const start = suffixLetters.indexOf(range[0]);
    const end = suffixLetters.indexOf(range[1]);
    for (const letter of suffixLetters.slice(start, end + 1).replace('Q', '')) {
      addRow(area, 'PU' + digit + letter, 'amateur', true, anatelAmateur,
        'Anatelova Tablica II za razred C povezuje ovu saveznu jedinicu sa znamenkom i prvim slovom završetka.',
        {assignmentArea: true});
    }
  }
  addRow(places.get('br-sp'), 'PV2', 'amateur', true, anatelAmateur,
    'Za São Paulo Anatelova Tablica II dodatno navodi PV2 u razredu C, sa završetkom od KAA do YZZ.',
    {assignmentArea: true});
  for (const letter of 'KLMNOPRSTUVWXY') {
    addRow(places.get('br-sp'), 'PV2' + letter, 'amateur', true, anatelAmateur,
      'Anatelova Tablica II ovaj prvi znak završetka obuhvaća u dodatnoj seriji PV2 za razred C u São Paulu.',
      {assignmentArea: true});
  }
  for (const [digit, extraFamilies, areas] of brazilSpecialByDigit) {
    for (const prefix of extraFamilies.split(' ')) {
      addRow(brazil, prefix + digit, 'contextual', true, anatelAmateur,
        `Poseban oblik razreda A za područje: ${areas}. Anatel traži dokaz o sudjelovanju na najmanje dva međunarodna natjecanja.`);
    }
    for (const prefix of brazilSpecialShared) {
      addRow(brazil, prefix + digit, 'contextual', true, anatelAmateur,
        `Anatelova Tablica IV navodi posebne dodjele ove serije za sljedeće područje: ${areas}.`);
      addRow(brazil, prefix + digit + 'W', 'contextual', true, anatelAmateur,
        `Tablica IV navodi ovaj poseban oblik razreda C za sljedeće područje dodjele: ${areas}.`);
    }
  }

  for (const [code, info] of brazilRegions) {
    for (const prefix of ['PY', 'PU']) {
      addRow(info, `${prefix}0${code}`, 'contextual', true, anatelAmateur,
        'Anatel navodi ovaj oblik za redovne brazilske amaterske pozivne oznake na tom području.');
      addRow(info, `${prefix}0Z${code}`, 'contextual', true, anatelAmateur,
        'Anatel navodi ovaj oblik za pozivne oznake stranih radioamatera na tom području.');
    }
    for (const prefix of [...brazilSpecialPrefixes, ...brazilSpecialShared]) {
      addRow(info, `${prefix}0${code}`, 'contextual', true, anatelAmateur,
        'Anatel navodi ovaj oblik za posebno dodijeljene brazilske amaterske pozivne oznake na tom području.');
    }
    for (const prefix of brazilSpecialShared) {
      addRow(info, `${prefix}0${code}W`, 'contextual', true, anatelAmateur,
        'Anatel navodi ovaj oblik za posebno dodijeljene brazilske amaterske pozivne oznake razreda C na tom području.');
    }
  }

  const unitedStates = places.get('US');
  for (const prefix of ['AA', 'AB', 'AC', 'AD', 'AE', 'AF', 'AG', 'AI', 'AJ', 'AK']) {
    addRow(unitedStates, prefix, 'amateur', true, fccAmateurFormats,
      'FCC navodi ovaj početak među formatima skupine A. Iza dva početna slova slijede znamenka i završna slova.');
  }
  addRow(unitedStates, 'KG4', 'contextual', true, ituBulletin,
    'KG4 s jednim ili trima slovima iza broja može biti američka pozivna oznaka koju je dodijelio FCC. Oblik s točno dvama slovima iza broja pripada bloku za američku bazu u zaljevu Guantánamo.');
  for (const family of ['K', 'N', 'W']) {
    addRow(unitedStates, family, 'amateur', true, fccAmateurFormats,
      'FCC navodi ovaj jednoslovni početak za američke amaterske oznake. Za područje dodjele važan je cijeli oblik.');
    for (let digit = 0; digit <= 9; digit += 1) {
      addRow(unitedStates, family + digit, 'contextual', true, fccRegionalAssignment,
        'Pri redovnoj dodjeli FCC koristi regiju poštanske adrese. Za pozivne oznake na zahtjev vrijede posebna pravila. Za stvarno mjesto rada potreban je dodatni kontekst.');
    }
  }

  for (const [id, prefixes] of [
    ['MP', ['AH0', 'KH0', 'NH0', 'WH0']],
    ['GU', ['AH2', 'KH2', 'NH2', 'WH2']],
    ['AS', ['AH8', 'KH8', 'NH8', 'WH8']],
    ['VI', ['KP2', 'NP2', 'WP2']],
    ['PR', ['KP3', 'KP4', 'NP3', 'NP4', 'WP3', 'WP4']],
    ['us-alaska', ['AL', 'KL', 'NL', 'WL'].flatMap((family) => [family, ...Array.from(allDigits, (digit) => family + digit)])],
    ['us-hawaii', ['AH6', 'AH7', 'KH6', 'KH7', 'NH6', 'NH7', 'WH6', 'WH7']],
  ]) {
    for (const prefix of prefixes) {
      addRow(places.get(id), prefix, 'contextual', true, fccTerritoryAssignments,
        fccTerritorialNote,
        {assignmentArea: true});
    }
  }

  for (const [id, prefix, variants] of [
    ['um-baker-howland', 'KH1', ['AH1', 'NH1', 'WH1']],
    ['um-johnston', 'KH3', ['AH3', 'NH3', 'WH3']],
    ['um-midway', 'KH4', ['AH4', 'NH4', 'WH4']],
    ['um-palmyra-jarvis', 'KH5', ['AH5', 'NH5', 'WH5']],
    ['um-kingman-reef', 'KH5K', []],
    ['us-kure', 'KH7', []],
    ['um-wake', 'KH9', ['AH9', 'NH9', 'WH9']],
    ['um-navassa', 'KP1', ['NP1', 'WP1']],
    ['pr-desecheo', 'KP5', ['NP5', 'WP5']],
  ]) {
    const area = places.get(id);
    addRow(area, prefix, 'contextual', true, ceptUsIndicators,
      'CEPT navodi ovu oznaku područja rada za gostujućeg operatora. Dodaje se matičnoj pozivnoj oznaci. Pristup i rad ovise o potrebnim odobrenjima.',
      {operatingIndicator: true});
    for (const alternate of variants) {
      addRow(area, alternate, 'contextual', false, countryFiles,
        `Country Files prikazuje ovu vezu. CEPT za gostujućeg operatora u tom području navodi ${prefix} kao dodatak matičnoj oznaci.`);
    }
  }

  for (const prefix of ['AH7K', 'NH7K', 'WH7K']) {
    addRow(places.get('us-kure'), prefix, 'contextual', false, countryFiles,
      'Country Files povezuje ovaj oblik s atolom Kure. CEPT kao gostujuću oznaku navodi KH7, a katalog DXCC koristi KH7K.');
  }
  addRow(places.get('us-kure'), 'KH7K', 'contextual', true, 'arrl-kure',
    'ARRL vodi Kure kao zaseban radijski entitet. KH7K je oznaka iz kataloga DXCC, a u tablici CEPT-a gostujuća oznaka je KH7.');
  addRow(places.get('as-swains'), 'KH8/S', 'contextual', false, arrlDxccCurrent,
    'ARRL u programu DXCC razlikuje otok Swains pod oznakom KH8/S. Oznaka kataloga služi za razlikovanje radijskih entiteta.');

  const northKorea = places.get('KP');
  addRow(northKorea, 'HM', 'allocation', false, ituAllocations,
    `${allocationOnly.HM} pripada međunarodnoj dodjeli. Amaterska uporaba te serije nije potvrđena.`,
    {kind: 'allocation'});

  const uk = placeInfo('GB');
  for (const prefix of ['G', 'M', 'GB']) {
    addRow(uk, prefix, 'contextual', true, ofcom, prefix === 'GB'
      ? 'Serija za posebne događaje i pojedine vrste postaja u području Ofcomovih dozvola. Točno područje rada treba utvrditi iz dodatnog konteksta.'
      : 'Ovo je osnovna serija Ofcomovih dozvola. Postaja može koristiti dodatno regionalno slovo.');
  }
  for (const [licence, prefixes] of ukPersonalFamilies) {
    for (const prefix of prefixes) {
      const allocation = prefix === 'G2'
        ? 'Ofcom navodi G2 za dozvolu Full. Oznaku s početkom G2 može ponovno dobiti njezin prijašnji nositelj.'
        : `Ofcom navodi ${prefix} za osobne dozvole ${licence}.`;
      addRow(uk, prefix, 'contextual', true, ofcom,
        `${allocation} Prefiks bez regionalnog slova ne određuje područje rada.`);
    }
  }
  for (const prefix of ['G9', 'M2', 'M4']) {
    addRow(uk, prefix, 'contextual', true, ofcom,
      'Ofcom dopušta ovaj početak natjecateljske oznake. Na kraju je jedno slovo, a dodatno regionalno slovo nije obvezno.');
  }
  for (const [prefix, use] of [
    ['GB3', 'repetitori i radijski farovi'],
    ['GB7', 'digitalne i paketne postaje'],
    ['MB7I', 'glasovni internetski pristupnici'],
    ['MB7U', 'APRS pristupnici'],
  ]) {
    addRow(uk, prefix, 'contextual', true, ituBulletin,
      `ITU u britanskoj tablici navodi ovu posebnu uporabu: ${use}. Sam prefiks ne određuje područje rada.`);
  }

  for (const [id, [ordinary, club]] of Object.entries(ukRegionLocators)) {
    const info = places.get(id);
    for (const [lead, locator] of [['2', ordinary], ['G', ordinary], ['M', ordinary], ['G', club], ['M', club]]) {
      const note = lead === '2'
        ? 'U starijim oznakama razreda Intermediate regionalno slovo obvezno je iza znamenke 2, a zatim slijedi 0 ili 1. Već izdane oznake ostaju valjane.'
        : locator === club
          ? 'Dodatno regionalno slovo namijenjeno je amaterskim klubovima.'
          : 'Dodatno regionalno slovo u Ofcomovoj pozivnoj oznaci označava područje rada.';
      addRow(info, lead + locator, 'contextual', true, ofcom, note);
    }
  }
  for (const prefix of ['2A', 'GA', 'MA']) {
    addRow(places.get('gb-sct'), prefix, 'historical', false, ofcomHomecoming,
      'Privremena regionalna oznaka za program Homecoming Scotland 2014. Za uporabu je bilo potrebno posebno odobrenje.');
  }

  const ireland = places.get('IE');
  addRow(ireland, 'EI', 'amateur', true, comreg,
    'ComReg koristi EI za osobne oznake na glavnom otoku Irske. Za klupske, automatske i posebne postaje postoje dodatna pravila.');
  addRow(ireland, 'EJ', 'contextual', true, comreg,
    'ComReg koristi EJ za osobne oznake na manjim irskim otocima. Privremene posebne oznake mogu početi s EI ili EJ.');

  const germany = places.get('DE');
  for (const prefix of germanPrefixes) {
    addRow(germany, prefix, prefix === 'DP' ? 'contextual' : 'amateur', true, bundesnetzagentur, germanPrefixNotes[prefix]);
  }

  for (const [id, prefix] of frenchStandardFamilies) {
    const shared = prefix === 'FO'
      ? 'Prema francuskom propisu FO se upotrebljava u Francuskoj Polineziji i na otoku Clippertonu.'
      : prefix === 'FR'
        ? 'U francuskoj tablici ista serija pokriva Réunion i navedene otoke Îles Éparses. Za točnu lokaciju treba dodatni kontekst.'
        : prefix === 'F'
          ? 'F bez geografskog slova redovna je serija za kontinentalnu Francusku.'
          : undefined;
    addRow(places.get(id), prefix, ['TK', 'FO', 'FR'].includes(prefix) ? 'contextual' : 'amateur', true, frenchCallsigns, shared);
  }
  addRow(places.get('cp-clipperton'), 'FO', 'contextual', true, frenchCallsigns,
    'Prema francuskom propisu FO se upotrebljava u Francuskoj Polineziji i na otoku Clippertonu.');
  addRow(placeInfo('TF'), 'FT', 'contextual', true, frenchCallsigns,
    'Zajednička oznaka za francuske postaje na otočju Crozet, Zemlji Adélie, Kerguelenu te na otocima Amsterdam i Saint-Paul.');

  addRow(places.get('aq-terre-adelie'), 'FT', 'contextual', true, frenchCallsigns,
    'Francuski propis navodi zajednički FT za Zemlju Adélie na Antarktici i četiri područja na jugu Indijskog oceana.');
  const documentedFrenchForms = new Map([
    ['FT5W', [null, 'fr-taaf-jo-49-2011', 'U glasniku TAAF-a zabilježena je dodjela za Crozet od siječnja do prosinca 2011.']],
    ['FT5X', [null, 'fr-taaf-jo-49-2011', 'U glasniku TAAF-a zabilježena je dodjela za Kerguelen od siječnja do prosinca 2011.']],
    ['FT5Y', ['aq-terre-adelie', 'fr-taaf-jo-49-2011', 'U glasniku TAAF-a zabilježena je dodjela za Zemlju Adélie od siječnja do prosinca 2011.']],
    ['FT5G', ['tf-grande-glorieuse', 'fr-taaf-jo-43-2009', 'Odluka TAAF-a bilježi dodjelu za otok Grande Glorieuse od rujna do listopada 2009.']],
    ['FT8W', [null, 'fr-ref-crozet-2022', 'Francuski nacionalni savez opisuje rad s otočja Crozet od prosinca 2022. do ožujka 2023.']],
    ['FT4G', ['tf-grande-glorieuse', 'fr-gdxf-glorieuse-2024', 'U izvještaju operatora zabilježena je uporaba ovog oblika na otoku Grande Glorieuse 2024.']],
    ['FT4T', [null, 'fr-eudxf-tromelin-2014', 'Voditelj ekspedicije opisuje rad s otoka Tromelin 2014.']],
    ['FT4J', ['tf-juan-de-nova', 'fr-gdxf-juan-2016', 'U izvještaju ekipe zabilježena je uporaba ovog oblika na otoku Juan de Nova 2016.']],
    ['FT5Z', ['tf-amsterdam', 'fr-rac-amsterdam-2014', 'Izvještaj ekipe bilježi rad s otoka Amsterdam 2014.']],
  ]);
  for (const [id, row] of rows) {
    if (!['TF', 'AQ'].includes(row.iso) || row.sourceId !== countryFiles || !/^FT[0-9][A-Z]$/.test(row.prefix)) continue;

    const evidence = documentedFrenchForms.get(row.prefix);
    if (!evidence) {
      rows.set(id, {...row, status: 'unverified', trainable: false,
        notes: 'Katalog Country Files navodi oznaku za to područje. Amaterska uporaba nije potvrđena dozvolom ni zapisom o radu.'});
      continue;
    }
    const [areaId, sourceId, notes] = evidence;
    const area = areaId ? places.get(areaId) : undefined;
    rows.set(id, {
      ...row,
      ...(area ? {territoryId: area.id, place: area.place, aliases: area.aliases} : {}),
      status: 'contextual', trainable: true, documentedUse: true, sourceId, notes,
    });
  }

  addRow(places.get('FR'), 'TM', 'contextual', true, frenchCallsigns,
    'Privremena oznaka za posebne događaje u kontinentalnoj Francuskoj.');
  for (const [prefix, ids] of Object.entries(frenchEventAreas)) {
    rows.delete(`fr-${prefix.toLowerCase()}`);
    for (const id of ids) {
      addRow(places.get(id) ?? placeInfo(id), prefix, 'contextual', true, frenchCallsigns,
        'Francuski propis navodi ovu privremenu seriju za posebne događaje u više prekomorskih područja. Za točnu lokaciju treba dodatni kontekst.');
    }
  }
  addRow(places.get('FR'), 'FX', 'contextual', false, frenchCallsigns,
    'Francuska oznaka povezana s postajama u Zemljinoj orbiti. Sam prefiks ne označava zemaljsko područje.');
  for (const [id, prefixes] of [['FR', ['HW', 'HX', 'HY', 'TH', 'TP', 'TQ', 'TV']], ['WF', ['TW']]]) {
    for (const prefix of prefixes) {
      addRow(places.get(id), prefix, 'unverified', false, countryFiles,
        'Country Files povezuje ovu seriju s navedenim područjem. Sadašnji francuski popis amaterskih oblika ne navodi tu seriju.');
    }
  }

  addRow(places.get('HR'), '9A', 'amateur', true, croatianCallsigns,
    'Iza 9A slijedi jedna znamenka od 0 do 9, zatim najviše tri slova. HAKOM dodjeljuje oznaku na prijedlog HRS-a. Gostujući operator prema pravilima CEPT-a ispred svoje oznake dodaje 9A/ u telegrafiji, odnosno 9A stroke u govoru.');
  addRow(places.get('SI'), 'S5', 'amateur', true, slovenianCallsigns,
    'U redovnom slovenskom formatu iza S5 slijedi znamenka od 0 do 9 te jedno do tri slova.');
  addRow(places.get('BA'), 'E7', 'amateur', true, bosnianCallsigns,
    'RAK dodjeljuje oznake s prefiksom E7. Iza prefiksa u redovnom obliku dolaze znamenka i slova. Posebne oznake za događaje mogu imati samo jedno ili dva slova iza E7.');

  for (const [id, name, english, prefixes] of canadianRegions) {
    const info = canadianRegionInfo(placeInfo, id, name, english);
    for (const prefix of prefixes) {
      rows.delete(`ca-${prefix.toLowerCase()}`);
      addRow(info, prefix, 'amateur', true, canadaStandard,
        'ISED određuje ovaj prefiks prema kanadskoj pokrajini ili teritoriju.');
      for (const family of canadianEventFamilies[prefix.slice(0, 2)]) {
        const eventPrefix = family + prefix.at(-1);
        rows.delete(`ca-${eventPrefix.toLowerCase()}`);
        addRow(info, eventPrefix, 'contextual', true, canadaEvents,
          `ISED navodi ovaj prefiks za posebno odobrenu uporabu u području redovnog prefiksa ${prefix}.`);
      }
    }
  }

  const canada = places.get('CA');
  for (const prefix of ['VA', 'VE']) {
    addRow(canada, prefix, 'amateur', true, canadaStandard,
      'ISED-ova tablica navodi ovu obitelj sa znamenkama koje razlikuju pokrajine i teritorije.');
  }
  for (const family of ['VA', 'VE']) {
    for (const prefix of canadianEventFamilies[family]) {
      addRow(canada, prefix, 'contextual', true, canadaEvents,
        'ISED-ova Tablica I navodi ovu obitelj za posebno odobrene događaje. Znamenka se preuzima iz redovnog prefiksa ' + family + '.');
    }
  }
  addRow(places.get('ca-sable'), 'CY0', 'contextual', true, canadaEvents,
    'ISED-ova Tablica I povezuje CY0 s otokom Sable.');
  addRow(places.get('ca-st-paul'), 'CY9', 'contextual', true, canadaEvents,
    'ISED-ova Tablica I povezuje CY9 s otokom Saint Paul.');
  addRow(canada, 'VE0', 'contextual', true, canadaStandard,
    'Oznaka za kanadske amaterske postaje na plovilima koja plove na međunarodnim putovanjima.');
  addRow(canada, 'VY9', 'unverified', false, canadaStandard,
    'CTY katalog navodi ovu oznaku. Nije navedena među redovnim geografskim prefiksima u ISED-ovu Dodatku V.');

  const aruba = places.get('AW');
  for (const prefix of ['P40', 'P41', 'P43', 'P49']) {
    addRow(aruba, prefix, 'contextual', true, ituBulletin, geographicNotes['AW-P4']);
  }

  const cooks = placeInfo('CK');
  rows.delete('ck-south-e5');
  addRow(cooks, 'E5', 'contextual', true, 'nz-rsm',
    'Serija se koristi na sjevernim i južnim Cookovim Otocima. Razlikovanje skupina u DXCC-u može ovisiti o cijeloj pozivnoj oznaci.');

  addRow(cooks, 'E51', 'contextual', true, 'arrl-visiting',
    'Ovaj se oblik može dodijeliti na oba otočja. Područje rada utvrđuje se prema pozivnoj oznaci i najavi aktivacije.');

  for (const [id, prefix] of [
    ['BV', '3Y'], ['aq-peter-i', '3Y'], ['AQ', '3Y'],
    ['sj-svalbard', 'JW'], ['sj-bear', 'JW'], ['sj-jan-mayen', 'JX'],
  ]) {
    const area = places.get(id) || placeInfo(id);
    addRow(area, prefix + '/', 'contextual', false, 'nkom',
      `Nositelj norveške oznake koja ne počinje s LA stavlja ${prefix}/ ispred svoje oznake kad radi na ovom području.`,
      {operatingIndicator: true});
  }
  const norwayPolar = 'Norveška serija 3Y koristi se na Bouvetu, Otoku Petra I. i u norveškim područjima Antarktike.';
  const norwayArctic = 'Norveška serija JW koristi se na Svalbardu i Medvjeđem otoku.';
  const japanIslands = 'Japanska serija JD1 koristi se na Ogasawari, Minami-Torishimi i Okinotorishimi. Za točnu lokaciju treba dodatni kontekst.';

  places.set('jp-okinotorishima', placeInfo('jp-okinotorishima', 'Okinotorishima'));
  for (const [id, prefix, notes, sourceId] of [
    ['BV', '3Y', norwayPolar, 'nkom'],
    ['aq-peter-i', '3Y', norwayPolar, 'nkom'],
    ['AQ', '3Y', norwayPolar, 'nkom'],
    ['sj-svalbard', 'JW', norwayArctic, 'nkom'],
    ['sj-bear', 'JW', norwayArctic, 'nkom'],
    ['jp-ogasawara', 'JD1', japanIslands, 'jarl'],
    ['jp-minami-torishima', 'JD1', japanIslands, 'jarl'],
    ['jp-okinotorishima', 'JD1', japanIslands, 'jarl'],
    ['spratly', '1S', geographicNotes['1S'], 'rsgb'],
    ['cy-north', '1B', 'Oznaka zabilježena u uporabi na sjevernom Cipru. ITU je ne dodjeljuje, a DXCC priznanje može ovisiti o pravilu programa.', 'rsgb'],
    ['AQ', 'CE9', 'Obitelj iz međunarodne serije dodijeljene Čileu. Postaje na Antarktici mogu koristiti serije drugih administracija.', countryFiles],
    ['AQ', 'KC4', 'Oznaka povezana s američkim antarktičkim postajama. KC4 se upotrebljava i u drugim područjima pa je važna cijela oznaka i kontekst.', countryFiles],
  ]) {
    const info = places.get(id) || (id === 'cy-north' ? placeInfo(id, 'Sjeverni Cipar') : placeInfo(id));
    addRow(info, prefix, 'contextual', !['cy-north', 'spratly'].includes(id), sourceId, notes);
  }

  // Regional examples from activity records indicate documented use rather than a standing assignment rule.
  const greekSpecialExamples = [
    ['gr-crete-j49', 'gr-iota-crete', 'IOTA bilježi amaterski rad iz ove serije na Kreti.'],
    ['gr-crete-sw9', 'gr-iota-crete', 'IOTA bilježi rad iz ove serije na Kreti. Starije grčke osobne oznake SW pri obnovi su prevedene u SV.'],
    ['gr-crete-sx9', 'gr-iota-crete', 'IOTA bilježi amaterski rad s posebnom oznakom iz ove serije na Kreti.'],
    ['gr-crete-sz9', 'gr-iota-crete', 'IOTA bilježi amaterski rad iz ove klupske serije na Kreti.'],
    ['gr-dodecanese-j45', 'gr-iota-dodecanese', 'IOTA bilježi rad iz ove serije na Dodekanezu, uključujući Kos i Rodos.'],
    ['gr-dodecanese-sw5', 'gr-arrl-rhodes-2013', 'ARRL bilježi rad stranog operatora na Rodosu 2013. Starije grčke osobne oznake SW pri obnovi su prevedene u SV.'],
    ['gr-dodecanese-sx5', 'gr-sral-rhodes-2024', 'Finski radioamaterski savez bilježi posebnu oznaku ekipe na Rodosu 2024.'],
    ['gr-dodecanese-sz5', 'gr-dodecanese-club', 'Udruga Dodekaneza dokumentira klupsku oznaku iz ove serije.'],
  ];
  for (const [id, sourceId, notes] of greekSpecialExamples) {
    rows.set(id, {...rows.get(id), sourceId, notes, documentedUse: true});
  }
  for (const [prefix, notes] of [
    ['J4', 'Grčki Prilog 1 navodi ovu seriju za posebne oznake. J41–J49 s tri završna slova navodi i za digitalne repetitore.'],
    ['SX', 'Grčki Prilog 1 navodi ovu seriju za posebne oznake klubova, ekipa i grčkih operatora kategorije 1.'],
    ['SW', 'Grčki Prilog 1 navodi posebne oznake za strane radioamatere te oblike za klupske govorne repetitore i radiofarove. Starije grčke osobne oznake SW pri obnovi su prevedene u SV.'],
    ['SZ', 'Grčki Prilog 1 navodi SZ1–SZ9 za klubove i visokoškolske radiolaboratorije te SZ za posebne klupske oznake.'],
  ]) {
    addRow(places.get('GR'), prefix, 'contextual', true, 'gr-amateur-special', notes);
  }

  addRow(places.get('IT'), 'I', 'amateur', true, 'it-mimit-nominativi',
    'Talijanski Prilog 26 navodi I, po potrebi još jedno slovo, zatim znamenku i slovni završetak.');
  for (const letter of 'UVWXYZ') {
    addRow(places.get('it-sardinia'), 'IW0' + letter, 'contextual', true, 'it-ari-regional',
      'ARI navodi stariji raspon IW0UA–IW0ZZZ za Sardiniju. Drugi rasponi serije IW0 pripadaju drugim područjima.',
      {documentedUse: true});
  }
  const sicily = places.get('it-sicily');
  addRow(sicily, 'IW9', 'contextual', true, 'it-ari-regional',
    'ARI navodi stariji raspon IW9AA–IW9ZZZ za Siciliju.', {documentedUse: true});
  for (const prefix of ['IB9', 'II9', 'IO9', 'IP9']) {
    addRow(sicily, prefix, 'contextual', true, 'it-mimit-contest',
      'Okružnica MIMIT-a navodi ovaj privremeni oblik za odobrena međunarodna natjecanja. Znamenka prati područje prebivališta podnositelja.',
      {assignmentArea: true});
  }
  addRow(sicily, 'IQ9', 'contextual', true, 'it-ari-waip',
    'Talijanski savez ARI u tablici W.A.I.P. bilježi ovu upotrebu za postaje udruga na Siciliji.', {documentedUse: true});
  addRow(sicily, 'IR9', 'contextual', true, 'it-mimit-repeaters',
    'Tablica MIMIT-a navodi ovu seriju za automatske repetitore na Siciliji u postupku njihove dodjele.', {assignmentArea: true});
  for (const [prefix, sourceId, notes] of [
    ['IJ9', 'it-ari-cept', 'Stariji vodič ARI-ja povezuje ovu oznaku s jonskim otocima uz Siciliju. Veza s cijelom Sicilijom traži dodatnu potvrdu.'],
    ['IU9', 'it-ari-udine-series', 'Country Files navodi ovaj oblik. ARI-jeva tablica redovnih serija navodi IU0–IU8.'],
    ['IY9', 'it-mimit-amateur', 'MIMIT navodi IY za postaje koje obilježavaju Marconija. Točna geografska veza ovog oblika traži dodatnu potvrdu.'],
  ]) {
    addRow(sicily, prefix, 'unverified', false, sourceId, notes);
  }

  for (const [area, prefix, sourceId, note] of [
    ['BJ', 'TY', 'africa-idt-operations', 'Italian DXpedition Team bilježi rad postaje TY1AA iz Benina 2014.'],
    ['CG', 'TN2', 'africa-pa3a-operations', 'Operatori dokumentiraju rad postaje TN2MS iz Republike Kongo 2013.'],
    ['CG', 'TN5', 'iaru-member-societies', 'IARU u zapisu iz 2016. navodi TN5MM kod radioamaterske udruge Republike Kongo.'],
    ['CI', 'TU5', 'ci-cdxp-tu5pct', 'Ekipa dokumentira rad s lokalnom klupskom oznakom TU5PCT u Obali Bjelokosti 2020.'],
    ['CI', 'TU7', 'ci-ref-tu7c', 'Radio-REF opisuje radioveze postaje TU7C iz sela Motobé u Obali Bjelokosti.'],
    ['CM', 'TJ', 'africa-idt-operations', 'Italian DXpedition Team bilježi rad postaje TJ2TT iz Kameruna 2018.'],
    ['CV', 'D4', 'cv-d4c-monteverde', 'Natjecateljska ekipa Monteverde dokumentira postaju D4C na otoku São Vicente.'],
    ['DJ', 'J2', 'africa-idt-operations', 'Italian DXpedition Team bilježi rad postaja J20MM i J20RR iz Džibutija 2007.'],
    ['GQ', '3C', 'gq-iota-bioko', 'IOTA potvrđuje rad iz ove obitelji na otoku Bioko u Ekvatorijalnoj Gvineji.'],
    ['gq-annobon', '3C0', 'gq-iota-annobon', 'IOTA više pozivnih oznaka iz ove obitelji izričito pridružuje aktivnosti na otoku Annobón.'],
    ['LR', '5L', 'africa-pa3a-operations', 'Operatori dokumentiraju rad postaje 5L2MS u Liberiji 2007.'],
    ['LR', '5M', 'africa-idt-operations', 'Italian DXpedition Team bilježi rad postaje 5M2TT iz Liberije 2011.'],
    ['MA', '5C', 'ma-arrl-5c5w', 'ARRL bilježi natjecateljsku postaju 5C5W iz Maroka 2010.'],
    ['MA', '5D', 'ma-cqwpx-5d5a', 'Organizator CQ WPX-a bilježi natjecateljsku postaju 5D5A iz Maroka 2011.'],
    ['RW', '9X', 'africa-idt-operations', 'Italian DXpedition Team bilježi rad postaja 9X0T i 9X0Y iz Ruande 2018.'],
    ['SO', '6O', 'africa-idt-operations', 'Italian DXpedition Team bilježi rad postaje 6O0CW iz Somalije 2012.'],
    ['SZ', '3DA', 'iaru-member-societies', 'IARU u zapisu iz 2020. navodi oznake 3DA0VV i 3DA0TM kod radioamaterske udruge Esvatinija.'],
    ['TD', 'TT', 'africa-idt-operations', 'Italian DXpedition Team bilježi rad postaja iz obitelji TT8 u Čadu 2024.'],
    ['TZ', '5I', 'africa-idt-operations', 'Italian DXpedition Team bilježi rad postaja 5I5TT i 5I4ZZ iz Tanzanije 2020.'],
  ]) {
    addRow(places.get(area), prefix, 'contextual', true, sourceId, note, {documentedUse: true});
  }
  for (const prefix of ['4J', '4K']) {
    addRow(places.get('AZ'), prefix, 'contextual', true, iaruQslBureaus,
      'IARU-ov popis QSL biroa navodi ovu obitelj za radioamaterske postaje u Azerbajdžanu.');
  }

  const congo = places.get('CG');
  for (const [prefix, sourceId, note] of [
    ['TN0', 'cg-dk7pe-tn0cw', 'Operator bilježi rad postaje TN0CW iz Republike Kongo u srpnju 1994.'],
    ['TN3', 'cg-gdxf-operations', 'GDXF bilježi rad postaja TN3B i TN3W iz Republike Kongo u svibnju 2002.'],
    ['TN4', 'cg-ncdxf-tn4u', 'Arhiv NCDXF-a bilježi ekspediciju TN4U u Republiku Kongo 1995.'],
    ['TN6', 'cg-gdxf-operations', 'GDXF bilježi rad postaje TN6X iz Republike Kongo u prosincu 2007.'],
    ['TN7', 'cg-je2egz-tn7ot', 'Dnevnik postaje JE2EGZ bilježi vezu s TN7OT iz Republike Kongo 29. svibnja 1999.'],
    ['TN9', 'cg-gdxf-operations', 'GDXF bilježi rad postaje TN9Z iz Republike Kongo u prosincu 2007.'],
  ]) {
    addRow(congo, prefix, 'contextual', true, sourceId, note, {documentedUse: true});
  }
  addRow(congo, 'TN1', 'unverified', false, countryFiles,
    'Country Files povezuje ovaj oblik s Republikom Kongo. Zasebna amaterska dodjela ili dokumentirana veza za TN1 čeka potvrdu.');

  const ivoryCoast = places.get('CI');
  for (const prefix of ['TU0', 'TU6', 'TU9']) {
    addRow(ivoryCoast, prefix, 'unverified', false, 'ci-proposed-areas',
      'Objava iz 2000. spominje plan područnih oznaka. Za ovaj oblik nedostaje potvrda provedbe ili održane veze.');
  }
  addRow(ivoryCoast, 'TU1', 'historical', false, 'ci-rsgb-tu1',
    'RSGB je 1984. opisao ovaj oblik kao oznaku za početnički razred u Obali Bjelokosti.');
  addRow(ivoryCoast, 'TU3', 'allocation', false, ituBulletin,
    'U biltenu ITU-a raspon TU3AA–TU3ZZ naveden je za eksperimentalne postaje.');
  addRow(ivoryCoast, 'TU4', 'contextual', true, 'ci-ssa-tu4co',
    'Švedski radioamaterski savez bilježi rad postaje TU4CO iz Obale Bjelokosti 1988.', {documentedUse: true});
  addRow(ivoryCoast, 'TU8', 'contextual', false, 'ci-f5lpy-tu8',
    'U dokumentiranom radu 2004. operator je koristio oblik F5LPY/TU8, s dodatkom /TU8 iza matične oznake.',
    {prefix: '/TU8', operatingIndicator: true});

  const iraq = places.get('IQ');
  addRow(iraq, 'HN0', 'contextual', true, 'iq-arrl-hn0z',
    'ARRL je potvrdio rad postaje HN0Z iz Iraka 27. i 28. ožujka te 29. i 30. svibnja 2004.', {documentedUse: true});
  addRow(iraq, 'HN3', 'unverified', false, 'iq-rcu-hn3',
    'Sažetak veza postaje CW3R iz 2012. bilježi HN3 za Irak. Puna pozivna oznaka čeka potvrdu.');
  for (const digit of '12456789') {
    addRow(iraq, 'HN' + digit, 'unverified', false, countryFiles,
      'ITU dodjeljuje Iraku međunarodni blok HNA–HNZ za sve službe. Za ovaj konkretni oblik amaterska uporaba čeka potvrdu.');
  }

  const algeria = places.get('DZ');
  for (const prefix of ['7R', '7T', '7U', '7V', '7W', '7Y']) {
    addRow(algeria, prefix, 'amateur', true, algerianAmateurUnion,
      'Alžirski radioamaterski savez ovu seriju navodi među prefiksima alžirskih amaterskih postaja.');
  }
  for (const [area, prefixes, bureauNote] of [
    ['BW', ['A2'], ' IARU navodi da je razmjena QSL kartica privremeno obustavljena.'],
    ['NG', ['5O'], ''],
    ['SN', ['6V'], ''],
    ['UG', ['5X'], ''],
    ['ZM', ['9I', '9J'], ''],
  ]) {
    for (const prefix of prefixes) {
      addRow(places.get(area), prefix, 'contextual', true, iaruQslBureaus,
        'IARU ovu seriju povezuje s nacionalnim uredom za QSL kartice.' + bureauNote + ' Taj izvor ne navodi pravila dodjele.');
    }
  }
  addRow(places.get('BW'), '8O', 'contextual', true, 'bw-club-log-8o',
    'Club Log bilježi posebnu uporabu u Bocvani, uključujući obljetničku oznaku 8O5 iz 1976.',
    {documentedUse: true});
  const southAfrica = places.get('ZA');
  for (const [prefix, license] of [['ZR', 'A'], ['ZS', 'A'], ['ZU', 'B']]) {
    addRow(southAfrica, prefix, 'amateur', true, southAfricanRadioLeague,
      'Južnoafrički radioamaterski savez navodi ovu seriju za dozvole razreda ' + license + '.');
  }

  const antarctica = places.get('AQ');
  const southShetland = places.get('aq-south-shetland');
  const argentinePolarNotes = 'ENACOM slovo Z na početku završetka povezuje s argentinskim postajama na Antarktici i južnoatlantskim otocima.';
  const argentinePolarOperations = new Map([[1, 'LU1ZV u bazi Esperanza'], [4, 'LU4ZS u bazi Marambio']]);
  for (const digit of digitsOneToNine) {
    addRow(antarctica, 'AY' + digit + 'Z', 'unverified', false, 'ar-enacom-polar-suffix',
      argentinePolarNotes + ' U pregledanim izvorima nije potvrđena uporaba ovog oblika na antarktičkoj postaji.');
    const station = argentinePolarOperations.get(Number(digit));
    if (station) {
      addRow(antarctica, 'LU' + digit + 'Z', 'contextual', true, 'ar-gendarmeria-polar-stations-2024',
        'Argentinska žandarmerija bilježi rad postaje ' + station + ' u natjecanju 2024. ' + argentinePolarNotes,
        {documentedUse: true});
    } else {
      addRow(antarctica, 'LU' + digit + 'Z', 'contextual', false, 'ar-rca-polar-certificate',
        'Radio Club Argentino navodi obitelj LU, znamenka i Z za antarktičke baze. Za točno mjesto rada provjeri cijelu oznaku.');
    }
  }
  addRow(antarctica, 'KC4', 'contextual', true, 'us-fcc-polar-call-blocks',
    'FCC navodi antarktičke skupine KC4USA–KC4USZ za američku mornaricu i KC4AAA–KC4AAF za Nacionalnu zakladu za znanost (NSF). Za područje rada provjeri cijelu oznaku.',
    {documentedUse: true});
  addRow(antarctica, 'CE9', 'contextual', true, ituBulletin,
    'ITU navodi CE9 s dva ili tri završna slova za čileanske antarktičke postaje. Čileanska zona 9 obuhvaća i Cabo de Hornos. Za područje rada provjeri cijelu oznaku.',
    {documentedUse: true});
  addRow(southShetland, 'CE9', 'contextual', true, 'cl-ce9-king-george-2006',
    'Operator je zabilježio rad pod oznakom CE9/HB9BXE na otoku King George 2006. CE9 se koristi i na drugim lokacijama.',
    {documentedUse: true});
  addRow(southShetland, 'XR9', 'contextual', false, 'iota-south-shetland-an-010',
    'IOTA bilježi posebne oznake XR9H2O na otoku King George i XR9JA na otoku Greenwich. XR9 sam po sebi ne određuje otočje.',
    {documentedUse: true});
  addRow(antarctica, 'ZS7', 'contextual', true, 'za-icasa-sanae',
    'Južnoafrički regulator ICASA navodi ZS7 za bazu SANAE. Ta se serija koristila i u drugim antarktičkim kampovima.',
    {documentedUse: true});

  for (const [area, prefix, note] of [
    ['GA', 'TR', 'ITU za Gabon navodi TR8 s dva završna slova.'],
    ['GM', 'C5', 'ITU za Gambiju navodi C53 s dva završna slova.'],
    ['MR', '5T', 'ITU za amaterske postaje u Mauretaniji navodi 5T5 s dva završna slova.'],
    ['NA', 'V5', 'ITU za Namibiju navodi V50 za ograničenu i V51 za punu dozvolu. V5 se može koristiti i uz matičnu oznaku gostujućeg operatora.'],
    ['ST', 'S9', 'ITU za amaterske postaje u Svetom Tomi i Principu navodi S92 s dva završna slova.'],
    ['ZW', 'Z2', 'ITU navodi uže oblike Z21AA do Z29ZZ za amaterske postaje u Zimbabveu.'],
    ['MA', 'CN', 'ITU navodi CN2 i CN8 za amaterske postaje u Maroku. Objavljeni raspon CN4 odnosi se na eksperimentalne postaje.'],
  ]) {
    addRow(places.get(area), prefix, 'amateur', true, ituBulletin, note);
  }
  for (const [area, prefix, block] of [
    ['EG', '6A', '6AA–6AZ'],
    ['EG', '6B', '6BA–6BZ'],
    ['EG', 'SS', 'SSA–SSM'],
    ['MA', '5E', '5EA–5EZ'],
    ['MA', '5F', '5FA–5FZ'],
    ['MA', '5G', '5GA–5GZ'],
  ]) {
    const note = `ITU dodjeljuje blok ${block} ovoj državi za više radijskih službi. U pregledanim izvorima amaterska uporaba ove obitelji nije potvrđena.`;
    addRow(places.get(area), prefix, 'allocation', false, ituAllocations,
      prefix === 'SS' ? note + ' Sudan ima zasebnu dodjelu SSN–SSZ.' : note);
  }
  addRow(places.get('AW'), 'P4', 'amateur', true, ituBulletin, geographicNotes['AW-P4']);
  addRow(places.get('MZ'), 'C8', 'contextual', true, 'rsgb',
    'RSGB bilježi amatersku uporabu C8 u Mozambiku. Nacionalni dekret za redovne oblike navodi C9 s područnom znamenkom.');
  const sudan = places.get('SD');
  addRow(sudan, 'ST', 'amateur', true, iaruMemberSocieties,
    'IARU bilježi sudansku radioamatersku udrugu s oznakom iz serije ST2.');
  for (const prefix of ['6T', '6U']) {
    addRow(sudan, prefix, 'contextual', true, 'rsgb',
      'RSGB ovaj početak oznake navodi uz Sudan. Pojedinačne amaterske dodjele iz ove obitelji još traže potvrdu.');
  }
  addRow(places.get('SS'), 'Z8', 'contextual', true, southSudanOperation,
    'ARRL bilježi amatersku aktivaciju u Jubi 2013. s oznakom iz obitelji Z81.', {documentedUse: true});
  addRow(places.get('TN'), 'TS', 'contextual', true, iaruQslBureaus,
    'IARU-ov popis QSL biroa serije 3V i TS povezuje s Tunisom. ITU za redovne amaterske postaje navodi 3V8, a za eksperimentalne TS8.');

  const southKorea = places.get('KR');
  for (const prefix of ['6K', '6L', '6M', '6N', 'D7', 'D8', 'D9', 'DS', 'DT']) {
    addRow(southKorea, prefix, 'amateur', true, 'kr-crms-amateur-call-order',
      'Korejski CRMS navodi ovu seriju u redoslijedu dodjele amaterskih oznaka. ITU bilježi i privremene oblike za posebne prigode.');
  }
  addRow(southKorea, 'KL9K', 'historical', false, 'ca-rac-korea-historical-calls',
    'Radioamaterski savez Kanade bilježi ovu stariju američku oznaku za vojno osoblje u Koreji. Propis USFK-a iz 2010. za te postaje navodi HL9.');

  const spratly = places.get('spratly');
  addRow(spratly, 'BV9S', 'contextual', true, 'tw-ctarl-taiping',
    'CTARL povezuje BV9S s otokom Taiping (Itu Aba) u skupini Spratly. Za potvrdu rada postaje potreban je zapis o aktivaciji.');
  for (const prefix of ['BM9S', 'BN9S', 'BO9S', 'BP9S', 'BQ9S', 'BU9S', 'BW9S', 'BX9S']) {
    addRow(spratly, prefix, 'unverified', false, 'tw-ncc-amateur-article-27',
      'Country Files povezuje ovaj oblik s otočjem Spratly. Tajvanski propis znamenku 9 općenito veže uz područja izvan glavnog otoka, pa sama znamenka ne potvrđuje vezu s tim otočjem.');
  }

  for (const prefix of ['9B', '9C', '9D', 'EQ']) {
    addRow(places.get('IR'), prefix, 'allocation', false, ituAllocations,
      'ITU ovu seriju dodjeljuje Iranu za više službi. U objavljenoj tablici za iranske amaterske postaje navodi se obitelj EP.');
  }

  for (const [area, prefix, note] of [
    ['BI', '9U', 'ITU za amaterske postaje u Burundiju navodi 9U5 s dva završna slova.'],
    ['BN', 'V8', 'ITU za Brunej navodi V85 s jednim završnim slovom za VHF ili s dva do tri završna slova za HF i VHF.'],
    ['BS', 'C6', 'ITU za amaterske i eksperimentalne postaje na Bahamima navodi raspon C62AA–C69ZZ.'],
    ['CY', '5B', 'ITU za Kipar navodi amaterski oblik 5B4 s tri završna slova. Privremeni strani operator može dodati /5B4 iza matične oznake.'],
    ['FM', 'V6', 'ITU za amaterske postaje u Mikroneziji navodi V63 s dva završna slova, a oblik V62X za eksperimentalne postaje.'],
    ['JM', '6Y', 'ITU za amaterske i eksperimentalne postaje na Jamajci navodi raspon 6Y5AA–6Y5ZZ.'],
    ['KW', '9K', 'ITU za amaterske postaje u Kuvajtu navodi 9K2 i 9K9.'],
    ['MG', '5R', 'ITU za amaterske postaje na Madagaskaru navodi 5R8 s najviše tri završna slova.'],
    ['MV', '8Q', 'ITU za amaterske postaje na Maldivima navodi raspon 8Q7AA–8Q7ZZ.'],
    ['MW', '7Q', 'ITU za amaterske postaje u Malaviju navodi 7Q7 s dva završna slova.'],
    ['NP', '9N', 'ITU za amaterske postaje u Nepalu navodi raspon 9N1AA–9N1ZZZ.'],
    ['PG', 'P2', 'ITU za Papuu Novu Gvineju navodi oblike P29 s različitim završecima prema razredu ili namjeni.'],
    ['SB', 'H4', 'ITU za amaterske i eksperimentalne postaje na Salomonskim Otocima navodi raspon H44AA–H44ZZ.'],
    ['SC', 'S7', 'ITU za amaterske postaje na Sejšelima navodi raspon S79AAA–S79ZZZ.'],
    ['TV', 'T2', 'ITU za amaterske postaje u Tuvaluu navodi raspon T20AA–T29ZZ. Dio raspona navodi i za eksperimentalne postaje.'],
    ['VU', 'YJ', 'ITU za amaterske postaje u Vanuatuu navodi YJ8, uključujući oblike YJ8N i YJ8V.'],
    ['SA', '7Z', 'ITU navodi 7Z sa znamenkom i dva završna slova za saudijske amaterske i eksperimentalne postaje.'],
  ]) {
    addRow(places.get(area), prefix, 'amateur', true, ituBulletin, note);
  }
  addRow(places.get('MH'), 'V7', 'contextual', true, marshallIslandsCallsign,
    'Dokumentirana dozvola za V73WW potvrđuje amatersku uporabu ove obitelji na Maršalovim Otocima.', {documentedUse: true});
  addRow(places.get('SA'), 'HZ', 'contextual', true, saudiSpaceContact,
    'Saudijski regulator dokumentira oznaku HZ0ISS za poseban amaterski kontakt s Međunarodnom svemirskom postajom.',
    {documentedUse: true});
  addRow(places.get('SA'), '8Z', 'contextual', true, 'sa-sars-national-day-2021',
    'Saudijski radioamaterski savez dokumentira oznaku 8Z91ND za proslavu nacionalnog dana 2021.',
    {documentedUse: true});
  addRow(places.get('GT'), 'TD', 'amateur', true, 'gt-sit-resolution-1388',
    'Gvatemalski regulator SIT navodi TG ili TD za identifikaciju amaterskih postaja. ITU bilježi TD9 s jednim završnim slovom za eksperimentalne postaje.');
  addRow(places.get('SV'), 'HU', 'contextual', true, 'sv-hu1dl-operator',
    'Ekspedicijsko izvješće bilježi HU1DL kao posebno odobrenu oznaku za rad iz Salvadora 2020.',
    {documentedUse: true});
  addRow(places.get('MM'), 'XY', 'contextual', true, 'mm-gdxf-xy-operations',
    'Njemačka zaklada GDXF bilježi rad ekspedicije iz Mjanmara 2002. pod oznakama XY3C, XY5T, XY7V i XY0TA.',
    {documentedUse: true});
  addRow(places.get('SO'), 'T5', 'contextual', true, 'so-ncdxf-t5yd',
    'Operator T5YD opisuje rad svoje postaje i drugih T5 postaja iz Mogadišua 1989.',
    {documentedUse: true});
  addRow(places.get('smom'), '1A', 'contextual', true, 'smom-poste-magistrali-1a',
    'Malteški red navodi 1A kao svoj amaterski prefiks. U njegovoj vili u Rimu 2023. radila je postaja 1A0C.',
    {documentedUse: true});

  const kuwaitSuffix = rows.get('kw-nld');
  rows.set(kuwaitSuffix.id, {
    ...kuwaitSuffix,
    prefix: '/NLD',
    status: 'historical',
    trainable: false,
    operatingIndicator: true,
    sourceId: 'kw-kars-nld-1997',
    notes: 'Kuvajtska udruga 1997. navodi /NLD iza matične oznake za proslavu nacionalnog dana i Dana oslobođenja.',
  });
  addRow(places.get('LR'), '6Z', 'historical', false, 'lr-lraa-6z-1989',
    'Liberijski radioamaterski savez objavio je privremenu zamjenu EL s 6Z za proslavu neovisnosti u srpnju 1989.');
  addRow(places.get('LR'), 'D5', 'allocation', false, ituAllocations,
    'ITU dodjeljuje D5 Liberiji za više radijskih službi. U pregledanim izvorima amaterska uporaba još nije potvrđena.');
  addRow(places.get('MG'), '5S', 'allocation', false, ituBulletin,
    'ITU za Madagaskar navodi 5S6 za eksperimentalne postaje i 5R8 za amaterske postaje.');
  addRow(places.get('MG'), '6X', 'allocation', false, ituAllocations,
    'ITU dodjeljuje 6X Madagaskaru za više radijskih službi. U pregledanim izvorima amaterska uporaba još nije potvrđena.');
  addRow(places.get('BD'), 'S3', 'allocation', false, ituAllocations,
    'ITU ovaj blok dodjeljuje Bangladešu za više službi. U pregledanim amaterskim izvorima potvrđena je obitelj S2.');

  const sweden = places.get('SE');
  addRow(sweden, 'SA', 'amateur', true, swedishCallsigns,
    'Redovna osobna oznaka za nositelje usklađene potvrde o položenom radioamaterskom ispitu (HAREC). Nakon znamenke područja dodjele slijede tri znaka.');
  addRow(sweden, 'SH', 'amateur', true, swedishCallsigns,
    'Švedska redovna osobna oznaka za početnički certifikat. Nakon znamenke područja dodjele slijede tri znaka.');
  addRow(sweden, 'SK', 'contextual', true, swedishCallsigns,
    'Redovna švedska oznaka za pravne osobe, uključujući radioklubove, sa sufiksom od dva ili tri znaka.');
  addRow(sweden, 'SM', 'contextual', true, swedishCallsigns,
    'Ranije dodijeljene redovne oznake SM i dalje se priznaju. Odluka predviđa i dodatne oznake SM uz posebne uvjete za sufiks.');
  for (const prefix of ['SB', 'SC', 'SD', 'SE', 'SF', 'SG', 'SI', 'SJ', '7S', '8S']) {
    addRow(sweden, prefix, 'contextual', true, swedishCallsigns,
      'Švedski radioamaterski savez prema odluci PTS-a dodjeljuje dodatne oznake u ovoj seriji. Duljina sufiksa i trajanje dodjele ovise o uvjetima.');
  }
  addRow(sweden, 'SL', 'contextual', true, swedishFro,
    'Švedska dobrovoljna radijska organizacija FRO po ovlasti regulatora dodjeljuje oblike SLnZxx i SLnFRO svojim udruženjima ili za njihove aktivnosti. Malo n označava znamenku.');

  return [...rows.values()].sort((left, right) => left.id.localeCompare(right.id, 'en'));
}

function makeTerritories(inventory, placeMappings, rows, placeInfo) {
  const places = new Map([...inventory].map(([id, entry]) => [id, {...placeInfo(id), ...entry}]));
  for (const {id, name} of placeMappings.values()) {
    if (!places.has(id)) places.set(id, placeInfo(id, name));
  }
  places.set('cy-north', placeInfo('cy-north', 'Sjeverni Cipar'));
  places.set('jp-okinotorishima', placeInfo('jp-okinotorishima', 'Okinotorishima'));
  for (const [id, name, sourceId] of reviewedAdditionalAreas) {
    places.set(id, {...placeInfo(id, name), sourceId});
  }
  for (const [id, name, english] of canadianRegions) {
    places.set(id, {...canadianRegionInfo(placeInfo, id, name, english), sourceId: canadaStandard});
  }
  for (const [, id, name, aliases] of brazilOceanicRegions) {
    places.set(id, {...brazilRegionInfo(placeInfo, id, name, aliases), sourceId: anatelAmateur});
  }
  return [...places.values()].map(({id, place, aliases, iso, m49, alpha3, sourceId}) => {
    const records = rows.filter((row) => row.territoryId === id || (id === iso && row.iso === iso));
    const status = records.some((row) => row.status === 'amateur')
      ? 'amateur'
      : records.some((row) => row.status === 'contextual')
        ? 'contextual'
        : records.some((row) => row.status === 'allocation') ? 'allocation' : 'unverified';
    const notes = records.some((row) => row.trainable) ? undefined :
      'U pregledanim izvorima nije potvrđena zasebna obitelj prefiksa za opću amatersku uporabu.';
    return {
      id, place,
      ...(aliases.length ? {aliases} : {}),
      ...(iso ? {iso} : {}),
      ...(m49 ? {m49, alpha3} : {}),
      status, ...(notes ? {notes} : {}),
      sourceId: sourceId ?? (m49 ? (id === 'TW' ? 'iso-3166' : unInventory) :
        (id === 'cy-north' ? 'rsgb' : id === 'jp-okinotorishima' ? 'jarl' : countryFiles)),
    };
  }).sort((left, right) => left.id.localeCompare(right.id, 'en'));
}

function hash(value) {
  return createHash('sha256').update(value).digest('hex');
}

function parseCldr(input, locale) {
  if (hash(input) !== cldrHashes[locale]) throw new Error(`Expected CLDR ${cldrVersion} for ${locale}`);
  return JSON.parse(input).main[locale].localeDisplayNames.territories;
}

export function buildCatalog({ctyInput, inventoryInput, noticeInput, placesInput, unicodeNotice, cldrHr, cldrEn}) {
  if (hash(ctyInput) !== expectedBigCtyHash) throw new Error('Big CTY input does not match the pinned snapshot');
  const cty = normalizeFamilies(parseCountryFiles(ctyInput));
  const inventory = readTerritoryInventory(inventoryInput);
  const placeMappings = readPlaceMappings(placesInput);
  if (cty.length !== placeMappings.size) throw new Error('Country Files and Croatian place crosswalk counts differ');
  const placeInfo = makePlaceInfo(parseCldr(cldrHr, 'hr'), parseCldr(cldrEn, 'en'));
  const rows = makeRows(cty, placeMappings, placeInfo).map((row) => {
    const historicPlace = historicalSouthAfricanPlaces[row.id];
    if (historicPlace) {
      const allocationNote = row.id === 'za-s8'
        ? ' ITU i dalje vodi S8A – S8Z kao međunarodnu dodjelu Južnoafričkoj Republici.'
        : '';
      return {
        ...row,
        sourceId: arrlPrefixHistory,
        status: 'historical',
        trainable: false,
        notes: `Povijesna oznaka za područje ${historicPlace}. ARRL je za DXCC evidenciju povezuje s obitelji ZS.${allocationNote}`,
      };
    }
    if (['sx-pj0', 'sx-pj8', 'za-zt', 'za-marion-zt8'].includes(row.id)) {
      return {
        ...row,
        sourceId: 'itu-operational-bulletin-1350',
        status: 'unverified',
        trainable: false,
        notes: row.id.startsWith('sx-')
          ? 'CTY katalog navodi ovu oznaku. ITU za amaterske postaje u Sint Maartenu navodi PJ7.'
          : 'CTY katalog navodi ovu oznaku. U ITU biltenu serija ZT navedena je za eksperimentalne postaje.',
      };
    }
    return row;
  });
  return {
    schemaVersion: 1,
    checkedOn,
    scope: 'Amateur geographic prefix families, contextual catalogue markers and international allocations. Radio entities do not assert political status.',
    sources: [
      {
        id: swedishCallsigns,
        title: 'PTS · odluka 25-17524, Dodatak C, odjeljci 3. i 4.',
        url: 'https://www.ssa.se/wp-content/uploads/2026/04/Bilaga-C.pdf',
        version: '2026-03-31',
      },
      {
        id: swedishFro,
        title: 'FRO · Amatörradio, dodjela serija SL',
        url: 'https://fro.se/amatorradio-2/',
        version: checkedOn,
      },
      {
        id: russianCallsigns,
        title: 'Ruska naredba br. 4 · tvorba amaterskih pozivnih oznaka, odjeljak VIII',
        url: 'https://meganorm.ru/mega_doc/dop_norm/64/sp_161_1326000_2014_svod_pravil_elektrosvyaz/0/prikaz_minkomsvyazi_rossii_ot_12_01_2012_N_4_red_ot_04_03.html',
        version: '2019-04-08',
      },
      {
        id: russianGeographicCallsigns,
        title: 'Ruska naredba br. 74 · područja dodjele i posebne oznake, t. 5. i 8.',
        url: 'https://www.garant.ru/products/ipo/prime/doc/72108138/',
        version: '2019-04-08',
      },
      {
        id: ukrainianCallsigns,
        title: 'NKEK · ukrajinski amaterski pravilnik br. 173, odjeljak IX i Dodatak 31',
        url: 'https://nkek.gov.ua/static-objects/nkek/sites/1/%D0%A0%D0%9E%20%D1%82%D0%B0%20%D0%92%D0%9F/reglament-rz-173.pdf',
      },
      {
        id: moldovanCallsigns,
        title: 'ARCOM · moldavski pravilnik br. 23/2026, točke 36.–44. i 56.–64.',
        url: 'https://www.arcom.md/files/filefield/HCA23_2026.pdf',
      },
      {
        id: turkishCallsigns,
        title: 'KEGM · turski amaterski pravilnik, čl. 6. i Prilog 1',
        url: 'https://www.kiyiemniyeti.gov.tr/userfiles/editor/pdf/yonetmelik.pdf',
      },
      {
        id: belarusianCallsigns,
        title: 'BelGIE · dodjela amaterskih pozivnih oznaka, točke 2–4',
        url: 'https://bfrr.net/download/instrukciya_2015_pr_66.pdf',
      },
      {
        id: tajikCallsigns,
        title: 'TARL · radijska područja pozivnih oznaka EY',
        url: 'https://www.qsl.net/tarl/general1.html',
      },
      {
        id: tajikVisitors,
        title: 'TARL · rad gostujućih operatora',
        url: 'https://www.qsl.net/tarl/lic.html',
      },
      {
        id: 'bw-club-log-8o',
        title: 'Club Log · zabilježena posebna uporaba prefiksa 8O',
        url: 'https://clublog.freshdesk.com/support/solutions/articles/3000019637-8o-special-prefix-for-botswana',
      },
      {
        id: algerianAmateurUnion,
        title: 'Alžirski radioamaterski savez ARU · obitelji amaterskih prefiksa',
        url: 'https://aru-dz.com/wp-content/uploads/2026/01/REPARTITIONS-ET-UTILISATIONS-DES-FREQUENCES-RADIOAMATEURS.pdf#page=1',
        version: '2026-01',
      },
      {
        id: southAfricanRadioLeague,
        title: 'SARL · amaterski ispit i pozivne oznake razreda A i B',
        url: 'https://mysarl.org.za/rae-radio-amateur-examination/',
        version: '2026',
      },
      {
        id: iaruQslBureaus,
        title: 'IARU · popis nacionalnih QSL ureda',
        url: 'https://www.iaru.org/reference/qsl-bureau-2/',
      },
      {
        id: 'ci-cdxp-tu5pct',
        title: 'Czech DXpedition · rad s klupskom oznakom TU5PCT 2020.',
        url: 'https://www.cdxp.cz/?page_id=2171',
      },
      {
        id: 'ci-ref-tu7c',
        title: 'Radio-REF · rad postaje TU7C iz Motobéa, str. 2',
        url: 'https://www.aorusa.com/whatsnew/img240612/EVENEMENTIEL_MOTOBE_2024_BAT05.pdf#page=2',
      },
      {
        id: 'cv-d4c-monteverde',
        title: 'Monteverde Contest Team · postaja D4C na São Vicenteu',
        url: 'https://d4c.cc/about-us/',
      },
      {
        id: 'gq-iota-bioko',
        title: 'IOTA AF-010 · rad s otoka Bioko',
        url: 'https://www.iota-world.org/es/islands-on-the-air/iota-groups-islands/10.html',
      },
      {
        id: 'gq-iota-annobon',
        title: 'IOTA AF-039 · rad s otoka Annobón',
        url: 'https://www.iota-world.org/islands-on-the-air/iota-groups-islands/38.html',
      },
      {
        id: 'africa-pa3a-operations',
        title: 'PA3A · zabilježene afričke ekspedicije',
        url: 'https://pa3a.nl/dxpeditions-to-africa/',
      },
      {
        id: 'ma-arrl-5c5w',
        title: 'ARRL · natjecateljski rezultati za Maroko 2010., str. 1',
        url: 'https://www.arrl.org/files/file/Contest%20Line%20Scores/2010/2010-10M-LineScores-V1.pdf#page=1',
      },
      {
        id: 'ma-cqwpx-5d5a',
        title: 'CQ WPX · natjecateljski rad postaje 5D5A iz Maroka 2011., str. 7',
        url: 'https://www.cqwpx.com/results/results_2011_wpx_ssb_article.pdf#page=7',
      },
      {
        id: 'cg-dk7pe-tn0cw',
        title: 'DK7PE · zabilježena uporaba TN0CW',
        url: 'https://www.rooody.de/used-callsigns-since-1973/',
      },
      {
        id: 'cg-gdxf-operations',
        title: 'GDXF · dokumentirane ekspedicije u Republici Kongo',
        url: 'https://gdxf.de/supported/index.php?order=callsign',
      },
      {
        id: 'cg-ncdxf-tn4u',
        title: 'NCDXF · zapis ekspedicije TN4U',
        url: 'https://ncdxf.org/pages/videolist.html',
      },
      {
        id: 'cg-je2egz-tn7ot',
        title: 'JE2EGZ · dnevnik veze s TN7OT',
        url: 'https://www.qsl.net/je2egz/yahoo-bb/98log.html',
      },
      {
        id: 'ci-proposed-areas',
        title: '425 DX News · najava planiranih područnih oznaka 2000.',
        url: 'https://www.dokufunk.org/upload/425dnx_2000.pdf',
      },
      {
        id: 'ci-rsgb-tu1',
        title: 'RSGB · povijesni opis početničke oznake TU1',
        url: 'https://electronicsandbooks.com/edt/manual/Magazine/R/RadCom%20RSGB%20UK/RSGB%20RadCom%201984/RSGB%20Radcom%201984%2006.pdf',
      },
      {
        id: 'ci-ssa-tu4co',
        title: 'SSA · QTC, lipanj 1988., bilješka o TU4CO',
        url: 'https://www.aef.se/Amatortidningar/QTC/QTC_1988-1993/QTC_1988-06opt.pdf#page=20',
      },
      {
        id: 'ci-f5lpy-tu8',
        title: 'F5LPY · potvrda uporabe dodatka /TU8 u 2004.',
        url: 'https://www.worldradiohistory.com/INTERNATIONAL/Megahertz/Megahertz-2005-07.pdf',
      },
      {
        id: 'iq-arrl-hn0z',
        title: 'ARRL · datirani rad postaje HN0Z iz Iraka',
        url: 'https://www.arrl.org/w1awbulletinsdxissue?code=ARLD021&issue=2006-05-25',
      },
      {
        id: 'iq-rcu-hn3',
        title: 'Radio Club Uruguayo · bilten 317, str. 6',
        url: 'https://www.cx1aa.org/boletines/Boletin%20CX%20317.pdf#page=6',
      },
      {
        id: africanExpeditions,
        title: 'Italian DXpedition Team · dokumentirane afričke aktivacije',
        url: 'https://www.i2ysb.com/idt/index.php?Itemid=343&id=157&option=com_content&view=article',
      },
      {
        id: liberianExpedition,
        title: 'Italian DXpedition Team · amaterski rad u Liberiji 2019.',
        url: 'https://www.i2ysb.com/idt/index.php?catid=33%3Aarticoli-italiano&id=291%3Aliberia-a82z-a82x&option=com_content&view=article',
      },
      {
        id: togoleseOperation,
        title: 'Ekspedicijski dnevnik · amaterski rad u Togu 2022.',
        url: 'https://5v7ru.org/en/log-search/',
      },
      {
        id: eritreaExpedition,
        title: 'GDXF · izvještaji amaterskih ekspedicija u Eritreji',
        url: 'https://gdxf.de/reports/index.php?order=callsign',
      },
      {
        id: sierraLeoneExpedition,
        title: 'Ekspedicijski izvještaj · amaterska dodjela i rad u Burehu 2024.',
        url: 'https://9l5a.wordpress.com/2024/12/22/9l5a-the-story/',
      },
      {
        id: yemenOperation,
        title: 'ARRL · dokumentirana amaterska aktivacija u Jemenu 2024.',
        url: 'https://www.arrl.org/w1awbulletinsdxissue?code=ARLD004&issue=2024-01-25',
      },
      {
        id: mongolianCallsigns,
        title: 'CRC · mongolski propis o amaterskim postajama, točka 3',
        url: 'https://legalinfo.mn/mn/detail?lawId=103500',
      },
      {
        id: timorExpedition,
        title: 'Lagunaria DX Group · amaterska aktivacija u Istočnom Timoru 2023.',
        url: 'https://lagunaria-dx-group.org/4w8x/index.php',
      },
      {
        id: sahrawiAmateurClub,
        title: 'Sahrawi Amateur Radio Club · klupska postaja',
        url: 'https://saharadx.com/qsl-manager/',
      },
      {
        id: armenianCallsigns,
        title: 'Armenija · PSRC 527-N, čl. 33. i 34.',
        url: 'https://www.arlis.am/hy/acts/104852',
      },
      {
        id: georgianCallsigns,
        title: 'Gruzija · ComCom, čl. 51⁸',
        url: 'https://matsne.gov.ge/ka/document/view/5872720',
      },
      {
        id: kazakhCallsigns,
        title: 'Kazahstan · pravila amaterske službe, čl. 37. i 40.',
        url: 'https://law.gov.kz/api/documents/95019/rus/download/pdf',
      },
      {
        id: uzbekCallsigns,
        title: 'Uzbekistan · CEMC Y079:2004, čl. 31.–39. i Prilog 4',
        url: 'https://cemc.uz/www_data/articles/administrator/saads.pdf',
      },
      {
        id: latvianCallsigns,
        title: 'Latvija · amaterske radijske postaje, točke 33. i 36.',
        url: 'https://likumi.lv/ta/id/342127',
      },
      {
        id: azerbaijanContest,
        title: 'Azerbajdžanski radioamaterski savez · natjecateljska ekspedicija 2025.',
        url: 'https://qrz.az/',
      },
      {
        id: bangladeshSociety,
        title: 'Radioamatersko društvo Bangladeša · klupska postaja',
        url: 'https://s21arsb.com/',
      },
      {
        id: southSudanOperation,
        title: 'ARRL · dokumentirana amaterska aktivacija u Jubi 2013.',
        url: 'https://www.arrl.org/news/frail-infrastructure-hinders-z81x-south-sudan-operation-ham-radio-training-held',
      },
      {
        id: 'sa-sars-national-day-2021',
        title: 'Saudijski radioamaterski savez · nacionalni dan 2021.',
        url: 'https://sars.sa/archives/date/2021/09',
      },
      {
        id: 'gt-sit-resolution-1388',
        title: 'SIT Gvatemala · Rezolucija 1388-2013, čl. 20. i 22.',
        url: 'https://www.crag.org.gt/wp-content/uploads/2024/03/MANUAL_RADIOAF-Res-1388-2013.pdf#page=15',
      },
      {
        id: 'sv-hu1dl-operator',
        title: 'GDXF · izvješće ekipe HU1DL iz Salvadora, 2020.',
        url: 'https://gdxf.de/reports/files/HU1DL-2020.pdf',
      },
      {
        id: 'mm-gdxf-xy-operations',
        title: 'GDXF · dokumentirane ekspedicije s oznakom XY',
        url: 'https://gdxf.de/supported/index.php?order=callsign',
      },
      {
        id: 'so-ncdxf-t5yd',
        title: 'NCDXF · izvještaj operatora T5YD iz Mogadišua, 1989.',
        url: 'https://ncdxf.org/newsletters/1990-WINTER.pdf',
      },
      {
        id: 'smom-poste-magistrali-1a',
        title: 'Malteški red · amaterski prefiks 1A i aktivacija 1A0C',
        url: 'https://postemagistrali.orderofmalta.int/en/news/special-postmark-for-1a0c/',
      },
      {
        id: 'kw-kars-nld-1997',
        title: 'KARS · objava o dodatku /NLD, 1997.',
        url: 'https://www.dokufunk.org/upload/dxn_1997.pdf',
      },
      {
        id: 'lr-lraa-6z-1989',
        title: 'LRAA u glasniku RadCom · privremena oznaka 6Z, 1989.',
        url: 'https://electronicsandbooks.com/edt/manual/Magazine/R/RadCom%20RSGB%20UK/RSGB%20RadCom%201989/RSGB%20Radcom%201989%2007.pdf',
      },
      {
        id: saudiSpaceContact,
        title: 'CST · amaterski kontakt s Međunarodnom svemirskom postajom',
        url: 'https://www.cst.gov.sa/en/media-center/news/Saudi-Astronauts-Made-a-Radio-Call-with-the-Kingdoms-Students',
      },
      {
        id: biokoOperation,
        title: 'LRAL · amaterska ekspedicija iz Malaba 2025.',
        url: 'https://lral.lv/3c0w_3c3w_2025/',
      },
      {
        id: comorianIota,
        title: 'IOTA · dokumentirane aktivacije na Komorima',
        url: 'https://www.iota-world.org/islands-on-the-air/iota-groups-islands/7.html',
      },
      {
        id: chadianOperation,
        title: 'UFRC · dokumentirani rad iz Čada 2025.',
        url: 'https://ufrc.org/dx/informations-tt1gd-chad/',
      },
      {
        id: somaliOperation,
        title: 'GDXF · izvještaj o amaterskom radu u Garoweu 2018.',
        url: 'https://gdxf.de/reports/files/6O6O-2018.pdf#page=1',
      },
      {
        id: finnishCallsigns,
        title: 'Traficom · finske amaterske oznake i rad u posjetu',
        url: 'https://www.traficom.fi/en/radio-licences-and-frequencies/use-radio-frequencies/qualifications-and-frequencies-amateur-radio-operations',
      },
      {
        id: finnishDefenceClubs,
        title: 'Finski radioamaterski savez · amaterske klupske postaje OI',
        url: 'https://www.sral.fi/2021/03/04/nykyista-sotilasradioamatooritoimintaa-yli-40-vuotta-suomessa/',
      },
      {
        id: finnishAnniversaryCallsigns,
        title: 'Traficom · privremena uporaba OF 2021.',
        url: 'https://www.traficom.fi/sites/default/files/media/regulation/Radioamat%C3%B6%C3%B6rim%C3%A4%C3%A4r%C3%A4yksen%206%20K%202019M%20v%C3%A4liaikainen%20muutos.pdf',
      },
      {
        id: andorranCallsigns,
        title: 'Andora · pravilnik o amaterskim oznakama, čl. 2. i 3.',
        url: 'https://www.portaljuridicandorra.ad/R20161109A',
      },
      {
        id: albanianCallsigns,
        title: 'AKEP · albanski radijski amaterski propis, čl. 13.',
        url: 'https://akep.al/wp-content/uploads/2021/07/RREGULLORE_PER_SHERBIMET_RADIOAMATORE_2.pdf#page=9',
      },
      {
        id: serbianCallsigns,
        title: 'RATEL · srpske amaterske postaje, čl. 17.–19.',
        url: 'https://www.ratel.rs/storage/upload/2024/10/Pravilnik-o-nacinu-koriscenja-radio-stanica-od-strane-radio-amatera.pdf#page=12',
      },
      {
        id: montenegrinCallsigns,
        title: 'EKIP · crnogorski amaterski pravilnik, čl. 12.',
        url: 'https://www.ekip.me/media/documents/general/1759821194_Pravilnik%20o%20radio-amaterskim%20komunikacijama.pdf#page=4',
      },
      {
        id: macedonianCallsigns,
        title: 'AEK · sjevernomakedonske amaterske oznake, čl. 33. i 34.',
        url: 'https://aek.mk/wp-content/uploads/2014/12/k2_attachments_20141218_Pravilnik_za_nachinot_za_polaganje_na_radioamaterski_ispit_radioamaterski_klasi_tehnicki_parametri_i_dr.pdf',
      },
      {
        id: austrianCallsigns,
        title: 'RIS · austrijski amaterski pravilnik, § 5.',
        url: 'https://ris.bka.gv.at/Dokumente/Bundesnormen/NOR40102468/NOR40102468.pdf',
      },
      {
        id: austrianCeptVisitors,
        title: 'RIS · austrijski amaterski pravilnik, § 22.',
        url: 'https://www.ris.bka.gv.at/Dokumente/Bundesnormen/NOR40102473/NOR40102473.pdf',
      },
      {
        id: luxembourgCallsigns,
        title: 'ILR/F26/2 · luksemburške amaterske pozivne oznake, čl. 3. i 4.',
        url: 'https://data.legilux.public.lu/filestore/eli/etat/leg/rilr/2026/09/14/a468/jo/fr/pdfa/eli-etat-leg-rilr-2026-09-14-a468-jo-fr-pdfa.pdf#page=2',
        version: '2026-09-20',
      },
      {
        id: grenadianCallsigns,
        title: 'Grenadsko amatersko društvo · struktura pozivnih oznaka',
        url: 'https://grenadaamateurradio.blogspot.com/2018/06/grenada-call-sign-structure.html',
      },
      {
        id: saintKittsCallsigns,
        title: 'NTRC · registar amaterskih oznaka, kolovoz 2025.',
        url: 'https://www.ntrc.kn/wp-content/uploads/2025/08/Amateur-Operator-Registry-20250825.pdf',
      },
      {
        id: turksCaicosCallsigns,
        title: 'Otoci Turks i Caicos · obrazac amaterske dozvole, Prilog 2',
        url: 'https://telecommission.tc/wp-content/uploads/2023/03/2022-10-11-14.02-Telecommunications-Ordinance-2021.pdf',
      },
      {
        id: haitiEventCallsigns,
        title: 'Radio Club d’Haïti · prigodna amaterska oznaka 4V1',
        url: 'https://radioclubhaiti.net/4v1/',
      },
      {
        id: ceptUsIndicators,
        title: 'CEPT T/R 61-01 · američke oznake pri gostovanju, tablica 3',
        url: 'https://docdb.cept.org/download/4541#page=11',
      },
      {
        id: fccTerritoryAssignments,
        title: 'FCC · dodjele po područjima, objavljeni primjeri',
        url: 'https://w5yi-vec.org/W5YI_Reports/1995/1995-12-15_W5YI_report.pdf#page=8',
      },
      {
        id: malaysianCallsigns,
        title: 'MCMC · malezijske osobne amaterske oznake, tablica 1',
        url: 'https://www.mcmc.gov.my/skmmgovmy/media/General/pdf/Guideline-on-the-Allocation-of-Call-Sign-to-the-Amateur-Radio-Service.pdf#page=6',
      },
      {
        id: malaysianSpecialCallsigns,
        title: 'MCMC · malezijske posebne amaterske oznake, tablica 2',
        url: 'https://www.mcmc.gov.my/skmmgovmy/media/General/pdf/Guideline-on-the-Allocation-of-Call-Sign-to-the-Amateur-Radio-Service.pdf#page=9',
      },
      {
        id: chineseCallsigns,
        title: 'MIIT · kineske amaterske oznake, Prilog 2',
        url: 'https://www.miit.gov.cn/cms_files/filemanager/1226211233/attach/20239/cfa40eb81e0f4d998a104cb0b43efd5d.pdf',
      },
      {
        id: hongKongCallsigns,
        title: 'OFCA · hongkonške amaterske oznake',
        url: 'https://www.coms-auth.hk/filemanager/statement/en/upload/561/i297.pdf',
      },
      {
        id: taiwaneseCallsigns,
        title: 'NCC · tajvanski amaterski pravilnik, čl. 27.',
        url: 'https://ncclaw.ncc.gov.tw/FLAW/FLAWDOC01.aspx?flno=27&id=FL094239',
      },
      {
        id: palauanCallsigns,
        title: 'Palau Radio Club · dodjela amaterskih oznaka',
        url: 'https://palau-radio-club.jimdofree.com/%E7%84%A1%E7%B7%9A%E5%B1%80%E5%85%8D%E8%A8%B1%E5%8F%96%E5%BE%97/',
      },
      {
        id: marshallIslandsCallsign,
        title: 'Maršalovi Otoci · dokumentirana dozvola za amatersku postaju',
        url: 'https://asiakas.kotisivukone.com/files/ohdxf.kotisivukone.com/2025_cruise_presentations/V73WW_2025_OHDXF_HA8RT.pdf#page=3',
      },
      {
        id: nauruActivation,
        title: 'IOTA · dokumentirana amaterska aktivacija Naurua',
        url: 'https://www.iota-world.org/it/islands-on-the-air/iota-groups-islands/791.html',
      },
      {
        id: samoaGuestCallsign,
        title: 'Samoa · dokumentirana posjetiteljska dozvola',
        url: 'https://www.wj2o.com/5w-samoa/',
      },
      {
        id: arrlDxccCurrent,
        title: 'ARRL · aktualni popis radijskih entiteta DXCC',
        url: 'https://www.arrl.org/files/file/DXCC/DXCC_Current.pdf',
      },
      {
        id: mexicanEventCallsigns,
        title: 'COFETEL · posebne meksičke amaterske oznake',
        url: 'https://sert.ift.org.mx/tarifasrpc/upload/files/criteriosadoptados/4983-C.pdf',
      },
      {
        id: venezuelanCallsigns,
        title: 'Venezuela · pravilnik o amaterskoj službi, čl. 29–35',
        url: 'https://radioyv.club/recursos/leyes/gaceta_reglamento_radioaficion_1993.pdf',
      },
      {
        id: iaruMemberSocieties,
        title: 'IARU · nacionalne radioamaterske udruge',
        url: 'https://www.iaru.org/reference/member-societies/',
      },
      {
        id: swissCallsigns,
        title: 'BAKOM · švicarske amaterske oznake, § 1.1',
        url: 'https://www.bakom.admin.ch/dam/de/sd-web/o7l5gAQXyfUB/Merkblatt%20Amateurfunk%20%281%29.pdf#page=3',
      },
      {
        id: swissListenerCallsigns,
        title: 'USKA · švicarske slušateljske oznake',
        url: 'https://uska.ch/en/radio-amateurs/operation/call-signs-cept/',
      },
      {
        id: liechtensteinCallsigns,
        title: 'Ured za komunikacije · amaterske oznake Lihtenštajna',
        url: 'https://www.llv.li/de/landesverwaltung/amt-fuer-kommunikation/funkfrequenzen/funkdienste/amateurfunk',
      },
      {
        id: dutchCallsigns,
        title: 'RDI · dodjela nizozemskih amaterskih oznaka, § 2 i § 5',
        url: 'https://www.rdi.nl/documenten/2019/10/01/toewijzen-radio-identificaties-radiozendamateurs',
      },
      {
        id: spanishCallsigns,
        title: 'Španjolski amaterski pravilnik · čl. 27–29',
        url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2013-7624#a27',
      },
      {
        id: malteseCallsigns,
        title: 'Malta · amaterske dozvole, pravilo 23 i Prilog III',
        url: 'https://legislation.mt/getpdf/602259d0bc8272018c0fec31#page=16',
      },
      {
        id: azoresCallsigns,
        title: 'Portugal · zakon 22/2026, čl. 16., dodjela na Azorima',
        version: '2026-08-25',
        url: 'https://diariodarepublica.pt/dr/detalhe/lei/22-2026-1126675654',
      },
      {
        id: portugueseReported,
        title: 'ITU OB 1350 · portugalske amaterske oznake, str. 34–35',
        url: 'https://www.itu.int/dms_pub/itu-t/opb/sp/T-SP-RR.25.1-2026-PDF-E.pdf#page=34',
      },
      {
        id: portugueseFullVisitors,
        title: 'CEPT T/R 61-01 · dodaci za posjet Portugalu, tablica 1',
        url: 'https://docdb.cept.org/download/4541#page=6',
      },
      {
        id: portugueseNoviceVisitors,
        title: 'CEPT ECC (05)06 · početnički dodaci za posjet Portugalu, tablica 1',
        url: 'https://docdb.cept.org/download/4413#page=5',
      },
      {
        id: cyprusEventCallsigns,
        title: 'CARS · privremene ciparske amaterske oznake',
        url: 'https://cyhams.5b4anu.com/?p=69',
      },
      {
        id: 'gr-amateur-special',
        title: 'Grčki službeni glasnik B 1969/2011 · posebne i klupske oznake, Prilog 1',
        url: 'https://raag.org/wp-content/uploads/2020/10/%CE%A6%CE%95%CE%9A-1969-%CE%A4%CE%95%CE%A5%CE%A7%CE%9F%CE%A3-%CE%92.pdf#page=14',
      },
      {
        id: 'gr-iota-crete',
        title: 'IOTA · Kreta, potvrđene amaterske aktivacije',
        url: 'https://www.iota-world.org/islands-on-the-air/iota-groups-islands/344.html',
      },
      {
        id: 'gr-iota-dodecanese',
        title: 'IOTA · Dodekanez, potvrđene amaterske aktivacije',
        url: 'https://www.iota-world.org/islands-on-the-air/iota-groups-islands/330.html',
      },
      {
        id: 'gr-arrl-rhodes-2013',
        title: 'ARRL · gostujući rad s Rodosa, listopad 2013.',
        url: 'https://www.arrl.org/w1awbulletinsdxissue?code=ARLD043&issue=2013-10-24',
      },
      {
        id: 'gr-sral-rhodes-2024',
        title: 'SRAL · posebna natjecateljska oznaka s Rodosa, svibanj 2024.',
        url: 'https://www.sral.fi/2024/05/24/suomen-radioamatooriliiton-toimiston-tiedote-18-2024-25-5-2024/',
      },
      {
        id: 'gr-dodecanese-club',
        title: 'Radioamaterska udruga Dodekaneza · klupska oznaka i repetitori',
        url: 'https://sz5rds.com/?page_id=46',
      },
      {
        id: 'it-mimit-nominativi',
        title: 'MIMIT · oblik talijanske pozivne oznake, Prilog 26, čl. 6.',
        url: 'https://ispettorati.mise.gov.it/images/documenti/decreto_marzo_2021.pdf#page=2',
      },
      {
        id: 'it-ari-regional',
        title: 'ARI · regionalni rasponi talijanskih pozivnih oznaka',
        url: 'https://www.ari.it/en/elencoprefissiitaliani.html',
      },
      {
        id: 'it-mimit-contest',
        title: 'MIMIT · privremene pozivne oznake za međunarodna natjecanja, str. 1',
        url: 'https://ispettorati.mise.gov.it/images/dd/elenco_Contest_2025_Circolare_Dgst.pdf#page=1',
      },
      {
        id: 'it-ari-waip',
        title: 'ARI · dodijeljene oznake udruga u sicilijanskim provincijama, tablica A',
        url: 'https://www.ari.it/diplomi-hf/diplomiari/waip/6212-waip-worked-all-italian-provinces-award-hf.html',
      },
      {
        id: 'it-mimit-repeaters',
        title: 'MIMIT · regionalne oznake repetitora, tablica na str. 1',
        url: 'https://ispettorati.mise.gov.it/images/documenti/modalita_assegnazione_nominativi_stazioni_ripetitrici.pdf#page=1',
      },
      {
        id: 'it-ari-cept',
        title: 'ARI · regionalne oznake iz starijeg CEPT vodiča',
        url: 'https://www.ari.it/praticaoperativa/1733-licenza-di-radioamatore-cept.html',
      },
      {
        id: 'it-ari-udine-series',
        title: 'ARI Udine · pregled serije IU, tablica 1',
        url: 'https://www.ariudine.it/pdf/PROPOSTA%20DI%20REVISIONE%20DEI%20NOMINATIVI%20RADIOAMATORIALI%20ITALIANI.pdf#page=3',
      },
      {
        id: 'it-mimit-amateur',
        title: 'MIMIT · posebne oznake, uključujući spomenpostaje Marconija',
        url: 'https://ispettorati.mise.gov.it/index.php/servizi/radioamatori/',
      },
      {
        id: greekCallsigns,
        title: 'Grčka · pravilnik o amaterskoj službi, čl. 13 i Prilog 1',
        url: 'https://web.tee.gr/wp-content/uploads/nomothesia/%CE%91%CF%80%CF%8C%CF%86%CE%B1%CF%83%CE%B7-38200-1136-2011.pdf',
      },
      {
        id: countryFiles,
        title: 'Amateur Radio Country Files – Big CTY',
        url: 'https://www.country-files.com/big-cty-14-november-2026/',
        downloadUrl: 'https://www.country-files.com/bigcty/download/2026/bigcty-20261114.zip',
        author: 'Jim Reisert, AD1C',
        version: snapshot,
        sha256: expectedBigCtyHash,
        licenseUrl: 'https://www.country-files.com/copyright/',
        licenseNotice: noticeInput.replace(/\r\n/g, '\n').trim(),
        notes: 'Country Files povezuje amaterske prefikse s radijskim entitetima. Pojedinačne pozivne oznake i posebni natjecateljski podaci o zonama izostavljeni su.',
      },
      {
        id: ituBulletin,
        title: 'ITU Operational Bulletin 1350 – oblici amaterskih pozivnih oznaka',
        url: 'https://www.itu.int/dms_pub/itu-t/opb/sp/T-SP-RR.25.1-2026-PDF-E.pdf',
        version: '2026-10-15',
      },
      {
        id: ituAllocations,
        title: 'ITU – međunarodne dodjele, Dodatak 42',
        url: 'https://www.itu.int/gladapp/Allocation/CallSigns',
      },
      {
        id: unInventory,
        title: 'UN M49 – popis država i područja',
        url: 'https://unstats.un.org/unsd/methodology/m49/overview/',
      },
      {
        id: 'iso-3166',
        title: 'ISO 3166 – kodovi država i područja',
        url: 'https://www.iso.org/obp/ui/#search/code/',
      },
      {
        id: 'arrl-dprk',
        title: 'ARRL – dokumentirana amaterska aktivacija u Sjevernoj Koreji',
        url: 'https://www.arrl.org/news/arrl-okays-p5-3z9dx-north-korea-operation-for-dxcc',
      },
      {
        id: 'arkep',
        title: 'ARKEP – amaterske pozivne oznake na Kosovu',
        url: 'https://www.arkep-rks.org/desk/inc/media/3ECE7097-9725-461B-B269-50B487C09751.pdf',
      },
      {
        id: ofcom,
        title: 'Ofcom – britanske amaterske dozvole i regionalne oznake',
        url: 'https://www.ofcom.org.uk/siteassets/resources/documents/manage-your-licence/amateur/amateur_radio_licence_guidance_for_licensees.pdf?v=405585',
        version: '2025-10-14',
      },
      {
        id: ofcomHomecoming,
        title: 'Ofcomova obavijest o programu Homecoming Scotland 2014 (RSGB)',
        url: 'https://rsgb.org/main/blog/news/gb2rs/headlines/2014/01/14/homecoming-scotland-2014-nov/',
        version: '2014',
      },
      {
        id: comreg,
        title: 'ComReg 09/45R6 · amaterske pozivne oznake, § 4',
        url: 'https://www.comreg.ie/media/2023/05/ComReg-0945R6.pdf#page=12',
        version: '2023-05-29',
      },
      {
        id: bundesnetzagentur,
        title: 'Bundesnetzagentur · njemački plan amaterskih pozivnih oznaka, Vfg. 15/2025',
        url: 'https://www.bundesnetzagentur.de/DE/Fachthemen/Telekommunikation/Frequenzen/SpezielleAnwendungen/Amateurfunk/DL_Vfg_AFu/Rufzeichenplan_10_24_Auszug_aus_Vfg_15_2025.pdf?__blob=publicationFile&v=3',
        version: '2025-04-01',
      },
      {
        id: frenchCallsigns,
        title: 'Légifrance · francuski oblici amaterskih pozivnih oznaka, Dodatak II',
        url: 'https://www.legifrance.gouv.fr/jorf/id/JORFSCTA000043220260',
        version: '2021-06-06',
      },
      {
        id: 'fr-taaf-jo-49-2011',
        title: 'TAAF · glasnik br. 49, str. 70, dozvole iz 2011.',
        url: 'https://taaf.fr/content/uploads/2019/09/JO-49_1er-trimestre-2011.pdf#page=70',
      },
      {
        id: 'fr-taaf-jo-43-2009',
        title: 'TAAF · odluka 2009-118, čl. 1., dozvola za Grande Glorieuse',
        url: 'https://taaf.fr/content/uploads/2019/09/JO-43_3%C3%A8me-trimestre-2009.pdf#page=71',
      },
      {
        id: 'fr-ref-crozet-2022',
        title: 'REF · ekspedicija Crozet, 2022.–2023.',
        url: 'https://web.r-e-f.org/les-expeditions/',
      },
      {
        id: 'fr-gdxf-glorieuse-2024',
        title: 'GDXF · izvještaj operatora s Grande Glorieuse, 2024.',
        url: 'https://gdxf.de/reports/files/FT4GL-2024.pdf#page=1',
      },
      {
        id: 'fr-eudxf-tromelin-2014',
        title: 'EUDXF · izvještaj voditelja ekspedicije na Tromelin, 2014.',
        url: 'https://www.eudxf.eu/news/NL-731930212015072903.pdf#page=7',
      },
      {
        id: 'fr-gdxf-juan-2016',
        title: 'GDXF · izvještaj ekspedicije na Juan de Nova, 2016.',
        url: 'https://gdxf.de/reports/files/FT4JA-2016.pdf',
      },
      {
        id: 'fr-rac-amsterdam-2014',
        title: 'RAC · izvještaj ekipe s otoka Amsterdam, 2014.',
        url: 'https://www.rac.ca/oglokiry/digital/2014/07/tcaJuly2014_sm.pdf#page=32',
      },
      {
        id: croatianCallsigns,
        title: 'Narodne novine 150/2022 · Pravilnik o amaterskim radijskim komunikacijama, čl. 15.',
        url: 'https://narodne-novine.nn.hr/clanci/sluzbeni/full/2022_12_150_2313.html',
      },
      {
        id: slovenianCallsigns,
        title: 'Slovenski državni portal SPOT · Radioamatersko dovoljenje, Klicni znak',
        url: 'https://spot.gov.si/sl/dejavnosti-in-poklici/dovoljenja/radioamatersko-dovoljenje',
      },
      {
        id: bosnianCallsigns,
        title: 'RAK BiH · Pravilo 92/2020 o radioamaterskoj službi, čl. 4. i 7.',
        url: 'https://docs.rak.ba/articles/d3e27bf7-6afd-4abd-b262-6d8d8a36353e.pdf',
      },
      {
        id: mauritianCallsigns,
        title: 'ICTA Mauritius · amaterske pozivne oznake, § 5',
        url: 'https://www.icta.mu/radiocom-radio-amateur-guidelines/',
      },
      {
        id: kenyanCallsigns,
        title: 'Communications Authority of Kenya · dodjela amaterskih pozivnih oznaka, str. 5–6',
        url: 'https://www.ca.go.ke/sites/default/files/2024-02/Amateur%20Radio%20Licensing%20Guidelines%202023.pdf#page=5',
        version: '2023-03-17',
      },
      {
        id: australianCallsigns,
        title: 'ACMA · australska pravila o amaterskim pozivnim oznakama',
        url: 'https://www.acma.gov.au/sites/default/files/2024-09/Amateur%20radio%20call%20sign%20policy_September%202024.pdf',
        version: '2024-09',
      },
      {
        id: southGeorgiaCallsigns,
        title: 'Vlada Južne Georgije i Južnih Sendvičkih otoka · amaterske dozvole, §§ 4 i 16',
        url: 'https://gov.gs/wp-content/uploads/2024/04/Amateur-Radio-Licensing-Policy-01-23.pdf#page=3',
      },
      {
        id: saintHelenaCallsigns,
        title: 'Vlada Svete Helene · obrazac za amatersku dozvolu',
        url: 'https://www.sainthelena.gov.sh/documents/Amateur-Radio-Licence-Application-Form.pdf',
      },
      {
        id: caymanCallsigns,
        title: 'OfReg · amaterske dozvole na Kajmanskim otocima',
        url: 'https://www.ofreg.ky/ict/amateur-radio',
      },
      {
        id: vietnameseCallsigns,
        title: 'ITU · formati amaterskih pozivnih oznaka u Vijetnamu',
        url: 'https://www.itu.int/dms_pub/itu-t/opb/sp/T-SP-RR.25.1-2026-PDF-E.pdf#page=42',
      },
      {
        id: thaiCallsigns,
        title: 'ITU · formati amaterskih pozivnih oznaka na Tajlandu',
        url: 'https://www.itu.int/dms_pub/itu-t/opb/sp/T-SP-RR.25.1-2026-PDF-E.pdf#page=39',
      },
      {
        id: singaporeCallsigns,
        title: 'ITU · formati amaterskih pozivnih oznaka u Singapuru',
        url: 'https://www.itu.int/dms_pub/itu-t/opb/sp/T-SP-RR.25.1-2026-PDF-E.pdf#page=37',
      },
      {
        id: indonesianCallsigns,
        title: 'Komdigi · indonezijski pravilnik 17/2018, čl. 49.–51. i Dodatak III',
        url: 'https://jdih.komdigi.go.id/storage/files/1547180160-PM_Kominfo_No_17_Tahun_2018_JDIH.pdf',
      },
      {
        id: 'ph-ntc-mc-08-08-2003',
        title: 'NTC · filipinske amaterske pozivne oznake, MC 08-08-2003',
        url: 'https://ntc5.ntc.gov.ph/wp-content/uploads/2019/09/MC-08-08-2003-AMENDING-SECTION-II-2.2.1-OF-MEMORANDUM-CIRCULAR-NO..pdf',
      },
      {
        id: 'in-dot-amateur-events-2025',
        title: 'Indijski DoT · izvješće 2024.–2025., posebne amaterske oznake',
        url: 'https://www.dot.gov.in/static/uploads/2025/07/8df49d5b579439471bb8e506906d913a.pdf',
      },
      {
        id: 'kr-crms-amateur-call-order',
        title: 'CRMS · redoslijed amaterskih pozivnih oznaka Južne Koreje',
        url: 'https://www.crms.go.kr/lay1/bbs/S1T30C39/G/60/list.do',
      },
      {
        id: 'ca-rac-korea-historical-calls',
        title: 'RAC · starije američke pozivne oznake i uporaba u Koreji',
        url: 'https://www.rac.ca/american-prefixes/',
      },
      {
        id: 'tw-ctarl-taiping',
        title: 'CTARL · pregled oblika BV9S za otok Itu Aba',
        url: 'https://www.ctarl.org.tw/bv5ya/english_old/introduce2.htm',
      },
      {
        id: 'tw-ncc-amateur-article-27',
        title: 'Tajvan · pravilnik o amaterskim postajama, čl. 27.',
        url: 'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=K0060145&flno=27',
      },
      {
        id: philippinesEventCallsigns,
        title: 'NTC Filipini · posebne amaterske pozivne oznake, OO 76-05-2016',
        url: 'https://region4b.ntc.gov.ph/wp-content/uploads/2024/08/OO-76-05-2016.pdf',
      },
      {
        id: bhutaneseCallsigns,
        title: 'BICMA · nacionalni radijski propisi za Butan, § 3.7',
        url: 'https://www.bicma.gov.bt/data/publications/rules-regulations-guidelines/National_Radio_Rules_and_Regulations_2021.pdf',
        version: '2021',
      },
      {
        id: sriLankanCallsigns,
        title: 'TRCSL · radioamaterski ispiti i oznake na Šri Lanki',
        url: 'https://trc.gov.lk/spectrum/pages_e.php?id=118',
      },
      {
        id: emiratesCallsigns,
        title: 'TDRA · amaterski radijski propisi za Ujedinjene Arapske Emirate, Dodatak 2',
        url: 'https://tdra.gov.ae/-/media/About/regulations-and-ruling/EN/Amateur-Radio-Regs-v3-0-pdf.ashx',
        version: '3.0',
      },
      {
        id: qatariCallsigns,
        title: 'CRA · vodič za katarske amaterske dozvole, tablice 5–6',
        url: 'https://www.cra.gov.qa/-/media/System/1/7/4/B/174B4A9AF5B657218458F93633A832EB/2014-02-04-Guidelines-for-Amateur-Radio-Station-Licenses-EN.ashx',
      },
      {
        id: 'rsgb',
        title: 'RSGB – međunarodni radioamaterski prefiksi',
        url: 'https://rsgb.org/main/operating/licensing-novs-visitors/international-prefixes/',
      },
      {
        id: 'nkom',
        title: 'Norveški pravilnik o radioamaterskoj djelatnosti, čl. 4.',
        url: 'https://lovdata.no/dokument/SF/forskrift/2026-03-23-465/%C2%A74',
        version: '2026-03-23',
      },
      {
        id: 'jarl',
        title: 'JARL – amaterske pozivne oznake',
        url: 'https://www.jarl.org/Japanese/6_Hajimeyo/8N3YAA_taiken_manual.pdf',
      },
      {
        id: costaRicanCallsigns,
        title: 'MICITT i SUTEL · kostarikanske amaterske oznake, čl. 9., 11.–12. i 21.',
        url: 'https://www.sutel.go.cr/sites/default/files/reglamento_general_para_la_regulacion_de_los_tramites_del_servicio_de_radioaficionados_y_afines_rgrr_0.pdf',
      },
      {
        id: honduranCallsigns,
        title: 'CONATEL · honduraški amaterski propis NR006-21, čl. 57.–58.',
        url: 'https://www.conatel.gob.hn/doc/Regulacion/resoluciones/2021/NR006-21.pdf',
      },
      {
        id: uruguayanCallsigns,
        title: 'URSEC · urugvajski amaterski pravilnik, čl. 8.2.–8.3.',
        url: 'https://www.gub.uy/unidad-reguladora-servicios-comunicaciones/sites/unidad-reguladora-servicios-comunicaciones/files/2023-02/Reglamento%20del%20Servicio%20de%20Radioaficionados%20final.pdf',
      },
      {
        id: belizeanCallsigns,
        title: 'PUC · amaterske dozvole i pozivne oznake Belizea',
        url: 'https://puc.bz/category/sector/telecommunication-sector/amateur-radio/',
      },
      {
        id: argentineSpecialRegistry,
        title: 'ENACOM · registar posebnih amaterskih pozivnih oznaka',
        url: 'https://www.enacom.gob.ar/senales-distintivas-especiales_p321',
        version: '2026-09-16',
      },
      {
        id: argentineCallsigns,
        title: 'ENACOM · argentinske redovne i posebne amaterske pozivne oznake',
        url: 'https://www.enacom.gob.ar/m/radioaficionados_p127',
      },
      {
        id: panamanianCallsigns,
        title: 'Panama · Dekret 64/2019, čl. 24.–26. i 30.',
        url: 'https://www.gacetaoficial.gob.pa/storage/gacetas/2019/05/28783_A/GacetaNo_28783a_20190528.pdf',
      },
      {
        id: peruvianCallsigns,
        title: 'MTC Peru · Dekret 024-2019-MTC, čl. 27.–28.',
        url: 'https://cdn.www.gob.pe/uploads/document/file/5533698/308369-decreto-supremo-n-024-2019-mtc.pdf?v=1702270068',
      },
      {
        id: ecuadorianCallsigns,
        title: 'ARCOTEL · amaterske pozivne oznake i područja Ekvadora',
        url: 'https://www.arcotel.gob.ec/wp-content/uploads/2017/02/014_reglamento-otorgar-titulos-habilitantes-regimen-general-telecomunicaciones-espectro.pdf#page=88',
      },
      {
        id: colombianCallsigns,
        title: 'MinTIC · kolumbijske pozivne oznake, Dekret 1078, čl. 2.2.5.7.1 i 2.2.5.4.6',
        url: 'https://normograma.mintic.gov.co/mintic/compilacion/docs/decreto_1078_2015.htm#2.2.5.7.1',
      },
      {
        id: chileanCallsigns,
        title: 'SUBTEL · čileanske amaterske pozivne oznake, Res. 1228, čl. 10. i Dodatak A',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=280338',
      },
      {
        id: slovakCallsigns,
        title: 'Slovački regulator · područja prefiksa OM',
        url: 'https://www.teleoff.gov.sk/urad/odbory-oddelenia/odbor-spravy-frekvencneho-spektra/skusky-osobitnej-odbornej-sposobilosti/amaterska-radiokomunikacna-sluzba/radioamaterskevysielanie/om-prefixes/',
      },
      {
        id: belgianPersonal,
        title: "BIPT · belgijske osobne amaterske pozivne oznake",
        url: "https://www.bipt.be/users/faq/how-can-i-choose-my-call-sign-what-are-the-conditions",
      },
      {
        id: 'be-bipt-short-callsigns',
        title: 'BIPT · dodatne kratke pozivne oznake OO–OT',
        url: 'https://bipt.be/utilisateurs/faq/puis-je-obtenir-un-indicatif-court-vanity-callsign-a-quelles-conditions',
      },
      {
        id: 'gl-amateur-order-1999',
        title: 'Grenland · Uredba 1999/2020, § 33. st. 3.',
        url: 'https://www.retsinformation.dk/eli/lta/2020/1999/Pdf',
      },
      {
        id: belgianClubs,
        title: "BIPT · belgijske posebne klupske pozivne oznake",
        url: "https://www.bipt.be/users/faq/what-are-the-conditions-to-receive-special-call-signs-and-prefixes-for-clubs-and-associations",
      },
      {
        id: estonianCallsigns,
        title: "Riigi Teataja · estonske amaterske pozivne oznake, čl. 2.–3.",
        url: "https://www.riigiteataja.ee/akt/110092025004.pdf#page=2",
      },
      {
        id: lithuanianCallsigns,
        title: "RRT · litavske amaterske pozivne oznake, t. 281.–290.",
        url: "https://rrt.lt/upload/files/2025/10/15/elektroniniu-rysiu-istekliu-skyrimo-taisykles-v-skyrius-radijo-saukiniai.pdf#page=2",
      },
      {
        id: polishCallsigns,
        title: "UKE · poljske amaterske pozivne oznake, odjeljak 3.",
        url: "https://bip.uke.gov.pl/jak-uzyskac-rezerwacje--pozwolenie--zezwolenie-tresc/pozwolenia-w-sluzbie-radiokomunikacyjnej-amatorskiej%2C6%2C78.html",
      },
      {
        id: romanianCallsigns,
        title: "ANCOM · rumunjske amaterske pozivne oznake, odluka 245/2017, čl. 4.",
        url: "https://www.ancom.ro/uploads/links_files/DECIZIA_ANCOM_245_2017_PRIVIND_REGLEMENTAREA_SERVICIULUI_DE_AMATOR_002.pdf#page=2",
      },
      {
        id: norwegianPersonal,
        title: "Nkom · osobne, klupske i natjecateljske oznake",
        url: "https://nkom.no/frekvenser-og-elektronisk-utstyr/radioamator#kallesignal",
      },
      {
        id: norwegianLicenceGuide,
        title: "Nkom · uputa 1.0, oblici oznaka pune i ograničene dozvole, str. 10",
        url: "https://nkom.no/frekvenser-og-elektronisk-utstyr/radioamator/_/attachment/download/4eb6c6c4-e80e-4897-ae5a-648994b33012%3Aaa237c979872af358a2696afb9fddeafb5a11e32/Rettleiing%20til%20radioamat%C3%B8rforskrifta%20V1_0.pdf#page=10",
      },
      {
        id: mozambicanCallsigns,
        title: "Mozambik · Dekret 19/2022, čl. 26. i tablica I",
        url: "https://archive.gazettes.africa/archive/mz/2022/mz-government-gazette-series-i-dated-2022-05-06-no-86.pdf#page=7",
      },
      {
        id: barbadosCallsigns,
        title: "Telecommunications Unit · amaterski priručnik Barbadosa, str. 5–6",
        url: "https://www.telecoms.gov.bb/Documents/Radio%20Amateur%20Handbook_2018%20Revision.pdf#page=5",
      },
      {
        id: barbadosVisitors,
        title: "Telecommunications Unit · posjetiteljske amaterske dozvole Barbadosa, str. 8",
        url: "https://www.telecoms.gov.bb/images/documents/Amateur%20Radio%20Operator%27s%20Licence%20Conditions.pdf#page=8",
      },
      {
        id: dutchCaribbeanCallsigns,
        title: "Rijksdienst Caribisch Nederland · pozivne oznake Bonairea, Sabe i Svetog Eustazija",
        url: "https://english.rijksdienstcn.com/economy--climate/rdi/applying-for-authorisation/amateur-radio-operators",
      },
      {
        id: curacaoCallsigns,
        title: "Curaçao · Landsbesluit radioamateurs, Dodatak 2",
        url: "https://gobiernu.cw/wp-content/uploads/2024/11/118-GT.-Landsbesluit-radioamateurs-2.pdf#page=20",
      },
      {
        id: dominicanCallsigns,
        title: "INDOTEL · amaterski propis 129-2023, čl. 20.–21. i 54.–57.",
        url: "https://indotel.gob.do/wp-content/uploads/2023/11/Res.-129-2023-reglamento-Radioaficionados-2023-1.pdf",
      },
      {
        id: dominicaCallsigns,
        title: "NTRC Dominika · amaterske pozivne oznake, str. 2",
        url: "https://ntrcdominica.dm/wp-content/uploads/2024/08/GUIDELINES-FOR-AMATEUR-RADIO-APPLICATIONSRev.pdf#page=2",
      },
      {
        id: saintLuciaCallsigns,
        title: "NTRC Sveta Lucija · amaterske pozivne oznake, odjeljak 15.1",
        url: "https://ntrc.lc/sites/default/files/2025-12/Amateur-Radio-Operations-In-Saint-Lucia.pdf#page=29",
      },
      {
        id: 'cu-mincom-77-2022',
        title: 'Kuba · Rezolucija 77/2022, čl. 89.',
        url: 'https://www.gacetaoficial.gob.cu/sites/default/files/goc-2023-ex33.pdf#page=20',
      },
      {
        id: 'ni-telcor-aa-14-98',
        title: 'TELCOR · pravilnik AA 14-98, čl. 22.',
        url: 'https://sajurin.enriquebolanos.org/docs/G-1999-02-15.pdf#page=7',
      },
      {
        id: 'ni-h7dx-operator',
        title: 'Dnevnik ekspedicije H7DX · Nikaragva, 2002.',
        url: 'https://www.qsl.net/dl7cm/nicaragua.htm',
      },
      {
        id: 'ni-cqww-2008-ht2n',
        title: 'CQ World Wide · rezultati za Nikaragvu, 2008.',
        url: 'https://cqww.com/results/2008_cq_ww_dx_ssb_results.pdf#page=18',
      },
      {
        id: trinidadCallsigns,
        title: "TATT · amaterske dodjele Trinidada i Tobaga, tablica 3",
        url: "https://tatt.org.tt/wp-content/uploads/2023/03/Framework-for-the-Authorisation-of-Amateur-Radio-Service-Version-2-08_09_2021.pdf",
      },
      {
        id: newZealandCallsigns,
        title: 'New Zealand RSM – pravila o radiooperatorskim svjedodžbama i pozivnim oznakama',
        url: 'https://www.rsm.govt.nz/assets/Uploads/documents/pibs/radio-operator-certificate-and-callsign-rules-pib-46.pdf',
        version: '2025-07',
      },
      {
        id: 'arrl-visiting',
        title: 'ARRL – amaterski rad u inozemstvu',
        url: 'https://www.arrl.org/select-countries-a-d',
      },
      {
        id: 'unicode',
        title: 'Unicode CLDR – lokalizirani nazivi država i područja',
        url: 'https://github.com/unicode-org/cldr-json/tree/48.2.0',
        version: cldrVersion,
        licenseUrl: 'https://www.unicode.org/license.txt',
        licenseNotice: unicodeNotice.replace(/\r\n/g, '\n').trim(),
      },
      {
        id: arrlPrefixHistory,
        title: 'ARRL · povijesne poveznice prefiksa',
        url: 'https://www.arrl.org/prefix-cross-references',
      },
      {
        id: canadaStandard,
        title: 'ISED RBR-4 · kanadski geografski prefiksi, Dodatak V',
        url: 'https://ised-isde.canada.ca/site/spectrum-management-telecommunications/en/licences-and-certificates/regulations-reference-rbr/rbr-4-standards-operation-radio-stations-amateur-radio-service',
      },
      {
        id: canadaEvents,
        title: 'ISED RIC-9 · kanadski prefiksi za posebne događaje, Tablica I',
        url: 'https://ised-isde.canada.ca/site/spectrum-management-telecommunications/en/licences-and-certificates/radiocom-information-circulars-ric/ric-9-call-sign-policy-and-special-event-prefixes',
      },
      {
        id: anatelAmateur,
        title: 'Anatel · Ato 3448, amaterske pozivne oznake, tablice II–V',
        url: 'https://informacoes.anatel.gov.br/legislacao/atos-de-requisitos-operacionais-de-outorga-e-licenciamento/2148-ato-3448-26',
        version: '2026-03-11',
      },
      {
        id: fccGuantanamo,
        title: 'FCC DA 04-95 · pozivne oznake za američku bazu u zaljevu Guantánamo',
        url: 'https://docs.fcc.gov/public/attachments/DA-04-95A1.pdf',
      },
      {
        id: 'ar-enacom-polar-suffix',
        title: 'ENACOM · Rezolucija 3635/2017, čl. 8.1 i tablica',
        url: 'https://www.enacom.gob.ar/multimedia/normativas/2017/res3635%20%28octubre%29.pdf#page=22',
      },
      {
        id: 'ar-gendarmeria-polar-stations-2024',
        title: 'Gendarmería Nacional · postaje Marambio i Esperanza u natjecanju 2024.',
        url: 'https://www.argentina.gob.ar/noticias/edicion-2024-del-concurso-nacional-de-radioaficionados-de-gendarmeria-nacional-comandante',
      },
      {
        id: 'ar-rca-polar-certificate',
        title: 'Radio Club Argentino · Certificado Antártico Argentino',
        url: 'https://www.lu4aa.org/wp/certificados/',
      },
      {
        id: 'us-fcc-polar-call-blocks',
        title: 'FCC DA 04-95 · antarktičke serije KC4, odjeljak 4 i bilješka 10',
        url: 'https://docs.fcc.gov/public/attachments/DA-04-95A1.pdf#page=2',
      },
      {
        id: 'cl-ce9-king-george-2006',
        title: 'Dnevnik operatora HB9BXE · CE9 na otoku King George',
        url: 'https://hb9bxe.ch/privat/',
      },
      {
        id: 'iota-south-shetland-an-010',
        title: 'Islands on the Air · Južni Shetlandski otoci, AN-010',
        url: 'https://www.iota-world.org/it/islands-on-the-air/iota-groups-islands/124.html',
      },
      {
        id: 'za-icasa-sanae',
        title: 'ICASA · propis o radiofrekvencijskom spektru, Prilog J',
        url: 'https://www.icasa.org.za/uploads/files/Radio-Frequency-Spectrum-Regulations-2015.pdf#page=96',
      },
      {
        id: fccAmateurFormats,
        title: 'FCC 10-189 · američki formati skupine A, bilješka 72',
        url: 'https://docs.fcc.gov/public/attachments/FCC-10-189A1.pdf#page=10',
      },
      {
        id: fccRegionalAssignment,
        title: '47 CFR § 97.3 · sustavi dodjele američkih amaterskih pozivnih oznaka',
        url: 'https://www.ecfr.gov/current/title-47/chapter-I/subchapter-D/part-97/subpart-A/section-97.3',
        notes: 'ITU OB 1350 navodi obrasce s brojevima 0–9. Pravila o pozivnoj oznaci na zahtjev propisana su u § 97.19.',
      },
      {
        id: 'arrl-kure',
        title: 'ARRL · atol Kure u popisu DXCC entiteta',
        url: 'https://www.arrl.org/news/midway-and-kure-islands-reinstated-as-dxcc-entities',
      },
    ],
    territories: makeTerritories(inventory, placeMappings, rows, placeInfo),
    rows,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [ctyPath, inventoryPath, noticePath, unicodePath, hrPath, enPath, outputPath] = process.argv.slice(2);
  if (!outputPath) {
    throw new Error('Usage: node scripts/import-callsign-worldwide.mjs cty.dat m49.html copyright.txt unicode-license.txt cldr-hr.json cldr-en.json OUTPUT.json');
  }
  const catalog = buildCatalog({
    ctyInput: readFileSync(ctyPath, 'utf8'),
    inventoryInput: readFileSync(inventoryPath, 'utf8'),
    noticeInput: readFileSync(noticePath, 'utf8'),
    placesInput: readFileSync(new URL('./callsign-worldwide-places.tsv', import.meta.url), 'utf8'),
    unicodeNotice: readFileSync(unicodePath, 'utf8'),
    cldrHr: readFileSync(hrPath, 'utf8'),
    cldrEn: readFileSync(enPath, 'utf8'),
  });
  writeFileSync(outputPath, JSON.stringify(catalog) + '\n');
}
