/**
 * Every word the app shows, in both languages, and how each language writes dates.
 * The predictions have their own files because they are long.
 */

import predictionsEn from './predictions-en.js';
import predictionsSi from './predictions-si.js';

const en = {
  appName: 'Irahanda',
  birthDetails: 'Birth details',
  name: 'Name (optional)',
  date: 'Date of birth',
  time: 'Time of birth',
  place: 'Place of birth',
  placeHint: 'Type a town or village and choose it from the list.',
  noPlaces: 'No match. Try the nearest larger town.',
  draw: 'Draw chart',
  welcome: 'Enter the birth details to draw the chart.',
  savePdf: 'Save as PDF',
  saved: 'Saved',
  saveFailed: 'The PDF could not be saved. Try another folder.',
  untitled: 'Birth chart',
  sections: ['Charts', 'Predictions', 'Planets', 'Dashas'],
  change: 'Change the birth details',

  about: 'About and privacy',
  madeBy: 'Irahanda is made by Rajith Lochana (ShiftKey).',
  privacy: 'Privacy policy: Irahanda works without the internet, and nothing you type is sent anywhere. The birth details are saved only in the PDFs that you make. The app remembers only the language you chose.',
  sources: 'Places: GeoNames, CC BY 4.0. Planet positions: Astronomy Engine by Don Cross. Font: Yaldevi by The Yaldevi Project Authors.',

  lagna: 'Lagna',
  moonSign: 'Moon sign',
  nakshatra: 'Nakshatra',
  pada: 'Pada',
  currentDasha: 'Current dasha',
  until: (date) => `until ${date}`,
  rashiChart: 'Rashi chart',
  navamsaChart: 'Navamsa chart',

  planetPositions: 'Planet positions',
  planet: 'Planet',
  sign: 'Sign',
  position: 'Position',
  house: 'House',
  retrograde: 'retrograde',

  dashaPeriods: 'Dasha periods',
  from: 'From',
  to: 'To',
  now: 'Now',

  dashaDates: 'Dasha dates and ages',
  subPeriods: 'Sub-periods',
  age: 'Age',
  today: 'Today',
  calculation: 'How it was calculated',
  madeWith: (date) => `Made with Irahanda on ${date}`,
  help: {
    lagna: 'The sign rising in the east at birth.',
    moonSign: 'The sign the Moon was in at birth.',
    nakshatra: 'The part of the sky the Moon was in, one of 27.',
    currentDasha: 'The main period and the sub-period running now.',
    rashi: 'Where the planets were at birth.',
    navamsa: 'A second chart, made by dividing each sign into nine.',
    houses: 'House 1 is at the top. Count the houses anticlockwise from there.',
    retrograde: 'Retrograde means that the planet seemed to move backwards in the sky.',
    dashas: 'Each planet rules one part of life. The full cycle takes 120 years.',
    firstDasha: 'The first dasha began before birth, so only the rest of it is shown.',
    subPeriods: 'Each dasha is divided into nine smaller periods. The dates show when each one starts.',
    birthTime: 'If the birth time is one minute off, the dasha dates can move by several days.',
  },

  settings: (ayanamsa) => `Lahiri ayanamsa ${ayanamsa}. Mean Rahu and Ketu. Each sign is one house. A dasha year is 365.25 days.`,
  repeatedTime: 'The clocks went back that night, so this time happened twice. The chart uses the first.',

  problems: {
    'bad-date': 'Enter the full date and time of birth.',
    'year-range': 'Enter a year from 1800 to 2100.',
    'no-place': 'Choose the place of birth from the list.',
    'skipped-time': 'The clocks went forward then, so this time never happened there. Check the time of birth.',
    'near-pole': 'This place is too close to the pole for a reliable chart.',
  },

  signs: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio',
    'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'],
  planets: {
    sun: ['Sun', 'Su'], moon: ['Moon', 'Mo'], mars: ['Mars', 'Ma'], mercury: ['Mercury', 'Me'],
    jupiter: ['Jupiter', 'Ju'], venus: ['Venus', 'Ve'], saturn: ['Saturn', 'Sa'],
    rahu: ['Rahu', 'Ra'], ketu: ['Ketu', 'Ke'],
  },
  nakshatras: ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu',
    'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati',
    'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana',
    'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'],

  months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September',
    'October', 'November', 'December'],
  longDate: (year, month, day) => `${day} ${en.months[month - 1]} ${year}`,
  shortDate: (year, month, day) => `${day} ${en.months[month - 1].slice(0, 3)} ${year}`,
  clock: (hour, minute) => `${hour % 12 || 12}:${minute} ${hour < 12 ? 'am' : 'pm'}`,

  predictions: predictionsEn,
};

