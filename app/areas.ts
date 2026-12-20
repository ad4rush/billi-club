// Neighbourhood centres for the nearby search. Never store a home address here.
export const areas: Record<string, [number, number]> = {
  Azadpur: [28.707, 77.18],
  Badarpur: [28.493, 77.303],
  Burari: [28.753, 77.202],
  "Chandni Chowk": [28.656, 77.232],
  Chhatarpur: [28.507, 77.175],
  "Civil Lines": [28.681, 77.223],
  "Connaught Place": [28.632, 77.219],
  "Dilshad Garden": [28.676, 77.321],
  Dwarka: [28.592, 77.046],
  Faridabad: [28.403, 77.311],
  Ghaziabad: [28.669, 77.454],
  Govindpuri: [28.535, 77.264],
  "Greater Kailash": [28.542, 77.238],
  "Greater Noida": [28.467, 77.514],
  Gurgaon: [28.465, 77.03],
  Gurugram: [28.465, 77.03],
  "Hauz Khas": [28.549, 77.2],
  "Jamia Nagar": [28.569, 77.285],
  Janakpuri: [28.622, 77.087],
  Kalkaji: [28.547, 77.259],
  "Karol Bagh": [28.653, 77.189],
  "Kashmere Gate": [28.667, 77.229],
  "Lajpat Nagar": [28.566, 77.243],
  "Laxmi Nagar": [28.631, 77.278],
  "Malviya Nagar": [28.534, 77.212],
  "Mayur Vihar": [28.61, 77.293],
  Mehrauli: [28.522, 77.178],
  "Model Town": [28.707, 77.189],
  "Mukherjee Nagar": [28.713, 77.214],
  Najafgarh: [28.612, 76.987],
  Narela: [28.846, 77.086],
  Noida: [28.571, 77.327],
  Okhla: [28.564, 77.289],
  Paharganj: [28.641, 77.214],
  "Paschim Vihar": [28.67, 77.096],
  "Patel Nagar": [28.645, 77.169],
  Pitampura: [28.703, 77.132],
  "Preet Vihar": [28.641, 77.295],
  "Punjabi Bagh": [28.673, 77.146],
  "Rajouri Garden": [28.649, 77.123],
  Rohini: [28.706, 77.109],
  Saket: [28.524, 77.213],
  "Sarita Vihar": [28.533, 77.294],
  Shahdara: [28.673, 77.29],
  "Sonia Vihar": [28.72, 77.248],
  "Tilak Nagar": [28.637, 77.096],
  "Uttam Nagar": [28.622, 77.061],
  "Vasant Kunj": [28.529, 77.154],
};
const names = Object.keys(areas).sort((a, b) => b.length - a.length);
export const nearbyKm = 15;
/** Listings within reach, nearest first. If none are, the two closest instead. */
export function nearest<T>(items: T[], away: (item: T) => number) {
  const sorted = items
    .filter((c) => away(c) < Infinity)
    .sort((a, b) => away(a) - away(b));
  const within = sorted.filter((c) => away(c) <= nearbyKm);
  return within.length
    ? { cats: within, close: true }
    : { cats: sorted.slice(0, 2), close: false };
}
export const areaNames = Object.keys(areas).sort();
/** Why the phone didn't share a location, and what to do about it. */
export function locationHelp(code: number, agent: string) {
  if (/Instagram|FBAN|FBAV|FB_IAB/.test(agent))
    return "The browser inside Instagram or Facebook often blocks location. Choose your area instead, or open catadoptdelhi.org in Safari or Chrome.";
  if (code !== 1)
    return "We couldn’t find your location. Choose your area instead, or try again.";
  return /iPhone|iPad/.test(agent)
    ? "Location is blocked. Choose your area instead. To allow it, open Settings → Privacy & Security → Location Services, turn it on for your browser (Safari Websites for Safari), then try again."
    : "Location is blocked. Choose your area instead. To allow it, turn on your phone’s location, tap the icon beside the web address, allow location under Permissions, then try again.";
}
/** Finds the area named in a location such as “Tikona Park, Malviya Nagar”. */
export function coordsFor(location = ""): [number, number] | undefined {
  const text = location.toLowerCase();
  const match = names.find((name) => text.includes(name.toLowerCase()));
  return match ? areas[match] : undefined;
}
