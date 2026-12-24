import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConfirmationComponent } from '../../partage/confirmation.component';
import { FrancsPipe, JourPipe } from '../../partage/pipes';
import { CahierService } from '../../services/cahier.service';
import { somme } from '../../services/calculs';
import { AUJOURDHUI, decaler } from '../../services/dates';

@Component({
  selector: 'app-bilan',
  imports: [RouterLink, FrancsPipe, JourPipe, ConfirmationComponent],
  templateUrl: './bilan.component.html',
})
export class BilanComponent {
  protected readonly cahier = inject(CahierService);
  private readonly aujourdhui = inject(AUJOURDHUI);

  protected readonly confirmer = signal(false);

  protected readonly aRecouvrer = computed(() => somme(this.cahier.dettes().map((dette) => dette.reste)));

  protected readonly debiteurs = computed(() => this.cahier.comptes().filter((compte) => compte.reste > 0));

  protected readonly enRetard = computed(() =>
    this.cahier
      .dettes()
      .filter((dette) => dette.enRetard)
      .sort((a, b) => a.echeance!.localeCompare(b.echeance!)),
  );

  protected readonly montantEnRetard = computed(() => somme(this.enRetard().map((dette) => dette.reste)));

  private readonly versements = computed(() =>
    this.cahier
      .dettes()
      .flatMap((dette) => dette.paiements.map((paiement) => ({ ...paiement, dette })))
      .sort((a, b) => b.date.localeCompare(a.date)),
  );

  protected readonly derniers = computed(() => this.versements().slice(0, 5));

  protected readonly encaisse = computed(() => {
    const debut = decaler(this.aujourdhui(), -29);
    return somme(this.versements().filter(({ date }) => date >= debut).map(({ montant }) => montant));
  });

  protected reinitialiser(): void {
    this.cahier.reinitialiser();
    this.confirmer.set(false);
  }
}
