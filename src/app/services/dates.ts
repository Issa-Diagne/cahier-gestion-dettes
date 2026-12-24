import { InjectionToken } from '@angular/core';

/** Date locale au format AAAA-MM-JJ (toISOString donnerait la date de Londres). */
export function versIso(date: Date): string {
  const mois = String(date.getMonth() + 1).padStart(2, '0');
  const jour = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${mois}-${jour}`;
}

export function decaler(iso: string, jours: number): string {
  const [annee, mois, jour] = iso.split('-').map(Number);
  return versIso(new Date(annee, mois - 1, jour + jours));
}

/** La date du jour, injectable pour que les tests ne dépendent pas du calendrier. */
export const AUJOURDHUI = new InjectionToken<() => string>('AUJOURDHUI', {
  providedIn: 'root',
  factory: () => () => versIso(new Date()),
});
