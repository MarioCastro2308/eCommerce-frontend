import { Country } from '../common/country';

export interface CountriesRes {
  _embedded: {
    countries: Country[];
  };
}
