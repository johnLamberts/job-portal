export type CountriesResponse = {
  code: string;
  name: string;
  continent: string;
  region: string;
};

export type CitiesResponse = {
  id: number;
  name: string;
  countryCode: string;
  district: string;
  population: number;
};
