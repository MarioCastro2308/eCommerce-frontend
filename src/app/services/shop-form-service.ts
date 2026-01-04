import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { Country } from '../common/country';
import { HttpClient } from '@angular/common/http';
import { CountriesRes } from '../model/CountriesRes';
import { StatesRes } from '../model/StatesRes';
import { State } from '../common/state';

@Injectable({
  providedIn: 'root',
})
export class ShopFormService {
  private baseUrl = 'http://localhost:8080/api';
  private httpClient = inject(HttpClient);

  readonly currentYear = new Date().getFullYear();
  readonly currentMonth = new Date().getMonth() + 5;

  selectedYear = signal<number>(this.currentYear);

  // Array estático de años (no cambia)
  readonly cardYears: number[] = (() => {
    return Array.from({ length: 11 }, (_, i) => this.currentYear + i);
  })();

  // Computed signal: meses disponibles según el año seleccionado
  cardMonths = computed(() => {
    const isYearCurrent = this.selectedYear() === this.currentYear;
    const startMonth = isYearCurrent ? this.currentMonth : 1;

    return Array.from({ length: 12 - startMonth + 1 }, (_, i) => startMonth + i);
  });

  getCountries(): Observable<Country[]> {
    return this.httpClient.get<CountriesRes>(`${this.baseUrl}/countries`).pipe(
      map((response) => response._embedded.countries),
      catchError(this.handleError)
    );
  }

  getStates(code: string): Observable<State[]> {
    return this.httpClient
      .get<StatesRes>(`${this.baseUrl}/states/search/findByCountryCode?code=${code}`)
      .pipe(
        map((response) => response._embedded.states),
        catchError(this.handleError)
      );
  }

  private handleError(error: any) {
    console.error('Error en el servicio:', error);
    return throwError(() => new Error('Error al obtener datos del servidor'));
  }
}
