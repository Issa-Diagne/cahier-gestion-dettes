import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Action, SessionService } from '../services/session.service';

/** Laisse passer si le profil a ce droit, sinon renvoie vers la liste des clients. */
export function reserveA(action: Action): CanActivateFn {
  return () => inject(SessionService).peut(action) || inject(Router).createUrlTree(['/clients']);
}
