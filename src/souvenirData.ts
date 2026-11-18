/**
 * eLIB — LUXURY MINIATURE SOUVENIR COLLECTION
 * Data Model, Curatorial Metadata & Bookshelf Configuration
 * 
 * Designed to integrate seamlessly with the eLIB digital library environment:
 * Dark walnut shelves, deep emerald green surroundings, warm beige background,
 * and antique golden accents.
 */

export type SouvenirId =
  | 'brass-hourglass'
  | 'uzbek-ceramic-vase'
  | 'samarkand-registan'
  | 'astronomical-astrolabe'
  | 'terrestrial-globe'
  | 'uzbek-copper-teapot'
  | 'vintage-camera'
  | 'ink-bottle-quill';

export type SouvenirRarity = 'Heritages' | 'Royal Archive' | 'Masterpiece' | 'Imperial Relic';

export type SouvenirCategory =
  | 'Horology & Instruments'
  | 'Uzbek Craftsmanship'
  | 'Architectural Monument'
  | 'Cartography & Astronomy'
  | 'Literary & Archival';

export interface SouvenirMaterialSpec {
  name: string;
  hex: string;
  finish: string;
}

export interface SouvenirDimensions {
  heightCm: number;
  widthCm: number;
  depthCm: number;
  weightGrams: number;
  shelfFootprintPx: number;
  aspectRatio: string;
}

export interface SouvenirMetadata {
  id: SouvenirId;
  order: number;
  name: string;
  nameUz: string;
  subtitle: string;
  subtitleUz: string;
  era: string;
  origin: string;
  originUz: string;
  category: SouvenirCategory;
  rarity: SouvenirRarity;
  catalogNumber: string;
  shortLabelUz: string;
  description: string;
  descriptionUz: string;
  historicalNote: string;
  historicalNoteUz: string;
  craftsmanshipDetails: string[];
  materials: SouvenirMaterialSpec[];
  dimensions: SouvenirDimensions;
  primaryColor: string;
  accentColor: string;
  glowColor: string;
  interactiveHint: string;
  interactiveHintUz: string;
  shelfScale: number;
}

export const ELIB_PALETTE = {
  antiqueGold: '#D4AF37',
  burnishedGold: '#AA7C11',
  paleGoldHighlight: '#F7E7A9',
  darkBronze: '#4A3520',
  agedBronze: '#6E5233',
  copper: '#B87333',
  roseCopper: '#DA8A67',
  oxidizedPatina: '#2E6F65',
  deepEmerald: '#112A22',
  forestSurround: '#18392B',
  warmWalnut: '#3E2414',
  darkWalnutShadow: '#231208',
  polishedMahogany: '#5C3317',
  turquoiseCeramic: '#1CA9C9',
  cobaltMajolica: '#0F4C81',
  lapisLazuli: '#1A3C6E',
  agedIvory: '#F4ECD8',
  parchmentCream: '#E8DCC2',
  charcoalLeather: '#23201E',
} as const;

