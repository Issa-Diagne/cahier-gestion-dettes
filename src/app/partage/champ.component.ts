import { Component, input } from '@angular/core';

/** Un libellé, son champ et le message d'erreur qui l'accompagne. */
@Component({
  selector: 'app-champ',
  template: `
    <label class="mb-1 block font-semibold" [attr.for]="pour()">{{ libelle() }}</label>
    <ng-content />
    @if (erreur()) {
      <p class="mt-1 text-sm font-semibold text-marge" [id]="pour() + '-erreur'">{{ erreur() }}</p>
    }
  `,
  host: { class: 'block' },
})
export class ChampComponent {
  readonly libelle = input.required<string>();
  readonly pour = input.required<string>();
  readonly erreur = input<string | null>(null);
}
