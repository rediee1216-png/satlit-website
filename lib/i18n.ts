export type Lang = "am" | "en"

export const translations = {
  am: {
    brandTagline: "የቀጥታ የሳተላይት መከታተያ",
    heroTitle: "ሳተላይቶችን በቀጥታ ይከታተሉ",
    heroSubtitle:
      "በመቶዎች የሚቆጠሩ ሳተላይቶችን አቀማመጥ፣ ከፍታ እና ፍጥነት በቀጥታ በዓለም ካርታ ላይ ይመልከቱ። መረጃው በNORAD/Celestrak ምህዋር መረጃ ላይ የተመሰረተ ነው።",
    live: "በቀጥታ",
    satellites: "ሳተላይቶች",
    searchPlaceholder: "ሳተላይት ይፈልጉ...",
    tracking: "በመከታተል ላይ",
    selectSat: "ዝርዝር ለማየት ሳተላይት ይምረጡ",
    latitude: "ኬክሮስ",
    longitude: "ኬንትሮስ",
    altitude: "ከፍታ",
    velocity: "ፍጥነት",
    orbitalPeriod: "የምህዋር ጊዜ",
    inclination: "ዝንባሌ",
    noradId: "የNORAD መለያ",
    groundTrack: "የመሬት መንገድ",
    updated: "የተዘመነው",
    loading: "ምህዋር መረጃ በመጫን ላይ...",
    errorTitle: "መረጃ መጫን አልተቻለም",
    errorBody: "የምህዋር መረጃ ምንጭ ለጊዜው አይገኝም። እባክዎ ቆይተው እንደገና ይሞክሩ።",
    retry: "እንደገና ሞክር",
    footer: "በNORAD/Celestrak ክፍት የምህዋር መረጃ የተጎላበተ",
    minutes: "ደቂቃ",
    selected: "የተመረጠ",
    showAll: "ሁሉንም አሳይ",
    aboutTitle: "እንዴት ይሰራል",
    aboutBody:
      "እያንዳንዱ ሳተላይት የራሱ TLE (Two-Line Element) የምህዋር መረጃ አለው። ይህ መረጃ በ SGP4 ሞዴል በመጠቀም በቅጽበት የሳተላይቱን ትክክለኛ አቀማመጥ ለማስላት ይውላል።",
  },
  en: {
    brandTagline: "Live Satellite Tracker",
    heroTitle: "Track Satellites in Real Time",
    heroSubtitle:
      "View the live position, altitude, and velocity of hundreds of satellites on a world map. Data is computed from NORAD/Celestrak orbital elements.",
    live: "LIVE",
    satellites: "Satellites",
    searchPlaceholder: "Search satellites...",
    tracking: "Tracking",
    selectSat: "Select a satellite to see details",
    latitude: "Latitude",
    longitude: "Longitude",
    altitude: "Altitude",
    velocity: "Velocity",
    orbitalPeriod: "Orbital period",
    inclination: "Inclination",
    noradId: "NORAD ID",
    groundTrack: "Ground track",
    updated: "Updated",
    loading: "Loading orbital data...",
    errorTitle: "Could not load data",
    errorBody: "The orbital data source is temporarily unavailable. Please try again shortly.",
    retry: "Retry",
    footer: "Powered by NORAD/Celestrak open orbital data",
    minutes: "min",
    selected: "Selected",
    showAll: "Show all",
    aboutTitle: "How it works",
    aboutBody:
      "Each satellite has its own TLE (Two-Line Element) orbital data. This is used with the SGP4 model to compute the satellite's precise position in real time.",
  },
} as const

export type TranslationKey = keyof (typeof translations)["en"]

export function t(lang: Lang, key: TranslationKey): string {
  return translations[lang][key]
}
