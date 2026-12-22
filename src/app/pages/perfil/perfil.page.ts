import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { AdminService } from 'src/app/services/admin.service';
import { AuthService } from 'src/app/services/auth.service';
import { PermissionsService } from 'src/app/services/permissions.service';
import {
  AccionHistorial,
  EventoHistorial,
  HistorialService,
} from 'src/app/services/historial.service';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  standalone: false,
})
export class PerfilPage implements OnInit {
  private readonly tamanoPagina = 20;

  idUsuario: number = 0;
  esPropio: boolean = true;
  usuario: any = null;

  acciones: AccionHistorial[] = [];
  eventos: EventoHistorial[] = [];
  total: number = 0;
  cargando: boolean = false;
  filtroAccion: string = '';
  filtroDesde: string = '';
  filtroHasta: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private adminService: AdminService,
    private historialService: HistorialService,
    private permissions: PermissionsService,
    private toastCtrl: ToastController,
  ) {}

  ngOnInit() {
    const miId = Number(this.authService.getIdUsuario());
    const param = this.route.snapshot.paramMap.get('id_usuario');
    const idSolicitado = param ? Number(param) : miId;

    // Solo un admin puede abrir el perfil de otra persona
    if (idSolicitado !== miId && !this.permissions.canAccessAdminPanel()) {
      this.router.navigate(['/perfil'], { replaceUrl: true });
      return;
    }

    this.idUsuario = idSolicitado;
    this.esPropio = idSolicitado === miId;
    this.cargarUsuario();

    this.historialService.listarAcciones().subscribe({
      next: (resp) => (this.acciones = resp || []),
      error: () => {},
    });
    this.cargarHistorial(true);
  }

  get hayMas(): boolean {
    return this.eventos.length < this.total;
  }

  get nombreCompleto(): string {
    return this.usuario ? `${this.usuario.nombre} ${this.usuario.apellido}` : '';
  }

  etiquetaRol(rol: string): string {
    return rol === 'usuario_rucaray' ? 'usuario' : rol;
  }

  private cargarUsuario() {
    if (this.esPropio) {
      this.usuario = {
        nombre: this.authService.getNombre(),
        apellido: this.authService.getApellido(),
        correo: this.authService.getCorreo(),
        usuario: this.authService.getUsuario(),
        rol: this.authService.getRol(),
      };
      return;
    }
    this.adminService.listarUsuarios(true).subscribe({
      next: (resp) => {
        this.usuario =
          (resp || []).find((u: any) => u.id_usuario === this.idUsuario) || null;
      },
      error: () => this.mostrarToast('No se pudieron cargar los datos del usuario.'),
    });
  }

  aplicarFiltros() {
    this.cargarHistorial(true);
  }

  limpiarFiltros() {
    this.filtroAccion = '';
    this.filtroDesde = '';
    this.filtroHasta = '';
    this.cargarHistorial(true);
  }

  cargarHistorial(reiniciar: boolean = false) {
    if (this.cargando) return;
    if (reiniciar) this.eventos = [];
    if (this.filtroDesde && this.filtroHasta && this.filtroDesde > this.filtroHasta) {
      this.mostrarToast('La fecha "desde" no puede ser posterior a "hasta".');
      return;
    }
    this.cargando = true;
    this.historialService
      .obtenerHistorial(this.idUsuario, {
        accion: this.filtroAccion || undefined,
        desde: this.filtroDesde || undefined,
        hasta: this.filtroHasta || undefined,
        limit: this.tamanoPagina,
        offset: this.eventos.length,
      })
      .subscribe({
        next: (resp) => {
          this.eventos = [...this.eventos, ...resp.eventos];
          this.total = resp.total;
          this.cargando = false;
        },
        error: (err) => {
          this.cargando = false;
          this.mostrarToast(err?.error?.detail || 'No se pudo cargar el historial.');
        },
      });
  }

  // Ruta de la entidad sobre la que se hizo la acción
  rutaEntidad(e: EventoHistorial): any[] | null {
    if (!e.entidad_id) return null;
    switch (e.entidad_tipo) {
      case 'ticket':
        return ['/detalle-ticket', e.entidad_id];
      case 'mantencion':
        return ['/detalle-agenda-mant', e.entidad_id];
      case 'dispositivo':
        return ['/detalle-dispositivo', e.entidad_id];
      default:
        return null;
    }
  }

  etiquetaEntidad(e: EventoHistorial): string {
    const nombres: Record<string, string> = {
      ticket: 'Ticket',
      mantencion: 'Mantención',
      dispositivo: 'Dispositivo',
    };
    return `${nombres[e.entidad_tipo] || e.entidad_tipo} #${e.entidad_id}`;
  }

  private async mostrarToast(message: string) {
    const toast = await this.toastCtrl.create({
      message,
      color: 'danger',
      duration: 3000,
    });
    toast.present();
  }
}
