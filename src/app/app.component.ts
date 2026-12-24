import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CahierService } from './services/cahier.service';
import { Role, SessionService } from './services/session.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
})
export class AppComponent {
  protected readonly session = inject(SessionService);
  protected readonly cahier = inject(CahierService);
  private readonly router = inject(Router);

  protected changerProfil(role: string): void {
    this.session.changer(role as Role);
    if (!this.session.peut('voirBilan') && this.router.url.startsWith('/bilan')) {
      this.router.navigate(['/clients']);
    }
  }
}
