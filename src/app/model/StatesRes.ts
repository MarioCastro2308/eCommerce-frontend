import { State } from '../common/state';

export interface StatesRes {
  _embedded: {
    states: State[];
  };
}
