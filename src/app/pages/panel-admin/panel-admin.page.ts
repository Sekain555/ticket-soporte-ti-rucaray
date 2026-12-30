import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-panel-admin',
  templateUrl: './panel-admin.page.html',
  styleUrls: ['./panel-admin.page.scss'],
  standalone: false,
})
export class PanelAdminPage implements OnInit {
  seccionActiva: string = 'usuarios';
  esAdmin: boolean = false;

  constructor(
    private router: Router,
    private authService: AuthService,
  ) {}

  ngOnInit() {
    const rol = this.authService.getRol();
    this.esAdmin = rol === 'admin';
    if (!this.esAdmin) {
      // El directivo solo tiene acceso a la jornada laboral
      if (rol !== 'directivo') {
        this.router.navigate(['/panel-principal']);
        return;
      }
      if (!this.router.url.includes('/jornada')) this.irA('jornada');
    }

    this.actualizarSeccionActiva();
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.actualizarSeccionActiva());
  }

  private actualizarSeccionActiva() {
    const url = this.router.url;
    if (url.includes('/sla')) this.seccionActiva = 'sla';
    else if (url.includes('/tipos-dispositivo')) this.seccionActiva = 'tipos-dispositivo';
    else if (url.includes('/auditoria')) this.seccionActiva = 'auditoria';
    else if (url.includes('/tokens')) this.seccionActiva = 'tokens';
    else if (url.includes('/jornada')) this.seccionActiva = 'jornada';
    else this.seccionActiva = 'usuarios';
  }

  irA(seccion: string) {
    this.router.navigate(['/panel-admin', seccion]);
  }
}