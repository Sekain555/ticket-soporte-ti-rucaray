import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { AdminService } from 'src/app/services/admin.service';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-usuarios',
  templateUrl: './usuarios.page.html',
  styleUrls: ['./usuarios.page.scss'],
  standalone: false,
})
export class UsuariosPage implements OnInit {
  readonly roles = ['admin', 'soporte', 'directivo', 'usuario_rucaray'];

  usuarios: any[] = [];
  busqueda: string = '';
  mostrarFormulario: boolean = false;
  editandoId: number | null = null;
  guardando: boolean = false;
  miId: number = 0;
  form = this.formVacio();

  constructor(
    private adminService: AdminService,
    private authService: AuthService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
  ) {}

  ngOnInit() {
    this.miId = Number(this.authService.getIdUsuario());
    this.cargarUsuarios();
  }

  private formVacio() {
    return {
      nombre: '',
      apellido: '',
      correo: '',
      usuario: '',
      clave: '',
      rol: 'usuario_rucaray',
      departamento: '',
      puesto: '',
    };
  }

  etiquetaRol(rol: string): string {
    return rol === 'usuario_rucaray' ? 'usuario' : rol;
  }

  get usuariosFiltrados(): any[] {
    const q = this.busqueda.trim().toLowerCase();
    if (!q) return this.usuarios;
    return this.usuarios.filter((u) =>
      [u.nombre, u.apellido, u.usuario, u.correo, u.departamento, u.puesto]
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  }

  cargarUsuarios() {
    this.adminService.listarUsuarios(true).subscribe({
      next: (resp) => (this.usuarios = resp || []),
      error: (err) => this.mostrarToast(this.mensajeError(err, 'No se pudieron cargar los usuarios.'), 'danger'),
    });
  }

  nuevoUsuario() {
    this.editandoId = null;
    this.form = this.formVacio();
    this.mostrarFormulario = true;
  }

  editarUsuario(u: any) {
    this.editandoId = u.id_usuario;
    this.form = {
      nombre: u.nombre || '',
      apellido: u.apellido || '',
      correo: u.correo || '',
      usuario: u.usuario || '',
      clave: '',
      rol: u.rol,
      departamento: u.departamento || '',
      puesto: u.puesto || '',
    };
    this.mostrarFormulario = true;
  }

  cancelarFormulario() {
    this.mostrarFormulario = false;
    this.editandoId = null;
  }

  guardar() {
    if (this.guardando) return;
    const f = this.form;
    if (!f.nombre.trim() || !f.apellido.trim() || !f.correo.trim()) {
      this.mostrarToast('Nombre, apellido y correo son obligatorios.', 'warning');
      return;
    }

    if (this.editandoId === null) {
      if (!f.usuario.trim() || f.clave.length < 6) {
        this.mostrarToast('Indica un usuario y una contraseña de al menos 6 caracteres.', 'warning');
        return;
      }
      this.ejecutar(this.adminService.crearUsuario({
        nombre: f.nombre.trim(),
        apellido: f.apellido.trim(),
        correo: f.correo.trim(),
        usuario: f.usuario.trim(),
        contraseña: f.clave,
        rol: f.rol,
        departamento: f.departamento.trim(),
        puesto: f.puesto.trim(),
      }), 'Usuario creado.');
    } else {
      const campos: any = {
        nombre: f.nombre.trim(),
        apellido: f.apellido.trim(),
        correo: f.correo.trim(),
        departamento: f.departamento.trim(),
        puesto: f.puesto.trim(),
      };
      // El backend impide cambiar el propio rol: solo se envía si es otro usuario
      if (this.editandoId !== this.miId) campos.rol = f.rol;
      this.ejecutar(this.adminService.editarUsuario(this.editandoId, campos), 'Usuario actualizado.');
    }
  }

  private ejecutar(peticion: any, mensajeOk: string) {
    this.guardando = true;
    peticion.subscribe({
      next: () => {
        this.guardando = false;
        this.mostrarFormulario = false;
        this.editandoId = null;
        this.mostrarToast(mensajeOk, 'success');
        this.cargarUsuarios();
      },
      error: (err: any) => {
        this.guardando = false;
        this.mostrarToast(this.mensajeError(err, 'No se pudo guardar.'), 'danger');
      },
    });
  }

  async cambiarEstado(u: any) {
    const activar = !u.activo;
    const alert = await this.alertCtrl.create({
      header: activar ? 'Reactivar usuario' : 'Inhabilitar usuario',
      message: activar
        ? `${u.nombre} ${u.apellido} podrá volver a iniciar sesión.`
        : `${u.nombre} ${u.apellido} no podrá iniciar sesión y perderá el acceso de inmediato.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: activar ? 'Reactivar' : 'Inhabilitar',
          role: 'confirm',
          handler: () => {
            this.adminService.cambiarEstadoUsuario(u.id_usuario, activar).subscribe({
              next: () => {
                this.mostrarToast(activar ? 'Usuario reactivado.' : 'Usuario inhabilitado.', 'success');
                this.cargarUsuarios();
              },
              error: (err) => this.mostrarToast(this.mensajeError(err, 'No se pudo cambiar el estado.'), 'danger'),
            });
          },
        },
      ],
    });
    await alert.present();
  }

  async resetearPassword(u: any) {
    const alert = await this.alertCtrl.create({
      header: 'Resetear contraseña',
      message: `Define la nueva contraseña de ${u.nombre} ${u.apellido}.`,
      inputs: [
        { name: 'contraseña', type: 'password', placeholder: 'Nueva contraseña (mín. 6 caracteres)' },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          role: 'confirm',
          handler: (data) => {
            if (!data.contraseña || data.contraseña.length < 6) {
              this.mostrarToast('La contraseña debe tener al menos 6 caracteres.', 'warning');
              return false;
            }
            this.adminService.resetearPassword(u.id_usuario, data.contraseña).subscribe({
              next: () => this.mostrarToast('Contraseña actualizada.', 'success'),
              error: (err) => this.mostrarToast(this.mensajeError(err, 'No se pudo resetear la contraseña.'), 'danger'),
            });
            return true;
          },
        },
      ],
    });
    await alert.present();
  }

  private mensajeError(err: any, porDefecto: string): string {
    return err?.error?.detail || porDefecto;
  }

  private async mostrarToast(mensaje: string, color: string = 'warning') {
    const toast = await this.toastCtrl.create({ message: mensaje, color, duration: 3000 });
    toast.present();
  }
}