const si = {
  appName: 'ඉරහඳ',
  birthDetails: 'උපන් විස්තර',
  name: 'නම (අත්‍යවශ්‍ය නැත)',
  date: 'උපන් දිනය',
  time: 'උපන් වේලාව',
  place: 'උපන් ස්ථානය',
  placeHint: 'නගරය හෝ ගම ටයිප් කර ලැයිස්තුවෙන් තෝරන්න. ඉංග්‍රීසි අකුරින් ද සෙවිය හැක.',
  noPlaces: 'ගැළපෙන ස්ථානයක් නැත. ඉංග්‍රීසි අකුරින් හෝ ළඟම විශාල නගරය සොයන්න.',
  draw: 'කේන්දරය සාදන්න',
  welcome: 'කේන්දරය සෑදීමට උපන් විස්තර ඇතුළත් කරන්න.',
  savePdf: 'PDF ලෙස සුරකින්න',
  saved: 'සුරැකිණි',
  saveFailed: 'PDF ගොනුව සුරැකිය නොහැකි විය. වෙනත් ෆෝල්ඩරයක් උත්සාහ කරන්න.',
  untitled: 'ජන්ම කේන්දරය',
  sections: ['කේන්දර', 'පලාපල', 'ග්‍රහයෝ', 'දශා'],
  change: 'උපන් විස්තර වෙනස් කරන්න',

  about: 'යෙදුම සහ පෞද්ගලිකත්වය',
  madeBy: 'ඉරහඳ යෙදුම නිර්මාණය කළේ Rajith Lochana (ShiftKey) විසිනි.',
  privacy: 'පෞද්ගලිකත්ව ප්‍රතිපත්තිය: මෙම යෙදුම අන්තර්ජාලය නොමැතිව ක්‍රියා කරයි. ඔබ ඇතුළත් කරන විස්තර කිසිම තැනකට යවන්නේ නැත. ඒවා සුරැකෙන්නේ ඔබ සාදන PDF ගොනුවල පමණි. යෙදුම මතක තබා ගන්නේ ඔබ තෝරාගත් භාෂාව පමණි.',
  sources: 'ස්ථාන: GeoNames, CC BY 4.0. ග්‍රහ පිහිටීම්: Astronomy Engine (Don Cross). අකුරු: Yaldevi (The Yaldevi Project Authors).',

  lagna: 'ලග්නය',
  moonSign: 'චන්ද්‍ර රාශිය',
  nakshatra: 'නැකත',
  pada: 'පාදය',
  currentDasha: 'වර්තමාන දශාව',
  until: (date) => `${date} දක්වා`,
  rashiChart: 'රාශි චක්‍රය',
  navamsaChart: 'නවාංශක චක්‍රය',

  planetPositions: 'ග්‍රහ පිහිටීම්',
  planet: 'ග්‍රහයා',
  sign: 'රාශිය',
  position: 'පිහිටීම',
  house: 'භාවය',
  retrograde: 'වක්‍ර',

  dashaPeriods: 'දශා කාල',
  from: 'සිට',
  to: 'දක්වා',
  now: 'දැන්',

  dashaDates: 'දශා දින සහ වයස',
  subPeriods: 'අන්තර්දශා',
  age: 'වයස',
  today: 'අද',
  calculation: 'ගණනය කළ ආකාරය',
  madeWith: (date) => `${date} දින ඉරහඳ යෙදුමෙන් සාදන ලදී`,
  help: {
    lagna: 'උපතේදී නැගෙනහිරින් උදා වෙමින් තිබූ රාශිය.',
    moonSign: 'උපතේදී චන්ද්‍රයා සිටි රාශිය.',
    nakshatra: 'උපතේදී චන්ද්‍රයා සිටි නැකත. නැකත් 27 කි.',
    currentDasha: 'දැන් ගෙවෙන මහ දශාව සහ අන්තර්දශාව.',
    rashi: 'උපතේදී ග්‍රහයන් සිටි තැන්.',
    navamsa: 'සෑම රාශියක්ම නවයකට බෙදා සාදන දෙවන චක්‍රය.',
    houses: 'පළමු භාවය ඉහළින්ම ඇත. එතැන් සිට වාමාවර්තව ගණන් කරන්න.',
    retrograde: 'වක්‍ර යනු ග්‍රහයා අහසේ ආපසු ගමන් කරන බවක් පෙනීමයි.',
    dashas: 'ජීවිතයේ එක් එක් කාලය එක් ග්‍රහයෙකුට අයත් වේ. සම්පූර්ණ චක්‍රය වසර 120 කි.',
    firstDasha: 'පළමු දශාව උපතට පෙර ආරම්භ වී ඇත. එබැවින් දැක්වෙන්නේ එහි ඉතිරි කොටස පමණි.',
    subPeriods: 'සෑම දශාවක්ම කුඩා කාල නවයකට බෙදේ. දැක්වෙන්නේ එක් එක් කාලය ආරම්භ වන දිනයයි.',
    birthTime: 'උපන් වේලාව විනාඩියකින් වෙනස් වුවහොත් දශා දින කිහිපයකින් වෙනස් විය හැක.',
  },

  settings: (ayanamsa) => `ලාහිරි අයනාංශය ${ayanamsa}. මධ්‍යම රාහු සහ කේතු. එක් රාශියක් එක් භාවයකි. දශා වර්ෂයක් දින 365.25 කි.`,
  repeatedTime: 'එදින ඔරලෝසු ආපසු හැරවූ බැවින් මෙම වේලාව දෙවරක් යෙදුණි. කේන්දරය සාදා ඇත්තේ පළමු වේලාවටයි.',

  problems: {
    'bad-date': 'උපන් දිනය සහ වේලාව සම්පූර්ණයෙන් ඇතුළත් කරන්න.',
    'year-range': '1800 සිට 2100 දක්වා වර්ෂයක් ඇතුළත් කරන්න.',
    'no-place': 'උපන් ස්ථානය ලැයිස්තුවෙන් තෝරන්න.',
    'skipped-time': 'එදින ඔරලෝසු ඉදිරියට හැරවූ බැවින් එහි මෙම වේලාව නොතිබුණි. උපන් වේලාව පරීක්ෂා කරන්න.',
    'near-pole': 'මෙම ස්ථානය ධ්‍රැවයට ඉතා ආසන්න බැවින් නිවැරදි කේන්දරයක් සෑදිය නොහැක.',
  },

  signs: ['මේෂ', 'වෘෂභ', 'මිථුන', 'කටක', 'සිංහ', 'කන්‍යා', 'තුලා', 'වෘශ්චික', 'ධනු', 'මකර',
    'කුම්භ', 'මීන'],
  planets: {
    sun: ['රවි', 'ර'], moon: ['චන්ද්‍ර', 'ච'], mars: ['කුජ', 'කු'], mercury: ['බුධ', 'බු'],
    jupiter: ['ගුරු', 'ගු'], venus: ['සිකුරු', 'සි'], saturn: ['ශනි', 'ශ'],
    rahu: ['රාහු', 'රා'], ketu: ['කේතු', 'කේ'],
  },
  nakshatras: ['අස්විද', 'බෙරණ', 'කැති', 'රෙහෙණ', 'මුවසිරස', 'අද', 'පුනාවස', 'පුෂ', 'අස්ලිස', 'මා',
    'පුවපල්', 'උත්‍රපල්', 'හත', 'සිත', 'සා', 'විසා', 'අනුර', 'දෙට', 'මුල', 'පුවසල', 'උත්‍රසල', 'සුවණ',
    'දෙනට', 'සියාවස', 'පුවපුටුප', 'උත්‍රපුටුප', 'රේවතී'],

  months: ['ජනවාරි', 'පෙබරවාරි', 'මාර්තු', 'අප්‍රේල්', 'මැයි', 'ජූනි', 'ජූලි', 'අගෝස්තු',
    'සැප්තැම්බර්', 'ඔක්තෝබර්', 'නොවැම්බර්', 'දෙසැම්බර්'],
  longDate: (year, month, day) => `${year} ${si.months[month - 1]} ${day}`,
  shortDate: (year, month, day) => [year, month, day].map((n) => String(n).padStart(2, '0')).join('-'),
  clock: (hour, minute) => `${hour < 12 ? 'පෙ.ව.' : 'ප.ව.'} ${hour % 12 || 12}:${minute}`,

  predictions: predictionsSi,
};

export const languages = { en, si };

/** 10.83 becomes 10° 49′. Rounded down, so it never shows 30° in a 30° sign. */
export function angle(degrees) {
  const minutes = Math.floor(degrees * 60);
  return `${Math.floor(minutes / 60)}° ${String(minutes % 60).padStart(2, '0')}′`;
}

/** 330 becomes UTC+5:30. Seconds are only shown for very old dates that need them. */
export function utcOffset(minutes) {
  const seconds = Math.round(Math.abs(minutes) * 60);
  const parts = [Math.floor(seconds / 60) % 60, seconds % 60];
  if (parts[1] === 0) parts.pop();
  const rest = parts.map((n) => `:${String(n).padStart(2, '0')}`).join('');
  return `UTC${minutes < 0 ? '−' : '+'}${Math.floor(seconds / 3600)}${rest}`;
}
