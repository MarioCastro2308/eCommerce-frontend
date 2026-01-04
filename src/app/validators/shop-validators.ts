import { AbstractControl, FormControl, ValidationErrors } from '@angular/forms';

export class ShopValidators {
  static notOnlyWhitespace(control: AbstractControl): ValidationErrors | null {
    // Comprobar si la cadena contiene solo espacios en blanco
    if (control.value != null && control.value.trim().length === 0) {
      // Si es solo espacios, devolvemos un objeto de error
      return { notOnlyWhitespace: true };
    }
    // Si es válido, devolvemos null
    return null;
  }
}
