import { Component, OnInit } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { AdminService } from 'src/app/services/admin.service';

@Component({
  selector: 'app-auditoria',
  templateUrl: './auditoria.page.html',
  styleUrls: ['./auditoria.page.scss'],
  standalone: false,
})
export class AuditoriaPage implements OnInit {
  private readonly tamanoPagina = 50;
  private readonly etiquetas: Record<string, string> = {
    crear_usuario: 'Creó un usuario',
    editar_usuario: 'Editó un usuario',
    cambiar_rol: 'Cambió el rol de un usuario',
    inhabilitar_usuario: 'Inhabilitó un usuario',
    reactivar_usuario: 'Reactivó un usuario',
    reset_password: 'Reseteó una contraseña',
    crear_tipo_sla: 'Creó un tipo de SLA',
    editar_tipo_sla: 'Editó un tipo de SLA',
    crear_tipo_dispositivo: 'Creó un tipo de dispositivo',
    editar_tipo_dispositivo: 'Editó un tipo de dispositivo',
    editar_jornada: 'Editó la jornada laboral',
    cambiar_turno_noche: 'Cambió el turno de noche',
    agregar_feriado: 'Agregó un feriado',
    quitar_feriado: 'Quitó un feriado',
    emitir_token: 'Generó un token del asistente',
    revocar_token: 'Anuló un token del asistente',
  };

  registros: any[] = [];
  hayMas: boolean = false;
  cargando: boolean = false;

  constructor(
    private adminService: AdminService,
    private toastCtrl: ToastController,
  ) {}

  ngOnInit() {
    this.cargar(true);
  }

  etiqueta(accion: string): string {
    return this.etiquetas[accion] || accion;
  }

  cargar(reiniciar: boolean = false) {
    if (this.cargando) return;
    if (reiniciar) this.registros = [];
    this.cargando = true;
    this.adminService.listarAuditoria(this.tamanoPagina, this.registros.length).subscribe({
      next: (resp) => {
        const nuevos = resp || [];
        this.registros = [...this.registros, ...nuevos];
        this.hayMas = nuevos.length === this.tamanoPagina;
        this.cargando = false;
      },
      error: async (err) => {
        this.cargando = false;
        const toast = await this.toastCtrl.create({
          message: err?.error?.detail || 'No se pudo cargar la auditoría.',
          color: 'danger',
          duration: 3000,
        });
        toast.present();
      },
    });
  }
}
