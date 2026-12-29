import { LivestockKind } from './types';

export interface CareGuide {
  dailyTips: string[];
  healthSchedule: { when: string; task: string }[];
  revenueIdeas: string[];
}

// Zambian-context husbandry guidance per animal type.
export const CARE_GUIDES: Record<LivestockKind, CareGuide> = {
  'broilers': {
    dailyTips: [
      'Clean water at all times — flush drinkers twice a day in the heat.',
      'Feed ad-lib; push feed at 4–6 PM when it cools to drive intake.',
      'Walk the house at least twice daily; remove dead birds immediately.',
      'Check litter is dry and friable — cake and wet patches breed disease.',
      'Night temperature check: chicks huddling = too cold, panting = too hot.',
    ],
    healthSchedule: [
      { when: 'Day 7', task: 'Newcastle + IB vaccine (eye drop or drinking water)' },
      { when: 'Day 12–14', task: 'Gumboro (IBD) vaccine' },
      { when: 'Day 18', task: 'Newcastle booster' },
      { when: 'Day 10 & 25', task: 'Anti-coccidial (Toltrazuril/Amprolium) if not in feed' },
      { when: 'Weekly', task: 'Weigh a 20-bird sample; compare to target weight' },
    ],
    revenueIdeas: [
      'Sell dressed at K65–70/kg vs K38–42/kg live — ~75% yield lifts margin sharply.',
      'Pre-sell 70% of the batch on WhatsApp before slaughter day.',
      'Bundle with offal/feet packs for butcheries and caterers.',
    ],
  },
  'free-range': {
    dailyTips: [
      'Rotate the run so birds always have fresh ground — cuts worms and feed cost.',
      'Supplement scavenging with layer mash or kitchen scraps morning and evening.',
      'Lock up at dusk against predators; count every bird in.',
      'Provide shade, dust-bath area, and clean water points.',
    ],
    healthSchedule: [
      { when: 'Day 1 / on arrival', task: 'Newcastle (I-2 thermostable) — critical in Zambia' },
      { when: 'Every 3 months', task: 'Newcastle booster (I-2)' },
      { when: 'Monthly', task: 'Deworm; check for external parasites (lice/mites)' },
      { when: 'As needed', task: 'Fowl pox vaccine in outbreak areas' },
    ],
    revenueIdeas: [
      'Village/free-range birds fetch a premium — market as natural, slow-grown.',
      'Sell eggs separately; free-range eggs command higher prices.',
      'Supply restaurants wanting "road runner" chicken on the menu.',
    ],
  },
  'layers': {
    dailyTips: [
      'Collect eggs 2–3 times a day; keep nests clean and bedded.',
      'Layer feed with 16–18% protein + calcium (shell grit) for strong shells.',
      '14–16 hours light a day sustains lay — add lighting in winter.',
      'Watch for drops in lay — a sign of stress, heat, or disease.',
    ],
    healthSchedule: [
      { when: 'Point of lay', task: 'Ensure Newcastle, IB, and EDS vaccines are up to date' },
      { when: 'Every 8–10 weeks', task: 'Newcastle booster' },
      { when: 'Monthly', task: 'Deworm; check body condition and vent health' },
    ],
    revenueIdeas: [
      'Sell eggs by the tray (crate of 30) to shops and households on a standing order.',
      'Spent hens sell as pot/soup birds at end of lay.',
    ],
  },
  'quails': {
    dailyTips: [
      'Keep housing draft-free and secure — quails startle and pile easily.',
      '24–26% protein starter; they eat little but need it rich.',
      'Clean water in shallow or nipple drinkers so chicks do not drown.',
      'Collect eggs daily; quail lay best with 14–16 hours light.',
    ],
    healthSchedule: [
      { when: 'Ongoing', task: 'Biosecurity first — quails rarely vaccinated; keep stress low' },
      { when: 'Weekly', task: 'Check for ulcerative enteritis signs; keep litter dry' },
      { when: 'Monthly', task: 'Review stocking density — overcrowding causes losses' },
    ],
    revenueIdeas: [
      'Quail eggs sell at a premium to health-conscious buyers and restaurants.',
      'Fast cycle (lay from ~6 weeks) means quick cash turnover.',
      'Sell live breeding stock to other starters.',
    ],
  },
  'ducks': {
    dailyTips: [
      'Provide water deep enough to dip heads and clean nostrils.',
      'Ducks are hardy — but keep bedding dry to avoid foot problems.',
      'Feed waterfowl/poultry ration; they forage well on greens and snails.',
      'Secure against predators at night.',
    ],
    healthSchedule: [
      { when: 'Young', task: 'Duck viral hepatitis / plague vaccine where available' },
      { when: 'Monthly', task: 'Deworm; check webbing and legs for injury' },
    ],
    revenueIdeas: [
      'Duck meat and eggs serve a niche market — target specialty restaurants.',
      'Ducks need less medication than chickens — lower input cost story.',
    ],
  },
  'rabbits': {
    dailyTips: [
      'Fresh water and roughage (hay/greens) daily; introduce new greens slowly.',
      'Keep hutches dry, shaded, and well-ventilated — heat kills rabbits.',
      'Handle gently; check ears, eyes, teeth, and nails weekly.',
      'Separate bucks; a doe can rebreed days after kindling if you plan it.',
    ],
    healthSchedule: [
      { when: 'Ongoing', task: 'Prevent coccidiosis — clean hutches, avoid wet feed' },
      { when: 'Monthly', task: 'Check for ear mites, sore hocks, overgrown teeth' },
      { when: 'Per doe', task: 'Palpate for pregnancy ~10–14 days after mating; nest box day 28' },
    ],
    revenueIdeas: [
      'Rabbit meat is lean and high-value — sell to health and fitness buyers.',
      'Breeding stock sells well; a doe can produce 25–40 kits a year.',
      'Manure is premium garden fertiliser — sell by the bag.',
    ],
  },
  'pigs': {
    dailyTips: [
      'Clean water constantly; pigs drink a lot, more in heat.',
      'Wallow or shade is essential — pigs cannot sweat.',
      'Feed by stage: creep, grower, then finisher; avoid sudden feed changes.',
      'Keep pens dry and muck out daily to control smell and disease.',
    ],
    healthSchedule: [
      { when: 'Piglets day 1–3', task: 'Iron injection (prevents anaemia)' },
      { when: 'Weaning', task: 'Deworm; vaccinate per vet (erysipelas, etc.)' },
      { when: 'Sows: pre-farrow', task: 'Deworm & move to clean farrowing pen ~1 week before' },
      { when: 'Gestation', task: 'Sow gestation ~114 days (3 months, 3 weeks, 3 days) — mark the date' },
      { when: 'Quarterly', task: 'Deworm whole herd; check for mange' },
    ],
    revenueIdeas: [
      'Sell weaners for quick cash, or finish to pork weight for more margin.',
      'A productive sow gives 2 litters a year — plan farrowing around demand (festive season).',
      'Supply butcheries and hog-roast/events; cure or make sausages for added value.',
    ],
  },
  'goats': {
    dailyTips: [
      'Browse + clean water daily; goats prefer shrubs to grass.',
      'Keep housing dry and raised — goats hate damp, which causes foot rot.',
      'Check body condition weekly; trim hooves regularly.',
      'Provide mineral lick (especially copper, which goats need).',
    ],
    healthSchedule: [
      { when: 'Monthly', task: 'Deworm (rotate drugs); check eyelid colour for anaemia (FAMACHA)' },
      { when: 'Annually', task: 'CDT / pulpy kidney and anthrax vaccines where relevant' },
      { when: 'Does: gestation', task: 'Goat gestation ~150 days — mark kidding date; extra feed last 6 weeks' },
    ],
    revenueIdeas: [
      'Goat meat demand peaks at festive and ceremony seasons — time sales.',
      'Sell breeding bucks/does; good genetics command a premium.',
      'Milk and manure are extra income streams.',
    ],
  },
  'cattle': {
    dailyTips: [
      'Plenty of clean water (30–50 L/day) and grazing or quality fodder.',
      'Rotate pasture; provide salt/mineral lick.',
      'Observe for lameness, eye discharge, and cud-chewing daily.',
      'Keep a crush/handling area for safe treatment.',
    ],
    healthSchedule: [
      { when: 'Weekly (ECF areas)', task: 'Tick control — dip or spray against East Coast Fever' },
      { when: 'Annually', task: 'FMD, anthrax, blackleg, CBPP vaccines per region' },
      { when: 'Quarterly', task: 'Deworm; body condition score' },
      { when: 'Cows: gestation', task: 'Gestation ~283 days (9 months) — mark calving date' },
    ],
    revenueIdeas: [
      'Beef, breeding stock, and draught power all sell.',
      'Dairy cows give daily milk income if you have a market.',
      'Manure and biogas potential for the wider farm.',
    ],
  },
  'sheep': {
    dailyTips: [
      'Grazing + clean water; sheep do well on grass goats ignore.',
      'Keep dry housing; watch for foot rot in wet conditions.',
      'Mineral lick and body-condition checks weekly.',
    ],
    healthSchedule: [
      { when: 'Monthly', task: 'Deworm; FAMACHA check for anaemia' },
      { when: 'Annually', task: 'Pulpy kidney / clostridial vaccines' },
      { when: 'Ewes: gestation', task: 'Gestation ~147 days — mark lambing date' },
    ],
    revenueIdeas: [
      'Mutton for festive and ceremony markets.',
      'Sell breeding rams and ewes.',
    ],
  },
  'other': {
    dailyTips: [
      'Clean water and appropriate feed daily.',
      'Secure, dry, well-ventilated housing.',
      'Observe daily and record anything unusual.',
    ],
    healthSchedule: [
      { when: 'Regular', task: 'Follow a vet-advised vaccination and deworming schedule' },
    ],
    revenueIdeas: [
      'Identify your highest-value market and sell direct to cut out middlemen.',
    ],
  },
};

