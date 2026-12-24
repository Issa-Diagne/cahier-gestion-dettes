import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ClientFormComponent } from '../../formulaires/client-form.component';
import { ClientSaisi } from '../../models/client.model';
import { FenetreComponent } from '../../partage/fenetre.component';
import { FrancsPipe } from '../../partage/pipes';
import { CahierService } from '../../services/cahier.service';
import { correspond } from '../../services/calculs';

@Component({
  selector: 'app-clients',
  imports: [RouterLink, FrancsPipe, FenetreComponent, ClientFormComponent],
  templateUrl: './clients.component.html',
})
export class ClientsComponent {
  protected readonly cahier = inject(CahierService);
  private readonly router = inject(Router);

  protected readonly recherche = signal('');
  protected readonly ajout = signal(false);

  protected readonly comptes = computed(() =>
    this.cahier.comptes().filter(({ client }) => correspond(this.recherche(), client)),
  );

  protected ajouter(saisie: ClientSaisi): void {
    const client = this.cahier.ajouterClient(saisie);
    this.ajout.set(false);
    this.router.navigate(['/clients', client.id]);
  }
}
