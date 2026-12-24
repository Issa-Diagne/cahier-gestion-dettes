import { Client } from './client.model';
import { Paiement } from './paiement.model';

/** Les montants sont en francs CFA, toujours entiers. Les dates sont au format AAAA-MM-JJ. */
export interface Dette {
  id: string;
  clientId: string;
  motif: string;
  montant: number;
  date: string;
  echeance: string | null;
}

export type DetteSaisie = Omit<Dette, 'id' | 'clientId'>;

export type Statut = 'non-payee' | 'en-cours' | 'soldee';

/** Une dette avec tout ce qui se déduit de ses paiements. Rien de tout cela n'est enregistré. */
export interface DetteSuivie extends Dette {
  client: Client;
  paiements: Paiement[];
  paye: number;
  reste: number;
  statut: Statut;
  enRetard: boolean;
}
