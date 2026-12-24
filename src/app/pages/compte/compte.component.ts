import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ClientFormComponent } from '../../formulaires/client-form.component';
import { DetteFormComponent } from '../../formulaires/dette-form.component';
import { PaiementFormComponent } from '../../formulaires/paiement-form.component';
import { ClientSaisi } from '../../models/client.model';
import { DetteSaisie, DetteSuivie } from '../../models/dette.model';
import { Paiement, PaiementSaisi } from '../../models/paiement.model';
import { ConfirmationComponent } from '../../partage/confirmation.component';
import { FenetreComponent } from '../../partage/fenetre.component';
import { FrancsPipe, JourPipe } from '../../partage/pipes';
import { StatutComponent } from '../../partage/statut.component';
import { CahierService } from '../../services/cahier.service';
import { SessionService } from '../../services/session.service';

type Fenetre =
  | { type: 'dette' | 'modifier' }
  | { type: 'paiement'; dette: DetteSuivie }
  | { type: 'supprimer'; titre: string; message: string; faire: () => void };

@Component({
  selector: 'app-compte',
  imports: [
    RouterLink,
    FrancsPipe,
    JourPipe,
    StatutComponent,
    FenetreComponent,
    ConfirmationComponent,
    ClientFormComponent,
    DetteFormComponent,
    PaiementFormComponent,
  ],
  templateUrl: './compte.component.html',
})
export class CompteComponent {
  /** Identifiant lu dans l'adresse. C'est un texte : le convertir en nombre perdrait des clients. */
  readonly id = input.required<string>();

  private readonly cahier = inject(CahierService);
  private readonly router = inject(Router);
  protected readonly session = inject(SessionService);

  protected readonly compte = computed(() =>
    this.cahier.comptes().find(({ client }) => client.id === this.id()),
  );
  protected readonly fenetre = signal<Fenetre | null>(null);

  protected modifier(saisie: ClientSaisi): void {
    this.cahier.modifierClient(this.id(), saisie);
    this.fenetre.set(null);
  }

  protected noter(saisie: DetteSaisie): void {
    this.cahier.ajouterDette(this.id(), saisie);
    this.fenetre.set(null);
  }

  protected encaisser(dette: DetteSuivie, saisie: PaiementSaisi): void {
    this.cahier.ajouterPaiement(dette.id, saisie);
    this.fenetre.set(null);
  }

  protected supprimerClient(nom: string): void {
    this.demander(`Supprimer ${nom} ?`, 'Ses dettes et ses versements seront effacés aussi. Cette action est définitive.', () => {
      this.cahier.supprimerClient(this.id());
      this.router.navigate(['/clients']);
    });
  }

  protected supprimerDette(dette: DetteSuivie): void {
    this.demander('Supprimer cette dette ?', `« ${dette.motif} » et ses versements seront effacés. Cette action est définitive.`, () =>
      this.cahier.supprimerDette(dette.id),
    );
  }

  protected supprimerPaiement(paiement: Paiement): void {
    this.demander('Supprimer ce versement ?', 'Son montant sera de nouveau à payer.', () =>
      this.cahier.supprimerPaiement(paiement.id),
    );
  }

  private demander(titre: string, message: string, action: () => void): void {
    const faire = () => {
      action();
      this.fenetre.set(null);
    };
    this.fenetre.set({ type: 'supprimer', titre, message, faire });
  }
}
