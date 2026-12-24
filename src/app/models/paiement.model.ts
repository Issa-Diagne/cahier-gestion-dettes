export interface Paiement {
  id: string;
  detteId: string;
  montant: number;
  date: string;
}

export type PaiementSaisi = Omit<Paiement, 'id' | 'detteId'>;
