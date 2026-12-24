import { AfterViewInit, Component, ElementRef, input, OnDestroy, output, viewChild } from '@angular/core';

/** Fenêtre par-dessus la page. Échap la ferme, puis le focus revient d'où il venait. */
@Component({
  selector: 'app-fenetre',
  template: `
    <dialog #dialogue aria-labelledby="titre-fenetre" (close)="ferme.emit()">
      <h2 id="titre-fenetre" class="titre mb-4 text-2xl font-bold">{{ titre() }}</h2>
      <ng-content />
    </dialog>
  `,
})
export class FenetreComponent implements AfterViewInit, OnDestroy {
  readonly titre = input.required<string>();
  readonly ferme = output<void>();

  private readonly dialogue = viewChild.required<ElementRef<HTMLDialogElement>>('dialogue');
  private origine: HTMLElement | null = null;

  ngAfterViewInit(): void {
    this.origine = document.activeElement as HTMLElement | null;
    this.dialogue().nativeElement.showModal();
  }

  ngOnDestroy(): void {
    this.origine?.focus();
  }
}
