import { Component, inject, output, signal } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { DetteSaisie } from '../models/dette.model';
import { ChampComponent } from '../partage/champ.component';
import { AUJOURDHUI } from '../services/dates';
import { dateEntre, erreurDe, MONTANT, TEXTE } from './validateurs';

@Component({
  selector: 'app-dette-form',
  imports: [ReactiveFormsModule, ChampComponent],
  template: `
    <form class="grid gap-4" [formGroup]="form" (ngSubmit)="envoyer()" novalidate>
      <app-champ libelle="Ce qui a été pris" pour="motif" [erreur]="erreurs().motif">
        <input id="motif" class="champ" formControlName="motif" autocomplete="off" autofocus placeholder="Riz 50 kg"
          [attr.aria-invalid]="!!erreurs().motif" [attr.aria-describedby]="erreurs().motif ? 'motif-erreur' : null" />
      </app-champ>
      <app-champ libelle="Montant en francs CFA" pour="montant" [erreur]="erreurs().montant">
        <input id="montant" class="champ" type="number" inputmode="numeric" min="1" step="1" formControlName="montant"
          [attr.aria-invalid]="!!erreurs().montant" [attr.aria-describedby]="erreurs().montant ? 'montant-erreur' : null" />
      </app-champ>
      <div class="grid gap-4 sm:grid-cols-2">
        <app-champ libelle="Date" pour="date" [erreur]="erreurs().date">
          <input id="date" class="champ" type="date" formControlName="date" [max]="aujourdhui"
            [attr.aria-invalid]="!!erreurs().date" [attr.aria-describedby]="erreurs().date ? 'date-erreur' : null" />
        </app-champ>
        <app-champ libelle="Échéance (facultatif)" pour="echeance" [erreur]="erreurs().echeance">
          <input id="echeance" class="champ" type="date" formControlName="echeance" [min]="form.value.date"
            [attr.aria-invalid]="!!erreurs().echeance" [attr.aria-describedby]="erreurs().echeance ? 'echeance-erreur' : null" />
        </app-champ>
      </div>
      <div class="mt-2 flex flex-wrap justify-end gap-3">
        <button type="button" class="bouton" (click)="annule.emit()">Annuler</button>
        <button type="submit" class="bouton plein">Noter la dette</button>
      </div>
    </form>
  `,
})
export class DetteFormComponent {
  readonly enregistre = output<DetteSaisie>();
  readonly annule = output<void>();

  protected readonly aujourdhui = inject(AUJOURDHUI)();
  private readonly envoye = signal(false);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    motif: ['', [TEXTE, Validators.maxLength(120)]],
    montant: new FormControl<number | null>(null, MONTANT),
    date: [this.aujourdhui, [Validators.required, dateEntre(null, this.aujourdhui)]],
    echeance: [''],
  });

  protected erreurs() {
    const { motif, montant, date } = this.form.controls;
    return {
      motif: erreurDe(motif, this.envoye(), {
        required: 'Indiquez ce que le client a pris.',
        maxlength: 'Le texte est trop long.',
      }),
      montant: erreurDe(montant, this.envoye(), {
        required: 'Indiquez le montant.',
        min: 'Le montant doit être supérieur à zéro.',
        entier: 'Le montant doit être un nombre entier de francs.',
      }),
      date: erreurDe(date, this.envoye(), {
        required: 'Indiquez la date.',
        dateMax: 'La date ne peut pas être dans le futur.',
      }),
      echeance: this.echeanceTropTot() ? 'L’échéance doit venir après la date de la dette.' : null,
    };
  }

  protected envoyer(): void {
    this.envoye.set(true);
    const { motif, montant, date, echeance } = this.form.getRawValue();
    if (this.form.invalid || montant === null || this.echeanceTropTot()) return;
    this.enregistre.emit({ motif: motif.trim(), montant, date, echeance: echeance || null });
  }

  private echeanceTropTot(): boolean {
    const { date, echeance } = this.form.getRawValue();
    return !!echeance && echeance < date;
  }
}
