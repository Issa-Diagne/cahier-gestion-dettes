import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

export const NOMBRE_ENTIER: ValidatorFn = ({ value }) =>
  value === null || value === '' || Number.isInteger(value) ? null : { entier: true };

export const MONTANT = [Validators.required, Validators.min(1), NOMBRE_ENTIER];

/** Refuse un champ rempli seulement d'espaces. */
export const TEXTE: ValidatorFn = ({ value }) => (String(value ?? '').trim() ? null : { required: true });

export function dateEntre(min: string | null, max: string | null): ValidatorFn {
  return ({ value }: AbstractControl): ValidationErrors | null => {
    if (!value) return null;
    if (min && value < min) return { dateMin: true };
    if (max && value > max) return { dateMax: true };
    return null;
  };
}

/** Numéro sénégalais, avec ou sans espaces et indicatif +221. */
export const TELEPHONE: ValidatorFn = ({ value }) =>
  /^(\+221)?(7[015678]|33|30)\d{7}$/.test(chiffres(value ?? '')) ? null : { telephone: true };

export function chiffres(telephone: string): string {
  return telephone.replace(/[\s.-]/g, '');
}

/** Le premier message à afficher, une fois le champ quitté ou le formulaire envoyé. */
export function erreurDe(
  controle: AbstractControl,
  envoye: boolean,
  messages: Record<string, string>,
): string | null {
  if (!controle.errors || !(controle.touched || envoye)) return null;
  return messages[Object.keys(controle.errors)[0]] ?? 'Valeur incorrecte.';
}
