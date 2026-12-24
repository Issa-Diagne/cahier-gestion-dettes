import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { CahierService } from './services/cahier.service';
import { SessionService } from './services/session.service';

describe('Navigation', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes, withComponentInputBinding())] });
  });

  it('ouvre le bilan au gérant et renvoie le vendeur vers les clients', async () => {
    const harness = await RouterTestingHarness.create('/');
    expect(TestBed.inject(Router).url).toBe('/bilan');
    TestBed.inject(SessionService).changer('vendeur');
    await harness.navigateByUrl('/clients');
    await harness.navigateByUrl('/bilan');
    expect(TestBed.inject(Router).url).toBe('/clients');
  });

  it('ouvre un client dont l’identifiant contient des lettres', async () => {
    const client = TestBed.inject(CahierService).ajouterClient({ nom: 'Client 556d', telephone: '77 111 11 11', adresse: '' });
    const harness = await RouterTestingHarness.create(`/clients/${client.id}`);
    expect(harness.routeNativeElement?.textContent).toContain('Client 556d');
  });

  it('explique qu’un client n’existe plus', async () => {
    const harness = await RouterTestingHarness.create('/clients/inconnu');
    expect(harness.routeNativeElement?.textContent).toContain('Client introuvable');
  });
});