export interface CropGuide {
  tips: string[];
  revenueIdeas: string[];
}

// Keyed by lowercase crop name; falls back to a generic guide.
export const CROP_GUIDES: Record<string, CropGuide> = {
  maize: {
    tips: [
      'Plant with first reliable rains; basal fertiliser (D-compound) at planting.',
      'Top-dress with Urea at knee-height (~4–6 weeks).',
      'Scout for fall armyworm weekly — act early.',
      'Weed within the first 6 weeks — this is where yield is won or lost.',
    ],
    revenueIdeas: [
      'Sell green maize early for cash, or dry grain for better storage price.',
      'Hold grain past harvest glut to sell when prices rise.',
      'Value-add: mealie-meal milling for local sale.',
    ],
  },
  sunflower: {
    tips: [
      'Drought-tolerant — good for lighter rains; needs well-drained soil.',
      'Low input: modest fertiliser, keep weed-free early.',
      'Harvest when backs of heads turn yellow-brown.',
    ],
    revenueIdeas: [
      'Press for cooking oil — strong local demand and good margin.',
      'Seedcake by-product sells as animal feed — feed your own stock too.',
    ],
  },
  groundnuts: {
    tips: [
      'Needs loose, sandy soil; inoculate seed if possible.',
      'Keep weed-free early; do not disturb pegging stage.',
      'Lift when inner shells show dark veining — do not over-dry in field.',
    ],
    revenueIdeas: [
      'Sell shelled, or value-add into peanut butter for much higher margin.',
      'Haulms (tops) are quality livestock fodder.',
    ],
  },
  cassava: {
    tips: [
      'Very drought-hardy; plant healthy stem cuttings at an angle.',
      'Weed for the first 3–4 months until canopy closes.',
      'Can stay in ground as a food/cash reserve and harvested as needed.',
    ],
    revenueIdeas: [
      'Sell fresh tubers, or process into flour/chips for longer shelf life.',
      'Leaves are edible and sell as a vegetable.',
    ],
  },
  okra: {
    tips: [
      'Warm-season, fast crop; harvest pods young (5–8 cm) every 1–2 days.',
      'Pick continuously — leaving pods on the plant stops new ones forming.',
      'Water in dry spells for tender pods; mulch to hold moisture.',
    ],
    revenueIdeas: [
      'High-turnover fresh vegetable — supply markets and restaurants regularly.',
      'Stagger plantings for continuous harvest and steady income.',
    ],
  },
};

export function getCropGuide(crop: string): CropGuide {
  const key = crop.trim().toLowerCase();
  return (
    CROP_GUIDES[key] || {
      tips: [
        'Match planting to the season and your soil.',
        'Keep weed-free in the early weeks and water through dry spells.',
        'Scout weekly for pests and disease; act early.',
      ],
      revenueIdeas: [
        'Sell direct to markets or restaurants to capture more margin.',
        'Consider simple value-addition (drying, processing) for a better price.',
      ],
    }
  );
}
