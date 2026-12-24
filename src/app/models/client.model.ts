export interface Client {
  id: string;
  nom: string;
  telephone: string;
  adresse: string;
}

export type ClientSaisi = Omit<Client, 'id'>;
