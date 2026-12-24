import { Cahier } from './calculs';
import { decaler } from './dates';

/** Clients inventés, avec des dates calculées à partir du jour pour que la démo reste vivante. */
export function donneesDemo(aujourdhui: string): Cahier {
  const jour = (decalage: number) => decaler(aujourdhui, decalage);
  return {
    clients: [
      { id: 'c1', nom: 'Amadou Ba', telephone: '77 000 00 01', adresse: 'Dakar, Plateau' },
      { id: 'c2', nom: 'Fatou Diop', telephone: '78 000 00 02', adresse: 'Dakar, Almadies' },
      { id: 'c3', nom: 'Moussa Sall', telephone: '70 000 00 03', adresse: 'Dakar, Médina' },
      { id: 'c4', nom: 'Aïssatou Ndiaye', telephone: '76 000 00 04', adresse: 'Pikine' },
      { id: 'c5', nom: 'Ibrahima Fall', telephone: '77 000 00 05', adresse: 'Guédiawaye' },
      { id: 'c6', nom: 'Khady Sarr', telephone: '78 000 00 06', adresse: 'Rufisque' },
    ],
    dettes: [
      { id: 'd1', clientId: 'c1', motif: 'Riz 50 kg et huile 5 L', montant: 32500, date: jour(-41), echeance: jour(-11) },
      { id: 'd2', clientId: 'c1', motif: 'Sucre, lait en poudre', montant: 8750, date: jour(-6), echeance: jour(24) },
      { id: 'd3', clientId: 'c2', motif: 'Commande de boissons pour un baptême', montant: 64000, date: jour(-28), echeance: jour(2) },
      { id: 'd4', clientId: 'c3', motif: 'Pain et café du mois', montant: 12000, date: jour(-35), echeance: jour(-5) },
      { id: 'd5', clientId: 'c4', motif: 'Savon et détergent', montant: 6400, date: jour(-19), echeance: null },
      { id: 'd6', clientId: 'c5', motif: 'Gaz 12 kg', montant: 9500, date: jour(-3), echeance: jour(12) },
      { id: 'd7', clientId: 'c2', motif: 'Oignons et pommes de terre', montant: 14200, date: jour(-60), echeance: jour(-30) },
    ],
    paiements: [
      { id: 'p1', detteId: 'd1', montant: 10000, date: jour(-20) },
      { id: 'p2', detteId: 'd1', montant: 7500, date: jour(-8) },
      { id: 'p3', detteId: 'd3', montant: 24000, date: jour(-4) },
      { id: 'p4', detteId: 'd5', montant: 6400, date: jour(-2) },
      { id: 'p5', detteId: 'd7', montant: 14200, date: jour(-33) },
    ],
  };
}
