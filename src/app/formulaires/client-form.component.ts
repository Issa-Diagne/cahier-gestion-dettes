import { Component, inject, input, OnInit, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Client, ClientSaisi } from '../models/client.model';
import { ChampComponent } from '../partage/champ.component';
import { CahierService } from '../services/cahier.service';
import { chiffres, erreurDe, TELEPHONE, TEXTE } from './validateurs';

@Component({
  selector: 'app-client-form',
  imports: [ReactiveFormsModule, ChampComponent],
  template: `
    <form class="grid gap-4" [formGroup]="form" (ngSubmit)="envoyer()" novalidate>
      <app-champ libelle="Nom complet" pour="nom" [erreur]="erreurs().nom">
        <input id="nom" class="champ" formControlName="nom" autocomplete="off" autofocus
          [attr.aria-invalid]="!!erreurs().nom" [attr.aria-describedby]="erreurs().nom ? 'nom-erreur' : null" />
      </app-champ>
      <app-champ libelle="Téléphone" pour="telephone" [erreur]="erreurs().telephone">
        <input id="telephone" class="champ" type="tel" formControlName="telephone" autocomplete="off" placeholder="77 000 00 00"
          [attr.aria-invalid]="!!erreurs().telephone" [attr.aria-describedby]="erreurs().telephone ? 'telephone-erreur' : null" />
      </app-champ>
      <app-champ libelle="Adresse (facultatif)" pour="adresse">
        <input id="adresse" class="champ" formControlName="adresse" autocomplete="off" />
      </app-champ>
      <div class="mt-2 flex flex-wrap justify-end gap-3">
        <button type="button" class="bouton" (click)="annule.emit()">Annuler</button>
        <button type="submit" class="bouton plein">{{ client() ? 'Enregistrer' : 'Ajouter le client' }}</button>
      </div>
    </form>
  `,
})
export class ClientFormComponent implements OnInit {
  readonly client = input<Client | null>(null);
  readonly enregistre = output<ClientSaisi>();
  readonly annule = output<void>();

  private readonly cahier = inject(CahierService);
  private readonly envoye = signal(false);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    nom: ['', [TEXTE, Validators.maxLength(80)]],
    telephone: ['', [TELEPHONE]],
    adresse: ['', [Validators.maxLength(120)]],
  });

  ngOnInit(): void {
    const client = this.client();
    if (client) this.form.patchValue(client);
  }

  protected erreurs() {
    const { nom, telephone } = this.form.controls;
    const homonyme = this.memeNumero();
    return {
      nom: erreurDe(nom, this.envoye(), {
        required: 'Indiquez le nom du client.',
        maxlength: 'Le nom est trop long.',
      }),
      telephone:
        erreurDe(telephone, this.envoye(), {
          telephone: 'Indiquez un numéro sénégalais, par exemple 77 000 00 00.',
        }) ?? (homonyme ? `Ce numéro est déjà celui de ${homonyme.nom}.` : null),
    };
  }

  protected envoyer(): void {
    this.envoye.set(true);
    if (this.form.invalid || this.memeNumero()) return;
    const { nom, telephone, adresse } = this.form.getRawValue();
    this.enregistre.emit({ nom: nom.trim(), telephone: telephone.trim(), adresse: adresse.trim() });
  }

  private memeNumero(): Client | undefined {
    const local = (telephone: string) => chiffres(telephone).replace(/^\+221/, '');
    const saisi = local(this.form.controls.telephone.value);
    return this.cahier
      .clients()
      .find((client) => client.id !== this.client()?.id && local(client.telephone) === saisi);
  }
}
