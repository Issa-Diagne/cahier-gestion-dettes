import { TestBed } from '@angular/core/testing';
import { CahierService, CLE_CAHIER } from './cahier.service';
import { AUJOURDHUI } from './dates';
import { SessionService } from './session.service';

const NOUVEAU = { nom: 'Client test', telephone: '77 111 11 11', adresse: '' };

function ouvrir(): CahierService {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [{ provide: AUJOURDHUI, useValue: () => '2026-06-15' }] });
  return TestBed.inject(CahierService);
}

describe('CahierService', () => {
  beforeEach(() => localStorage.clear());

  it('retrouve les données après une réouverture', () => {
    const client = ouvrir().ajouterClient(NOUVEAU);
    expect(ouvrir().clients()).toContainEqual(client);
  });

  it('repart de la démonstration si la sauvegarde est abîmée', () => {
    localStorage.setItem(CLE_CAHIER, '{"clients": 3}');
    expect(ouvrir().clients()).toHaveLength(6);
  });

  it('refuse un versement supérieur au reste, et accepte le reste exact', () => {
    const cahier = ouvrir();
    expect(() => cahier.ajouterPaiement('d2', { montant: 8751, date: '2026-06-15' })).toThrow(/dépasse/);
    cahier.ajouterPaiement('d2', { montant: 8750, date: '2026-06-15' });
    expect(cahier.dettes().find((dette) => dette.id === 'd2')?.statut).toBe('soldee');
  });

  it('refuse un montant nul, négatif ou à virgule', () => {
    const cahier = ouvrir();
    for (const montant of [0, -5, 10.5, NaN]) {
      expect(() => cahier.ajouterPaiement('d2', { montant, date: '2026-06-15' })).toThrow(/entier/);
    }
  });

  it('rend le montant à payer quand un versement est supprimé', () => {
    const cahier = ouvrir();
    cahier.supprimerPaiement('p1');
    expect(cahier.dettes().find((dette) => dette.id === 'd1')?.reste).toBe(25000);
  });

  it('supprime les dettes et les versements avec le client', () => {
    ouvrir().supprimerClient('c1');
    const enregistre = JSON.parse(localStorage.getItem(CLE_CAHIER)!);
    expect(enregistre.dettes.some((dette: { clientId: string }) => dette.clientId === 'c1')).toBe(false);
    expect(enregistre.paiements.map((paiement: { id: string }) => paiement.id)).toEqual(['p3', 'p4', 'p5']);
  });

  it('prévient quand le navigateur refuse d’enregistrer', () => {
    const cahier = ouvrir();
    const refus = vi.spyOn(Object.getPrototypeOf(localStorage), 'setItem').mockImplementation(() => {
      throw new Error('plein');
    });
    cahier.ajouterClient(NOUVEAU);
    refus.mockRestore();
    expect(cahier.sauvegarde()).toBe(false);
  });

  it('laisse le vendeur noter et encaisser, mais pas modifier ni supprimer', () => {
    const cahier = ouvrir();
    TestBed.inject(SessionService).changer('vendeur');
    cahier.ajouterPaiement('d2', { montant: 750, date: '2026-06-15' });
    expect(cahier.dettes().find((dette) => dette.id === 'd2')?.reste).toBe(8000);
    expect(() => cahier.supprimerDette('d2')).toThrow(/gérant/);
    expect(() => cahier.supprimerPaiement('p1')).toThrow(/gérant/);
    expect(() => cahier.supprimerClient('c1')).toThrow(/gérant/);
    expect(() => cahier.modifierClient('c1', NOUVEAU)).toThrow(/gérant/);
    expect(() => cahier.reinitialiser()).toThrow(/gérant/);
  });
});
