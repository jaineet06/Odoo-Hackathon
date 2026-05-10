/** Major cities per country name — for datalist suggestions */
export const CITIES_BY_COUNTRY = {
  India: ["Mumbai", "Delhi", "Bangalore", "Goa", "Jaipur", "Chennai", "Kolkata", "Hyderabad"],
  France: ["Paris", "Lyon", "Nice", "Marseille", "Bordeaux"],
  Japan: ["Tokyo", "Osaka", "Kyoto", "Sapporo", "Fukuoka"],
  Thailand: ["Bangkok", "Chiang Mai", "Phuket", "Pattaya"],
  "United Arab Emirates": ["Dubai", "Abu Dhabi", "Sharjah"],
  Indonesia: ["Bali", "Jakarta", "Yogyakarta", "Bandung"],
  Singapore: ["Singapore"],
  "United States of America": ["New York", "Los Angeles", "Chicago", "Miami", "Seattle"],
  "United Kingdom": ["London", "Manchester", "Edinburgh", "Bristol"],
  Australia: ["Sydney", "Melbourne", "Brisbane", "Perth"],
  Germany: ["Berlin", "Munich", "Hamburg", "Frankfurt"],
  Italy: ["Rome", "Milan", "Florence", "Venice"],
  Spain: ["Madrid", "Barcelona", "Seville", "Valencia"],
  Canada: ["Toronto", "Vancouver", "Montreal", "Calgary"],
  Brazil: ["São Paulo", "Rio de Janeiro", "Brasília", "Salvador"],
};

export function citiesForCountry(countryName) {
  if (!countryName) return [];
  return CITIES_BY_COUNTRY[countryName] || [];
}
