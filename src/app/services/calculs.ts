import { Client } from '../models/client.model';
import { Dette, DetteSuivie, Statut } from '../models/dette.model';
import { Paiement } from '../models/paiement.model';

export interface Cahier {
  clients: Client[];
  dettes: Dette[];
  paiements: Paiement[];
}

export interface CompteClient {
  client: Client;
  dettes: DetteSuivie[];
  reste: number;
  enRetard: boolean;
}

export function somme(montants: number[]): number {
  return montants.reduce((total, montant) => total + montant, 0);
}

function statutDe(paye: number, reste: number): Statut {
  if (reste <= 0) return 'soldee';
  return paye > 0 ? 'en-cours' : 'non-payee';
}

/** Rattache chaque dette à son client et à ses paiements, de la plus récente à la plus ancienne. */
export function suivreDettes(cahier: Cahier, aujourdhui: string): DetteSuivie[] {
  const clients = new Map(cahier.clients.map((client) => [client.id, client]));
  const paiements = new Map<string, Paiement[]>();
  for (const paiement of cahier.paiements) {
    paiements.set(paiement.detteId, [...(paiements.get(paiement.detteId) ?? []), paiement]);
  }

  return cahier.dettes
    .flatMap((dette) => {
      const client = clients.get(dette.clientId);
      if (!client) return [];
      const verses = (paiements.get(dette.id) ?? []).sort((a, b) => a.date.localeCompare(b.date));
      const paye = somme(verses.map((paiement) => paiement.montant));
      const reste = dette.montant - paye;
      return [
        {
          ...dette,
          client,
          paiements: verses,
          paye,
          reste,
          statut: statutDe(paye, reste),
          enRetard: reste > 0 && dette.echeance !== null && dette.echeance < aujourdhui,
        },
      ];
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** Un compte par client, ceux qui doivent le plus en premier. */
export function comptesClients(clients: Client[], dettes: DetteSuivie[]): CompteClient[] {
  return clients
    .map((client) => {
      const siennes = dettes.filter((dette) => dette.clientId === client.id);
      return {
        client,
        dettes: siennes,
        reste: somme(siennes.map((dette) => dette.reste)),
        enRetard: siennes.some((dette) => dette.enRetard),
      };
    })
    .sort((a, b) => b.reste - a.reste || a.client.nom.localeCompare(b.client.nom, 'fr'));
}

/** Recherche sans tenir compte des majuscules, des accents ni des espaces du téléphone. */
export function correspond(recherche: string, client: Client): boolean {
  const nettoyer = (texte: string) =>
    texte.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
  const cherche = nettoyer(recherche);
  if (!cherche) return true;
  if (nettoyer(`${client.nom} ${client.adresse}`).includes(cherche)) return true;
  const chiffres = cherche.replace(/\s/g, '');
  return /^\+?\d+$/.test(chiffres) && client.telephone.replace(/\s/g, '').includes(chiffres);
}
