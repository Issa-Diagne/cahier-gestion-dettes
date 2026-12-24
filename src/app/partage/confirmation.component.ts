import { Component, input, output } from '@angular/core';
import { FenetreComponent } from './fenetre.component';

@Component({
  selector: 'app-confirmation',
  imports: [FenetreComponent],
  template: `
    <app-fenetre [titre]="titre()" (ferme)="annule.emit()">
      <p class="mb-6">{{ message() }}</p>
      <div class="flex flex-wrap justify-end gap-3">
        <button type="button" class="bouton" autofocus (click)="annule.emit()">Annuler</button>
        <button type="button" class="bouton danger" (click)="confirme.emit()">{{ action() }}</button>
      </div>
    </app-fenetre>
  `,
})
export class ConfirmationComponent {
  readonly titre = input.required<string>();
  readonly message = input.required<string>();
  readonly action = input.required<string>();
  readonly confirme = output<void>();
  readonly annule = output<void>();
}
