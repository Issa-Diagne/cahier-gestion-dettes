import { Component, inject, input, OnInit, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DetteSuivie } from '../models/dette.model';
import { PaiementSaisi } from '../models/paiement.model';
import { ChampComponent } from '../partage/champ.component';
import { FrancsPipe } from '../partage/pipes';
import { AUJOURDHUI } from '../services/dates';
import { dateEntre, erreurDe, MONTANT } from './validateurs';

@Component({
  selector: 'app-paiement-form',
  imports: [ReactiveFormsModule, ChampComponent, FrancsPipe],
  template: `
    <p class="mb-4">{{ dette().motif }} : il reste <strong>{{ dette().reste | francs }}</strong>.</p>
    <form class="grid gap-4" [formGroup]="form" (ngSubmit)="envoyer()" novalidate>
      <app-champ libelle="Montant versé en francs CFA" pour="montant" [erreur]="erreurs().montant">
        <input id="montant" class="champ" type="number" inputmode="numeric" min="1" step="1" autofocus
          [max]="dette().reste" formControlName="montant"
          [attr.aria-invalid]="!!erreurs().montant" [attr.aria-describedby]="erreurs().montant ? 'montant-erreur' : null" />
      </app-champ>
      <button type="button" class="lien -mt-3 justify-self-start" (click)="toutRegler()">Tout régler</button>
      <app-champ libelle="Date" pour="date" [erreur]="erreurs().date">
        <input id="date" class="champ" type="date" formControlName="date" [min]="dette().date" [max]="aujourdhui"
          [attr.aria-invalid]="!!erreurs().date" [attr.aria-describedby]="erreurs().date ? 'date-erreur' : null" />
      </app-champ>
      <div class="mt-2 flex flex-wrap justify-end gap-3">
        <button type="button" class="bouton" (click)="annule.emit()">Annuler</button>
        <button type="submit" class="bouton plein">Encaisser</button>
      </div>
    </form>
  `,
})
export class PaiementFormComponent implements OnInit {
  readonly dette = input.required<DetteSuivie>();
  readonly enregistre = output<PaiementSaisi>();
  readonly annule = output<void>();

  protected readonly aujourdhui = inject(AUJOURDHUI)();
  private readonly envoye = signal(false);
  private readonly francs = new FrancsPipe();

  protected readonly form = new FormGroup({
    montant: new FormControl<number | null>(null, MONTANT),
    date: new FormControl(this.aujourdhui, { nonNullable: true, validators: Validators.required }),
  });

  ngOnInit(): void {
    this.form.controls.montant.addValidators(Validators.max(this.dette().reste));
    this.form.controls.date.addValidators(dateEntre(this.dette().date, this.aujourdhui));
  }

  protected erreurs() {
    const { montant, date } = this.form.controls;
    return {
      montant: erreurDe(montant, this.envoye(), {
        required: 'Indiquez le montant versé.',
        min: 'Le montant doit être supérieur à zéro.',
        max: `Le client ne doit plus que ${this.francs.transform(this.dette().reste)}.`,
        entier: 'Le montant doit être un nombre entier de francs.',
      }),
      date: erreurDe(date, this.envoye(), {
        required: 'Indiquez la date.',
        dateMin: 'Le versement ne peut pas précéder la dette.',
        dateMax: 'La date ne peut pas être dans le futur.',
      }),
    };
  }

  protected toutRegler(): void {
    this.form.controls.montant.setValue(this.dette().reste);
  }

  protected envoyer(): void {
    this.envoye.set(true);
    const { montant, date } = this.form.getRawValue();
    if (this.form.invalid || montant === null) return;
    this.enregistre.emit({ montant, date });
  }
}
