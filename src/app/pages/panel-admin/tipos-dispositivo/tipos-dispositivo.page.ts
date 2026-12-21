import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { AdminService } from 'src/app/services/admin.service';

@Component({
  selector: 'app-tipos-dispositivo',
  templateUrl: './tipos-dispositivo.page.html',
  styleUrls: ['./tipos-dispositivo.page.scss'],
  standalone: false,
})
export class TiposDispositivoPage implements OnInit {
  tipos: any[] = [];
  nuevoNombre: string = '';
  guardando: boolean = false;

  constructor(
    private adminService: AdminService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
  ) {}

  ngOnInit() {
    this.cargarTipos();
  }

  cargarTipos() {
    this.adminService.listarTiposDispositivo(false).subscribe({
      next: (resp) => (this.tipos = resp || []),
      error: (err) => this.mostrarToast(err?.error?.detail || 'No se pudieron cargar los tipos.', 'danger'),
    });
  }

  crear() {
    const nombre = this.nuevoNombre.trim();
    if (!nombre || this.guardando) {
      if (!nombre) this.mostrarToast('Escribe el nombre del tipo.', 'warning');
      return;
    }
    this.guardando = true;
    this.adminService.crearTipoDispositivo(nombre).subscribe({
      next: () => {
        this.guardando = false;
        this.nuevoNombre = '';
        this.mostrarToast('Tipo de dispositivo creado.', 'success');
        this.cargarTipos();
      },
      error: (err) => {
        this.guardando = false;
        this.mostrarToast(err?.error?.detail || 'No se pudo crear el tipo.', 'danger');
      },
    });
  }

  async renombrar(t: any) {
    const alert = await this.alertCtrl.create({
      header: 'Renombrar tipo',
      message: 'Los dispositivos que usan este tipo se actualizarán con el nuevo nombre.',
      inputs: [{ name: 'nombre', type: 'text', value: t.nombre }],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          role: 'confirm',
          handler: (data) => {
            const nombre = (data.nombre || '').trim();
            if (!nombre) {
              this.mostrarToast('El nombre es obligatorio.', 'warning');
              return false;
            }
            if (nombre === t.nombre) return true;
            this.adminService.editarTipoDispositivo(t.id_tipo_dispositivo, { nombre }).subscribe({
              next: () => {
                this.mostrarToast('Tipo actualizado.', 'success');
                this.cargarTipos();
              },
              error: (err) => this.mostrarToast(err?.error?.detail || 'No se pudo actualizar.', 'danger'),
            });
            return true;
          },
        },
      ],
    });
    await alert.present();
  }

  alternarActivo(t: any) {
    this.adminService.editarTipoDispositivo(t.id_tipo_dispositivo, { activo: !t.activo }).subscribe({
      next: () => this.cargarTipos(),
      error: (err) => this.mostrarToast(err?.error?.detail || 'No se pudo cambiar el estado.', 'danger'),
    });
  }

  private async mostrarToast(mensaje: string, color: string = 'warning') {
    const toast = await this.toastCtrl.create({ message: mensaje, color, duration: 3000 });
    toast.present();
  }
}
