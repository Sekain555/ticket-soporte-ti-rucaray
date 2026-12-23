import { Component, OnInit } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { AdminService } from 'src/app/services/admin.service';

@Component({
  selector: 'app-sla',
  templateUrl: './sla.page.html',
  styleUrls: ['./sla.page.scss'],
  standalone: false,
})
export class SlaPage implements OnInit {
  tipos: any[] = [];
  mostrarFormulario: boolean = false;
  editandoId: number | null = null;
  guardando: boolean = false;
  form = this.formVacio();

  constructor(
    private adminService: AdminService,
    private toastCtrl: ToastController,
  ) {}

  ngOnInit() {
    this.cargarTipos();
  }

  private formVacio() {
    return { tipo_problema: '', tiempo_minimo_horas: null as number | null, tiempo_maximo_horas: null as number | null };
  }

  cargarTipos() {
    this.adminService.listarTiposSla(false).subscribe({
      next: (resp) => (this.tipos = resp || []),
      error: (err) => this.mostrarToast(err?.error?.detail || 'No se pudieron cargar los tipos de SLA.', 'danger'),
    });
  }

  nuevoTipo() {
    this.editandoId = null;
    this.form = this.formVacio();
    this.mostrarFormulario = true;
  }

  editarTipo(t: any) {
    this.editandoId = t.id_sla;
    this.form = {
      tipo_problema: t.tipo_problema,
      tiempo_minimo_horas: t.tiempo_minimo_horas,
      tiempo_maximo_horas: t.tiempo_maximo_horas,
    };
    this.mostrarFormulario = true;
  }

  cancelarFormulario() {
    this.mostrarFormulario = false;
    this.editandoId = null;
  }

  guardar() {
    if (this.guardando) return;
    const { tipo_problema, tiempo_minimo_horas: min, tiempo_maximo_horas: max } = this.form;

    if (!tipo_problema.trim()) {
      this.mostrarToast('El tipo de problema es obligatorio.', 'warning');
      return;
    }
    if (!Number.isInteger(min) || !Number.isInteger(max) || min! <= 0 || max! <= 0) {
      this.mostrarToast('Los tiempos deben ser horas enteras mayores a 0.', 'warning');
      return;
    }
    if (min! > max!) {
      this.mostrarToast('El tiempo mínimo no puede superar al máximo.', 'warning');
      return;
    }

    const datos = {
      tipo_problema: tipo_problema.trim(),
      tiempo_minimo_horas: min as number,
      tiempo_maximo_horas: max as number,
    };
    const peticion =
      this.editandoId === null
        ? this.adminService.crearTipoSla(datos)
        : this.adminService.editarTipoSla(this.editandoId, datos);

    this.guardando = true;
    peticion.subscribe({
      next: () => {
        this.guardando = false;
        this.mostrarFormulario = false;
        this.editandoId = null;
        this.mostrarToast('Tipo de SLA guardado.', 'success');
        this.cargarTipos();
      },
      error: (err) => {
        this.guardando = false;
        this.mostrarToast(err?.error?.detail || 'No se pudo guardar.', 'danger');
      },
    });
  }

  alternarActivo(t: any) {
    this.adminService.editarTipoSla(t.id_sla, { activo: !t.activo }).subscribe({
      next: () => this.cargarTipos(),
      error: (err) => this.mostrarToast(err?.error?.detail || 'No se pudo cambiar el estado.', 'danger'),
    });
  }

  private async mostrarToast(mensaje: string, color: string = 'warning') {
    const toast = await this.toastCtrl.create({ message: mensaje, color, duration: 3000 });
    toast.present();
  }
}
