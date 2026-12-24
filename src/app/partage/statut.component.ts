import { Component, computed, input } from '@angular/core';
import { DetteSuivie } from '../models/dette.model';

@Component({
  selector: 'app-statut',
  template: `<span class="text-sm font-bold" [class]="couleur()">{{ libelle() }}</span>`,
})
export class StatutComponent {
  readonly dette = input.required<DetteSuivie>();

  protected readonly libelle = computed(() => {
    if (this.dette().enRetard) return 'En retard';
    return { soldee: 'Soldée', 'en-cours': 'En cours', 'non-payee': 'Non payée' }[this.dette().statut];
  });

  protected readonly couleur = computed(() => {
    if (this.dette().enRetard) return 'text-marge';
    return this.dette().statut === 'soldee' ? 'text-regle' : 'text-encre';
  });
}
