import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DetteSuivie } from '../../models/dette.model';
import { FrancsPipe, JourPipe } from '../../partage/pipes';
import { StatutComponent } from '../../partage/statut.component';
import { CahierService } from '../../services/cahier.service';
import { somme } from '../../services/calculs';

type Filtre = 'ouvertes' | 'retard' | 'soldees' | 'toutes';

const FILTRES: Record<Filtre, { libelle: string; garder: (dette: DetteSuivie) => boolean }> = {
  ouvertes: { libelle: 'À payer', garder: (dette) => dette.reste > 0 },
  retard: { libelle: 'En retard', garder: (dette) => dette.enRetard },
  soldees: { libelle: 'Soldées', garder: (dette) => dette.statut === 'soldee' },
  toutes: { libelle: 'Toutes', garder: () => true },
};

@Component({
  selector: 'app-dettes',
  imports: [RouterLink, FrancsPipe, JourPipe, StatutComponent],
  templateUrl: './dettes.component.html',
})
export class DettesComponent {
  private readonly cahier = inject(CahierService);

  protected readonly filtre = signal<Filtre>('ouvertes');

  protected readonly filtres = computed(() =>
    (Object.keys(FILTRES) as Filtre[]).map((cle) => ({
      cle,
      libelle: FILTRES[cle].libelle,
      nombre: this.cahier.dettes().filter(FILTRES[cle].garder).length,
    })),
  );

  protected readonly dettes = computed(() => this.cahier.dettes().filter(FILTRES[this.filtre()].garder));
  protected readonly reste = computed(() => somme(this.dettes().map((dette) => dette.reste)));
}