export const SOUVENIR_COLLECTION: SouvenirMetadata[] = [
  {
    id: 'brass-hourglass',
    order: 1,
    name: 'Imperial Brass Chronometer Hourglass',
    nameUz: 'Jez Qumsoat — Vaqt Posboni',
    subtitle: 'Hand-Blown Borosilicate & Gilded Turnings',
    subtitleUz: 'Qadimiy jez va billur shishali qumsoat',
    era: 'Late 18th Century (c. 1785)',
    origin: 'Bukhara & Nuremberg Guild Synthesis',
    originUz: 'Buxoro va Nyurnberg ustaxonalari',
    category: 'Horology & Instruments',
    rarity: 'Royal Archive',
    catalogNumber: 'ELIB-hor-001',
    shortLabelUz: 'Jez qumsoat',
    description:
      'An heirloom sixty-minute scholar’s sandglass framed by four fluted solid-brass balusters, stepped cornice plates with engraved compass-rose rosettes, and hand-blown twin ampoules filled with shimmering gold-dust quartz.',
    descriptionUz:
      'Naqshinkor jez ustunlar, o‘ymakor rozetkalar va billur kolbalardan iborat 60 daqiqalik kolleksion qumsoat. Ichidagi oltin zarrali qum o‘qish jarayonining har bir lahzasini ulug‘vorlik bilan o‘lchaydi.',
    historicalNote:
      'Historically placed on the lectura desks of royal librarians to measure silent manuscript study intervals without the mechanical ticking of escapement clocks.',
    historicalNoteUz:
      'Qadimiy kutubxonalarda mutolaa va xattotlik mashg‘ulotlari vaqtini sukunatni buzmasdan o‘lchash uchun xizmat qilgan.',
    craftsmanshipDetails: [
      'Four lathe-turned brass pillars with central torus rings',
      'Refractive double-ampoule hand-blown crystal with specular edge highlights',
      'Active cascading golden sand stream with conical accumulation mounds',
      'Chased geometric guilloché borders on hexagonal base and cap',
    ],
    materials: [
      { name: 'Antique Brass', hex: '#D4AF37', finish: 'Brushed Satin & Specular Gold' },
      { name: 'Dark Bronze', hex: '#4A3520', finish: 'Oil-Rubbed Patina' },
      { name: 'Crystal Glass', hex: '#E8F4F8', finish: 'High-Refraction Transparent' },
      { name: 'Auric Quartz Sand', hex: '#E5B84B', finish: 'Granular Shimmer' },
    ],
    dimensions: {
      heightCm: 16.5,
      widthCm: 8.8,
      depthCm: 8.8,
      weightGrams: 640,
      shelfFootprintPx: 112,
      aspectRatio: '160 / 220',
    },
    primaryColor: '#D4AF37',
    accentColor: '#F7E7A9',
    glowColor: 'rgba(212, 175, 55, 0.35)',
    interactiveHint: 'Click to inspect horological engravings or flip sand flow state',
    interactiveHintUz: 'Qum oqimini aylantirish va bezaklarni ko‘rish uchun bosing',
    shelfScale: 1.0,
  },
  {
    id: 'uzbek-ceramic-vase',
    order: 2,
    name: 'Rishtan & Samarkand Turquoise Majolica Amphora',
    nameUz: 'Moviy Sopoldan Ishlangan Naqshinkor Ko‘za',
    subtitle: 'Ishkor Glaze with Cobalt Islimi Arabesques',
    subtitleUz: 'Rishton va Samarqand kulolchilik maktabi durdonasi',
    era: '19th Century Silk Road Revival',
    origin: 'Rishtan, Fergana Valley, Uzbekistan',
    originUz: 'Rishton, Farg‘ona vodiysi, O‘zbekiston',
    category: 'Uzbek Craftsmanship',
    rarity: 'Masterpiece',
    catalogNumber: 'ELIB-uzb-002',
    shortLabelUz: 'Moviy sopol ko‘za',
    description:
      'A classic high-shouldered Uzbek ceramic vessel glazed in natural mineral ishkor turquoise, richly hand-painted with concentric bands of cobalt blue, aged ivory, and gold-leaf badam (almond) and islimi floral tendrils.',
    descriptionUz:
      'Tabiiy ishkor sirli firuza va lojuvard bo‘yoqlarda qo‘lda chizilgan islimiy hamda bodom gulli nafis sopol ko‘za. Farg‘ona kulolchilik an’analarining yuksak namunasi.',
    historicalNote:
      'Crafted using wild soda-ash plant glaze unique to the Fergana Valley, giving the vessel its luminous deep-water turquoise sheen that never fades over centuries.',
    historicalNoteUz:
      'Farg‘ona vodiysining tabiiy giyohlaridan olinadigan "ishkor" siri asrlar osha o‘zining jozibali firuza jilosini yo‘qotmaydi.',
    craftsmanshipDetails: [
      'Multi-tiered mandala medallions and geometric girih collar bands',
      'Twin scrolled terracotta-and-gold handles flanking a flared lip',
      'High-gloss vitrified ceramic specular reflection curve',
      'Hand-gilded foot ring resting on dark walnut base pad',
    ],
    materials: [
      { name: 'Ishkor Turquoise', hex: '#1CA9C9', finish: 'Vitrified High-Gloss Glaze' },
      { name: 'Lapis Cobalt', hex: '#0F4C81', finish: 'Underglaze Mineral Pigment' },
      { name: 'Aged Ivory', hex: '#F4ECD8', finish: 'Engobe Slip Inlay' },
      { name: 'Kundal Gold Leaf', hex: '#D4AF37', finish: 'Overglaze Lustre' },
    ],
    dimensions: {
      heightCm: 18.2,
      widthCm: 11.4,
      depthCm: 11.4,
      weightGrams: 790,
      shelfFootprintPx: 120,
      aspectRatio: '160 / 220',
    },
    primaryColor: '#1CA9C9',
    accentColor: '#0F4C81',
    glowColor: 'rgba(28, 169, 201, 0.35)',
    interactiveHint: 'Inspect multi-band Rishtan floral motifs and mineral glaze luster',
    interactiveHintUz: 'Rishton islimiy naqshlari va sopol jilosini yaqindan ko‘ring',
    shelfScale: 1.02,
  },
  {
    id: 'samarkand-registan',
    order: 3,
    name: 'Samarkand Registan Architectural Reliquary',
    nameUz: 'Samarqand Registon Majmuasi Miniatyurasi',
    subtitle: 'Timurid Ribbed Turquoise Domes & Mosaic Pishtaq',
    subtitleUz: 'Moviy gumbazli va koshinkor peshtoqli me’moriy maket',
    era: '15th–17th Century Timurid Renaissance',
    origin: 'Samarkand, Uzbekistan',
    originUz: 'Samarqand, O‘zbekiston',
    category: 'Architectural Monument',
    rarity: 'Imperial Relic',
    catalogNumber: 'ELIB-arc-003',
    shortLabelUz: 'Registon maketi',
    description:
      'An extraordinary museum-grade architectural miniature capturing the grand pishtaq arch, twin flanking minarets with muqarnas balconies, and deeply fluted azure domes of the Registan ensemble on a beveled walnut plinth.',
    descriptionUz:
      'Ulug‘bek, Sherdor va Tillakori madrasalarining muhtasham ruhi mujassam bo‘lgan Registon ansambli miniatyurasi. Qovurg‘ali firuza gumbazlar, muqarnasli minoralar va tilla suvi yuritilgan koshinlar bilan bezatilgan.',
    historicalNote:
      'Registan Square stood as the intellectual crossroads of the Silk Road where astronomers, mathematicians, and poets gathered under domes mirroring the celestial vault.',
    historicalNoteUz:
      'Buyuk Ipak yo‘lining ilm-fan va ma’rifat markazi bo‘lgan Registon maydoni Sharq uyg‘onish davrining eng ulug‘vor ramzidir.',
    craftsmanshipDetails: [
      'Pointed Timurid iwan arch with miniature geometric kashi mosaic spandrels',
      'Fluted melon-shaped turquoise dome with hammered gold finial (alem)',
      'Twin brick-banded minarets with epigraphic Kufic collar bands',
      'Stepped dark walnut plinth with recessed brass nameplate',
    ],
    materials: [
      { name: 'Samarkand Azure', hex: '#189AB4', finish: 'Glazed Terracotta Tile' },
      { name: 'Tilla-Kori Gold', hex: '#D4AF37', finish: 'Gilded Mosaic Leaf' },
      { name: 'Baked Ochre Brick', hex: '#C69C6D', finish: 'Carved Sandstone & Terracotta' },
      { name: 'Royal Walnut', hex: '#3E2414', finish: 'Hand-Rubbed Plinth' },
    ],
    dimensions: {
      heightCm: 17.0,
      widthCm: 15.5,
      depthCm: 10.2,
      weightGrams: 1120,
      shelfFootprintPx: 142,
      aspectRatio: '180 / 220',
    },
    primaryColor: '#189AB4',
    accentColor: '#D4AF37',
    glowColor: 'rgba(24, 154, 180, 0.38)',
    interactiveHint: 'Examine the Timurid mosaic arch, fluted domes, and twin minarets',
    interactiveHintUz: 'Temuriylar davri koshinlari va firuza gumbazlarni ko‘zdan kechiring',
    shelfScale: 1.05,
  },
  {
    id: 'astronomical-astrolabe',
    order: 4,
    name: 'Ulugh Beg Observatory Brass Astrolabe',
    nameUz: 'Ulug‘bek Rasadxonasi Usturlobi',
    subtitle: 'Planispheric Celestial Rete & Engraved Mater',
    subtitleUz: 'Yulduzlar xaritasi tushirilgan qadimiy falakiyot asbobi',
    era: '15th Century (Samarkand Golden Age)',
    origin: 'Samarkand Astronomical School',
    originUz: 'Samarqand falakiyot maktabi',
    category: 'Cartography & Astronomy',
    rarity: 'Imperial Relic',
    catalogNumber: 'ELIB-ast-004',
    shortLabelUz: 'Qadimiy usturlob',
    description:
      'A precision-engraved brass planispheric astrolabe featuring a pierced zodiac rete ring, altitude almucantar grid lines, rotating alidade sight rule, and flame-shaped star pointers mounted on an ebony-and-walnut pedestal.',
    descriptionUz:
      'Mirzo Ulug‘bek rasadxonasi an’analariga xos tarzda ishlangan jez usturlob. Burjlar halqasi, darajalangan gardish va yulduz ko‘rsatkichlari o‘ta nozik zargarlik aniqligida o‘yilgan.',
    historicalNote:
      'Inspired by the monumental instruments used by Mirzo Ulugh Beg and Ali Qushji in Samarkand to compile the Zij-i-Sultani star catalog of 1,018 stars.',
    historicalNoteUz:
      'Samarqandda "Ziji Ko‘ragoniy" yulduzlar jadvalini tuzishda qo‘llanilgan falakiyot asboblaridan ilhomlanib yaratilgan.',
    craftsmanshipDetails: [
      'Pierced openwork rete with ecliptic circle and curved dagger star pointers',
      '360-degree graduated brass limb with engraved degree ticks',
      'Pivoting sighting alidade with central cabochon emerald-glass pin',
      'Ornate throne (kursi) suspension shackle and turned wooden cradle',
    ],
    materials: [
      { name: 'Engraved Brass', hex: '#D4AF37', finish: 'precision-etched metallic' },
      { name: 'Dark Bronze Core', hex: '#4A3520', finish: 'Recessed Antiqued Ink' },
      { name: 'Copper Ecliptic', hex: '#B87333', finish: 'Polished Warm Alloy' },
      { name: 'Deep Emerald Cabochon', hex: '#18392B', finish: 'Faceted Jewel Center' },
    ],
    dimensions: {
      heightCm: 17.8,
      widthCm: 12.2,
      depthCm: 7.5,
      weightGrams: 710,
      shelfFootprintPx: 124,
      aspectRatio: '160 / 220',
    },
    primaryColor: '#D4AF37',
    accentColor: '#B87333',
    glowColor: 'rgba(212, 175, 55, 0.36)',
    interactiveHint: 'Inspect rotating celestial rete rings and 360° degree markings',
    interactiveHintUz: 'Falakiyot halqalari va daraja belgilarini aylantirib ko‘ring',
    shelfScale: 1.02,
  },
  {
    id: 'terrestrial-globe',
    order: 5,
    name: 'Cartographer’s Old-World Terrestrial Globe',
    nameUz: 'Qadimiy Xaritashunos Globusi',
    subtitle: 'Parchment Gores, Brass Meridian & Turned Walnut Stand',
    subtitleUz: 'Pergament xarita, jez meridian va yong‘oq yog‘ochli taglik',
    era: '17th Century Age of Exploration',
    origin: 'Venice & Amsterdam Cartographic Guilds',
    originUz: 'Venetsiya va Amsterdam xaritashunoslik maktabi',
    category: 'Cartography & Astronomy',
    rarity: 'Royal Archive',
    catalogNumber: 'ELIB-geo-005',
    shortLabelUz: 'Qadimiy globus',
    description:
      'A warm sepia-and-ivory terrestrial sphere with hand-tinted continents, Silk Road trade routes, compass loxodromes, a calibrated brass half-meridian arc, and a horizon ring supported by a three-tiered walnut pedestal.',
    descriptionUz:
      'Sarg‘ish pergament rangidagi qadimiy dunyo globusi. Qit’alar konturi, Buyuk Ipak yo‘li yo‘nalishlari, darajalangan jez meridian yoyi va nafis yong‘oq yog‘ochidan ishlangan taglikka ega.',
    historicalNote:
      'Library globes were traditionally displayed in pairs—terrestrial and celestial—symbolizing the scholar’s mastery over earthly geography and heavenly philosophy.',
    historicalNoteUz:
      'Mumtoz kutubxonalarda globus ilm ahlining dunyo geografiyasi va koinot sirlariga bo‘lgan qiziqishini ifodalovchi asosiy timsol hisoblangan.',
    craftsmanshipDetails: [
      'Spherical 3D shading with latitude/longitude graticule and ecliptic path',
      'Hand-drawn Eurasian and African landmass silhouettes with terracotta tint',
      'Graduated brass meridian arc tilted at 23.5° axial inclination',
      'Turned walnut wood pedestal with antique gold horizon ring mounts',
    ],
    materials: [
      { name: 'Aged Ivory Parchment', hex: '#F4ECD8', finish: 'Varnished Map Gores' },
      { name: 'Warm Walnut Wood', hex: '#3E2414', finish: 'French-Polished Timber' },
      { name: 'Antique Gold Brass', hex: '#D4AF37', finish: 'Engraved Meridian Arc' },
      { name: 'Verdigris Ocean Tint', hex: '#2E6F65', finish: 'Muted Patina Cartography' },
    ],
    dimensions: {
      heightCm: 18.5,
      widthCm: 13.0,
      depthCm: 13.0,
      weightGrams: 820,
      shelfFootprintPx: 128,
      aspectRatio: '160 / 220',
    },
    primaryColor: '#E8DCC2',
    accentColor: '#3E2414',
    glowColor: 'rgba(244, 236, 216, 0.32)',
    interactiveHint: 'Explore Silk Road cartography, loxodrome lines, and brass meridian',
    interactiveHintUz: 'Qadimiy xaritalar va jez meridian halqasini ko‘zdan kechiring',
    shelfScale: 1.03,
  },
  {
    id: 'uzbek-copper-teapot',
    order: 6,
    name: 'Bukhara Chased Copper Choydish (Aftoba)',
    nameUz: 'Buxoro Kandakorlik Mis Choydishi (Oftoba)',
    subtitle: 'Hand-Hammered Red Copper with Turquoise Cabochons',
    subtitleUz: 'Qo‘lda o‘yilgan naqshlar va firuza ko‘zli mis choydish',
    era: '19th Century Bukhara Emirate',
    origin: 'Bukhara Copper Bazaar (Misgarlik), Uzbekistan',
    originUz: 'Buxoro misgarlik bozori, O‘zbekiston',
    category: 'Uzbek Craftsmanship',
    rarity: 'Masterpiece',
    catalogNumber: 'ELIB-uzb-006',
    shortLabelUz: 'Mis choydish',
    description:
      'A slender, pear-bodied Bukhara copper ewer featuring an S-curved dragon-neck spout, hinged dome lid with tall finial, scrolled handle, and deep kandakori floral chasing inlaid with turquoise cabochon jewels.',
    descriptionUz:
      'Buxoro kandakorlik san’atining nozik namunasi bo‘lgan mis choydish. Qabariq islimiy o‘ymakor naqshlar, egik jo‘mrak, qubbali qopqoq va firuza toshli bezaklar bilan boyitilgan.',
    historicalNote:
      'Known in Uzbekistan as a choydish or qumgon, these intricately chased copper vessels accompanied scholars during late-night poetry salons (mashrab) and philosophical debates.',
    historicalNoteUz:
      'Buxoro va Xiva misgarlari tomonidan zarb qilingan bunday choydishlar shoirlar va olimlarning tungi suhbatlari hamda mutolaa kechalarining doimiy hamrohi bo‘lgan.',
    craftsmanshipDetails: [
      'Deeply embossed teardrop medallion on the body with floral arabesques',
      'Warm rose-copper to dark-bronze metallic cylindrical shading',
      'Turquoise mineral cabochons set into brass bezel mounts',
      'Flared scalloped foot ring and articulated S-scroll handle',
    ],
    materials: [
      { name: 'Hammered Red Copper', hex: '#B87333', finish: 'Hand-Chased Kandakori' },
      { name: 'Rose Copper Highlight', hex: '#DA8A67', finish: 'Polished Specular Ridge' },
      { name: 'Dark Bronze Recess', hex: '#4A3520', finish: 'Oxidized Chasing Relief' },
      { name: 'Turquoise Inlay', hex: '#1CA9C9', finish: 'Polished Cabochon Stone' },
    ],
    dimensions: {
      heightCm: 17.5,
      widthCm: 12.6,
      depthCm: 8.4,
      weightGrams: 680,
      shelfFootprintPx: 122,
      aspectRatio: '160 / 220',
    },
    primaryColor: '#B87333',
    accentColor: '#1CA9C9',
    glowColor: 'rgba(184, 115, 51, 0.36)',
    interactiveHint: 'Inspect Bukhara kandakori copper chasing and turquoise stone inlays',
    interactiveHintUz: 'Buxoro kandakorlik o‘yma naqshlari va firuza ko‘zlarini ko‘ring',
    shelfScale: 1.0,
  },
  {
    id: 'vintage-camera',
    order: 7,
    name: 'Grand Tour Brass & Mahogany Rangefinder Camera',
    nameUz: 'Vintaj Mexanik Fotoapparat',
    subtitle: 'Multi-Coated Emerald Glass Optic & Morocco Leather',
    subtitleUz: 'Jez korpus, zumrad linza va charm qoplamali kamera',
    era: 'Early 20th Century (c. 1928)',
    origin: 'Wetzlar & Dresden Optical Works',
    originUz: 'Vetslar va Drezden optika ustaxonalari',
    category: 'Horology & Instruments',
    rarity: 'Heritages',
    catalogNumber: 'ELIB-opt-007',
    shortLabelUz: 'Vintaj fotoapparat',
    description:
      'A precision mechanical rangefinder camera wrapped in pebbled dark-emerald and charcoal Morocco leather, crowned with a champagne-brass top plate, knurled shutter speed dials, and a multi-layered emerald-and-amber coated glass lens.',
    descriptionUz:
      'Qora-zumrad charm bilan qoplangan, ustki qismi jezdan ishlangan klassik mexanik fotoapparat. Ko‘p qavatli optik linzasi va tishli mexanik g‘ildirakchalari haqiqiy retro muhandislik ruhini beradi.',
    historicalNote:
      'Used by early 20th-century orientalists, archaeologists, and bibliophiles to document rare Central Asian manuscripts and architectural inscriptions.',
    historicalNoteUz:
      'XX asr boshlarida nodir qo‘lyozmalar va tarixiy obidalarni ilk bor suratga muhrlagan tadqiqotchilarning sevimli optik uskunasi.',
    craftsmanshipDetails: [
      'Seven-layer concentric optical lens barrel with aperture f-stop engravings',
      'Emerald and cyan anti-reflective glass coating flares on the front element',
      'Knurled brass film-advance wheel, rewind crank, and twin viewfinder windows',
      'Fine cross-hatched Morocco leatherette body with walnut base trim',
    ],
    materials: [
      { name: 'Pebbled Morocco Leather', hex: '#1E2420', finish: 'Cross-Grain Embossed' },
      { name: 'Champagne Brass', hex: '#D4AF37', finish: 'Machined & Knurled' },
      { name: 'Emerald Optical Glass', hex: '#1CA9C9', finish: 'Multi-Coated Refractive' },
      { name: 'Dark Bronze Barrel', hex: '#4A3520', finish: 'Anodized Helical Mount' },
    ],
    dimensions: {
      heightCm: 11.2,
      widthCm: 14.8,
      depthCm: 9.0,
      weightGrams: 750,
      shelfFootprintPx: 126,
      aspectRatio: '160 / 220',
    },
    primaryColor: '#4A3520',
    accentColor: '#1CA9C9',
    glowColor: 'rgba(28, 169, 201, 0.30)',
    interactiveHint: 'Trigger mechanical shutter reflection and inspect f-stop lens rings',
    interactiveHintUz: 'Ob’ektiv linzasi va mexanik tugmachalarni sinab ko‘ring',
    shelfScale: 0.98,
  },
  {
    id: 'ink-bottle-quill',
    order: 8,
    name: 'Calligrapher’s Cut-Crystal Inkwell & Gilded Swan Quill',
    nameUz: 'Xattot Siyohdoni va Tilla Patli Qalam',
    subtitle: 'Emerald Glass Reservoir, Brass Collar & Ivory Feather',
    subtitleUz: 'Qirrali billur siyohdon va oltin uchli pat qalam',
    era: '16th–18th Century Scriptorium Tradition',
    origin: 'Herat & Bukhara Calligraphic Guilds',
    originUz: 'Hirot va Buxoro xattotlik maktabi',
    category: 'Literary & Archival',
    rarity: 'Royal Archive',
    catalogNumber: 'ELIB-lit-008',
    shortLabelUz: 'Siyohdon va pat qalam',
    description:
      'An octagonal faceted crystal ink bottle filled with deep emerald-black gall ink, fitted with a chased antique-brass collar, wax-sealed parchment scroll tag, and a sweeping aged-ivory feather quill tipped with an engraved gold nib.',
    descriptionUz:
      'Sakkiz qirrali billur shishadan yasalgan, zumrad-qora siyohga to‘la siyohdon hamda oltin pero o‘rnatilgan nafis oq-fil suyagi rangidagi pat qalam. Qo‘lyozma va mutolaa madaniyatining abadiy ramzi.',
    historicalNote:
      'In classical Eastern and European libraries alike, the inkwell and reed or feather quill stood beside prized folios for marginalia annotations and poetic compositions.',
    historicalNoteUz:
      'Mutafakkirlar va xattotlar nodir asarlar hoshiyasiga hikmatli bitiklar yozishda aynan shunday billur siyohdon va nafis qalamdan foydalanganlar.',
    craftsmanshipDetails: [
      'Octagonal cut-glass prism facets showing internal emerald-midnight ink meniscus',
      'Repoussé brass neck collar with hinged scalloped cap',
      'Sweeping multi-barb aged-ivory and gold-dusted plume with split calligraphy nib',
      'Walnut pen-rest tray with crimson-and-gold wax seal medallion',
    ],
    materials: [
      { name: 'Aged Ivory Plume', hex: '#F4ECD8', finish: 'Silky Barbed Vane' },
      { name: 'Emerald Cut Glass', hex: '#18392B', finish: 'Faceted Crystal Refraction' },
      { name: 'Antique Gold Nib', hex: '#D4AF37', finish: 'Split Iridium-Tipped Brass' },
      { name: 'Warm Walnut Tray', hex: '#3E2414', finish: 'Beveled Desk Stand' },
    ],
    dimensions: {
      heightCm: 18.8,
      widthCm: 13.5,
      depthCm: 9.2,
      weightGrams: 520,
      shelfFootprintPx: 124,
      aspectRatio: '160 / 220',
    },
    primaryColor: '#F4ECD8',
    accentColor: '#D4AF37',
    glowColor: 'rgba(212, 175, 55, 0.34)',
    interactiveHint: 'Inspect cut-glass ink refraction and fine feather barbs',
    interactiveHintUz: 'Billur siyohdon qirralari va pat qalam uchini ko‘zdan kechiring',
    shelfScale: 1.02,
  },
];

export const SOUVENIR_MAP: Record<SouvenirId, SouvenirMetadata> = SOUVENIR_COLLECTION.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SouvenirId, SouvenirMetadata>
);