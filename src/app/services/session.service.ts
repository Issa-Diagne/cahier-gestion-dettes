import { Injectable, signal } from '@angular/core';

export type Role = 'gerant' | 'vendeur';
export type Action = 'voirBilan' | 'gererClients' | 'supprimer' | 'reinitialiser';

const DROITS: Record<Role, readonly Action[]> = {
  gerant: ['voirBilan', 'gererClients', 'supprimer', 'reinitialiser'],
  vendeur: [],
};

const CLE = 'cahier-de-dettes.role';

/**
 * Le profil utilisé dans la boutique. Tout se passe dans le navigateur, sans serveur :
 * cela organise l'interface et évite les erreurs, mais ne remplace pas une vraie connexion.
 */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly _role = signal<Role>(this.lire());
  readonly role = this._role.asReadonly();

  peut(action: Action): boolean {
    return DROITS[this._role()].includes(action);
  }

  changer(role: Role): void {
    this._role.set(role);
    try {
      localStorage.setItem(CLE, role);
    } catch {
      // Stockage indisponible : le profil reste valable jusqu'à la fermeture de la page.
    }
  }

  private lire(): Role {
    try {
      return localStorage.getItem(CLE) === 'vendeur' ? 'vendeur' : 'gerant';
    } catch {
      return 'gerant';
    }
  }
}
