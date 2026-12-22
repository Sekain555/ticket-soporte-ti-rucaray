import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { AdminService } from 'src/app/services/admin.service';
import { AuthService } from 'src/app/services/auth.service';
import { PermissionsService } from 'src/app/services/permissions.service';
import { DiaHorario, HorarioService } from 'src/app/services/horario.service';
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

  // Horario de disponibilidad (solo el propio, y solo soporte o admin)
  readonly nombresDias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  horario: DiaHorario[] = [];
  horarioConfigurado: boolean = false;
  guardandoHorario: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private adminService: AdminService,
    private historialService: HistorialService,
    private permissions: PermissionsService,
    private horarioService: HorarioService,
    private alertCtrl: AlertController,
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
    if (this.puedeConfigurarHorario) this.cargarHorario();
  }

  get puedeConfigurarHorario(): boolean {
    const rol = this.authService.getRol();
    return this.esPropio && (rol === 'soporte' || rol === 'admin');
  }

  private horarioInicial(): DiaHorario[] {
    // Punto de partida editable: lunes a viernes, dos franjas. No se guarda hasta pulsar "Guardar"
    return this.nombresDias.map((_, i) => ({
      dia_semana: i,
      atiende: i < 5,
      inicio_1: i < 5 ? '08:00' : null,
      fin_1: i < 5 ? '13:00' : null,
      inicio_2: i < 5 ? '14:00' : null,
      fin_2: i < 5 ? '18:00' : null,
    }));
  }

  cargarHorario() {
    this.horarioService.obtenerMiHorario().subscribe({
      next: (resp) => {
        this.horarioConfigurado = !!resp.horario;
        this.horario = resp.horario
          ? resp.horario.map((d) => ({ ...d }))
          : this.horarioInicial();
      },
      error: () => this.mostrarToast('No se pudo cargar tu horario.'),
    });
  }

  cambiarAtiende(d: DiaHorario) {
    if (d.atiende && !d.inicio_1) {
      d.inicio_1 = '08:00';
      d.fin_1 = '13:00';
    }
  }

  guardarHorario() {
    if (this.guardandoHorario) return;
    const dias = this.horario.map((d) => ({
      dia_semana: d.dia_semana,
      atiende: d.atiende,
      inicio_1: d.atiende ? d.inicio_1 || null : null,
      fin_1: d.atiende ? d.fin_1 || null : null,
      inicio_2: d.atiende ? d.inicio_2 || null : null,
      fin_2: d.atiende ? d.fin_2 || null : null,
    }));
    this.guardandoHorario = true;
    this.horarioService.guardarMiHorario(dias).subscribe({
      next: (resp) => {
        this.guardandoHorario = false;
        this.horarioConfigurado = true;
        this.horario = resp.horario.map((d) => ({ ...d }));
        this.mostrarToast('Horario guardado.', 'success');
      },
      error: (err) => {
        this.guardandoHorario = false;
        this.mostrarToast(err?.error?.detail || 'No se pudo guardar el horario.');
      },
    });
  }

  async quitarHorario() {
    const alert = await this.alertCtrl.create({
      header: 'Quitar horario',
      message: 'Se te considerará disponible en todo momento y no se mostrarán advertencias al asignarte tickets.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Quitar',
          role: 'destructive',
          handler: () => {
            this.horarioService.quitarMiHorario().subscribe({
              next: () => {
                this.horarioConfigurado = false;
                this.horario = this.horarioInicial();
                this.mostrarToast('Horario quitado.', 'success');
              },
              error: () => this.mostrarToast('No se pudo quitar el horario.'),
            });
          },
        },
      ],
    });
    await alert.present();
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

  private async mostrarToast(message: string, color: string = 'danger') {
    const toast = await this.toastCtrl.create({
      message,
      color,
      duration: 3000,
    });
    toast.present();
  }
}
