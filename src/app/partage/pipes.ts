import { Pipe, PipeTransform } from '@angular/core';

const FRANCS = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });

@Pipe({ name: 'francs' })
export class FrancsPipe implements PipeTransform {
  transform(montant: number): string {
    return `${FRANCS.format(montant)} F`.replace(/\s/g, '\u00a0');
  }
}

const JOUR = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

@Pipe({ name: 'jour' })
export class JourPipe implements PipeTransform {
  transform(iso: string): string {
    return JOUR.format(new Date(`${iso}T00:00:00Z`));
  }
}
