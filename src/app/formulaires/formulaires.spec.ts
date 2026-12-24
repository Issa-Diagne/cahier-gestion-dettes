import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DetteSuivie } from '../models/dette.model';
import { AUJOURDHUI } from '../services/dates';
import { ClientFormComponent } from './client-form.component';
import { DetteFormComponent } from './dette-form.component';
import { PaiementFormComponent } from './paiement-form.component';

function monter<T extends { enregistre: { subscribe: (f: (v: unknown) => void) => unknown } }>(
  composant: Type<T>,
  entrees: Record<string, unknown> = {},
) {
  const fixture = TestBed.createComponent(composant);
  Object.entries(entrees).forEach(([nom, valeur]) => fixture.componentRef.setInput(nom, valeur));
  const recu = vi.fn();
  fixture.componentInstance.enregistre.subscribe(recu);
  fixture.detectChanges();
  return { fixture, recu };
}

function remplir(fixture: ComponentFixture<unknown>, valeurs: Record<string, string>): string {
  const page: HTMLElement = fixture.nativeElement;
  for (const [id, valeur] of Object.entries(valeurs)) {
    const champ = page.querySelector<HTMLInputElement>(`#${id}`)!;
    champ.value = valeur;
    champ.dispatchEvent(new Event('input'));
  }
  page.querySelector('form')!.dispatchEvent(new Event('submit'));
  fixture.detectChanges();
  return page.textContent ?? '';
}

describe('Formulaires', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [{ provide: AUJOURDHUI, useValue: () => '2026-06-15' }] });
  });

  it('versement : bloque un montant trop élevé, puis envoie un nombre', () => {
    const dette = { motif: 'Gaz', reste: 5000, date: '2026-06-01' } as DetteSuivie;
    const { fixture, recu } = monter(PaiementFormComponent, { dette });
    expect(remplir(fixture, { montant: '6000' })).toMatch(/ne doit plus que 5\s000/);
    expect(remplir(fixture, { montant: '2000', date: '2026-05-01' })).toContain('ne peut pas précéder la dette');
    expect(recu).not.toHaveBeenCalled();
    remplir(fixture, { montant: '2000', date: '2026-06-10' });
    expect(recu).toHaveBeenCalledWith({ montant: 2000, date: '2026-06-10' });
  });

  it('dette : exige un motif et une échéance postérieure', () => {
    const { fixture, recu } = monter(DetteFormComponent);
    expect(remplir(fixture, { motif: '   ', montant: '1500' })).toContain('Indiquez ce que le client a pris');
    expect(remplir(fixture, { motif: 'Riz', echeance: '2026-06-01' })).toContain('doit venir après');
    expect(recu).not.toHaveBeenCalled();
    remplir(fixture, { echeance: '' });
    expect(recu).toHaveBeenCalledWith({ motif: 'Riz', montant: 1500, date: '2026-06-15', echeance: null });
  });

  it('client : refuse un numéro incorrect ou déjà utilisé', () => {
    const { fixture, recu } = monter(ClientFormComponent);
    expect(remplir(fixture, { nom: 'Awa', telephone: '12 34' })).toContain('numéro sénégalais');
    expect(remplir(fixture, { telephone: '+221770000001' })).toContain('déjà celui de Amadou Ba');
    expect(recu).not.toHaveBeenCalled();
    remplir(fixture, { telephone: '77 222 22 22' });
    expect(recu).toHaveBeenCalledWith({ nom: 'Awa', telephone: '77 222 22 22', adresse: '' });
  });
});
