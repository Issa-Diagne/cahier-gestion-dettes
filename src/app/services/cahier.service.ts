import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Client, ClientSaisi } from '../models/client.model';
import { DetteSaisie } from '../models/dette.model';
import { PaiementSaisi } from '../models/paiement.model';
import { Cahier, comptesClients, suivreDettes } from './calculs';
import { AUJOURDHUI } from './dates';
import { donneesDemo } from './donnees-demo';
import { Action, SessionService } from './session.service';

export const CLE_CAHIER = 'cahier-de-dettes.v1';

/** Le cahier : toutes les données, leur sauvegarde dans le navigateur et les règles à respecter. */
@Injectable({ providedIn: 'root' })
export class CahierService {
  private readonly aujourdhui = inject(AUJOURDHUI);
  private readonly session = inject(SessionService);

  private readonly cahier = signal<Cahier>(this.lire() ?? donneesDemo(this.aujourdhui()));

  /** Faux quand le navigateur refuse d'enregistrer (navigation privée, stockage plein). */
  readonly sauvegarde = signal(true);

  readonly clients = computed(() => this.cahier().clients);
  readonly dettes = computed(() => suivreDettes(this.cahier(), this.aujourdhui()));
  readonly comptes = computed(() => comptesClients(this.clients(), this.dettes()));

  constructor() {
    // Deux onglets ouverts : chacun reprend ce que l'autre vient d'écrire.
    const relire = (evenement: StorageEvent) => {
      if (evenement.key !== CLE_CAHIER) return;
      const cahier = this.lire();
      if (cahier) this.cahier.set(cahier);
    };
    window.addEventListener('storage', relire);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('storage', relire));
  }

  ajouterClient(saisie: ClientSaisi): Client {
    const client = { id: crypto.randomUUID(), ...saisie };
    this.ecrire((cahier) => ({ ...cahier, clients: [...cahier.clients, client] }));
    return client;
  }

  modifierClient(id: string, saisie: ClientSaisi): void {
    this.exiger('gererClients');
    this.ecrire((cahier) => ({
      ...cahier,
      clients: cahier.clients.map((client) => (client.id === id ? { id, ...saisie } : client)),
    }));
  }

  /** Supprime aussi les dettes du client et leurs paiements. */
  supprimerClient(id: string): void {
    this.exiger('supprimer');
    this.ecrire((cahier) => {
      const dettes = cahier.dettes.filter((dette) => dette.clientId !== id);
      const restantes = new Set(dettes.map((dette) => dette.id));
      return {
        clients: cahier.clients.filter((client) => client.id !== id),
        dettes,
        paiements: cahier.paiements.filter((paiement) => restantes.has(paiement.detteId)),
      };
    });
  }

  ajouterDette(clientId: string, saisie: DetteSaisie): void {
    exigerMontant(saisie.montant);
    if (!this.clients().some((client) => client.id === clientId)) {
      throw new Error('Ce client n’existe plus.');
    }
    const dette = { id: crypto.randomUUID(), clientId, ...saisie };
    this.ecrire((cahier) => ({ ...cahier, dettes: [...cahier.dettes, dette] }));
  }

  supprimerDette(id: string): void {
    this.exiger('supprimer');
    this.ecrire((cahier) => ({
      ...cahier,
      dettes: cahier.dettes.filter((dette) => dette.id !== id),
      paiements: cahier.paiements.filter((paiement) => paiement.detteId !== id),
    }));
  }

  ajouterPaiement(detteId: string, saisie: PaiementSaisi): void {
    exigerMontant(saisie.montant);
    const dette = this.dettes().find((candidate) => candidate.id === detteId);
    if (!dette) throw new Error('Cette dette n’existe plus.');
    if (saisie.montant > dette.reste) throw new Error('Le versement dépasse le reste à payer.');
    const paiement = { id: crypto.randomUUID(), detteId, ...saisie };
    this.ecrire((cahier) => ({ ...cahier, paiements: [...cahier.paiements, paiement] }));
  }

  supprimerPaiement(id: string): void {
    this.exiger('supprimer');
    this.ecrire((cahier) => ({
      ...cahier,
      paiements: cahier.paiements.filter((paiement) => paiement.id !== id),
    }));
  }

  reinitialiser(): void {
    this.exiger('reinitialiser');
    this.ecrire(() => donneesDemo(this.aujourdhui()));
  }

  private exiger(action: Action): void {
    if (!this.session.peut(action)) throw new Error('Cette action est réservée au gérant.');
  }

  private ecrire(modifier: (cahier: Cahier) => Cahier): void {
    this.cahier.update(modifier);
    try {
      localStorage.setItem(CLE_CAHIER, JSON.stringify(this.cahier()));
      this.sauvegarde.set(true);
    } catch {
      this.sauvegarde.set(false);
    }
  }

  private lire(): Cahier | null {
    try {
      const cahier = JSON.parse(localStorage.getItem(CLE_CAHIER) ?? 'null');
      const valide = [cahier?.clients, cahier?.dettes, cahier?.paiements].every(Array.isArray);
      return valide ? cahier : null;
    } catch {
      return null;
    }
  }
}

function exigerMontant(montant: number): void {
  if (!Number.isInteger(montant) || montant <= 0) {
    throw new Error('Le montant doit être un nombre entier de francs, supérieur à zéro.');
  }
}
