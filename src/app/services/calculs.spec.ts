import { Cahier, comptesClients, correspond, suivreDettes } from './calculs';
import { decaler } from './dates';

const client = { id: 'a1', nom: 'Aïssatou Ndiaye', telephone: '76 000 00 04', adresse: 'Pikine' };

function cahier(montant: number, versements: number[], echeance: string | null = null): Cahier {
  return {
    clients: [client],
    dettes: [{ id: 'd', clientId: 'a1', motif: 'Riz', montant, date: '2026-01-01', echeance }],
    paiements: versements.map((verse, i) => ({ id: `p${i}`, detteId: 'd', montant: verse, date: '2026-01-02' })),
  };
}

describe('suivreDettes', () => {
  it('déduit le reste et le statut des versements', () => {
    expect(suivreDettes(cahier(1000, []), '2026-02-01')[0]).toMatchObject({ reste: 1000, statut: 'non-payee' });
    expect(suivreDettes(cahier(1000, [300, 200]), '2026-02-01')[0]).toMatchObject({ paye: 500, reste: 500, statut: 'en-cours' });
    expect(suivreDettes(cahier(1000, [1000]), '2026-02-01')[0]).toMatchObject({ reste: 0, statut: 'soldee' });
  });

  it('compte un retard seulement après l’échéance, et jamais pour une dette soldée', () => {
    expect(suivreDettes(cahier(1000, [], '2026-02-01'), '2026-02-01')[0].enRetard).toBe(false);
    expect(suivreDettes(cahier(1000, [], '2026-02-01'), '2026-02-02')[0].enRetard).toBe(true);
    expect(suivreDettes(cahier(1000, [1000], '2026-02-01'), '2026-02-02')[0].enRetard).toBe(false);
    expect(suivreDettes(cahier(1000, []), '2030-01-01')[0].enRetard).toBe(false);
  });
});

describe('comptesClients', () => {
  it('place en premier le client qui doit le plus', () => {
    const autre = { ...client, id: 'b2', nom: 'Zeynab' };
    const donnees = { ...cahier(1000, []), clients: [autre, client] };
    const comptes = comptesClients(donnees.clients, suivreDettes(donnees, '2026-02-01'));
    expect(comptes.map((compte) => [compte.client.id, compte.reste])).toEqual([['a1', 1000], ['b2', 0]]);
  });
});

describe('correspond', () => {
  it('ignore les accents, les majuscules et les espaces du téléphone', () => {
    expect(correspond('aissatou', client)).toBe(true);
    expect(correspond('PIKINE', client)).toBe(true);
    expect(correspond('760000004', client)).toBe(true);
    expect(correspond('', client)).toBe(true);
    expect(correspond('moussa', client)).toBe(false);
  });
});

describe('decaler', () => {
  it('traverse les mois et les années', () => {
    expect(decaler('2026-12-31', 1)).toBe('2027-01-01');
    expect(decaler('2026-03-01', -1)).toBe('2026-02-28');
  });
});
