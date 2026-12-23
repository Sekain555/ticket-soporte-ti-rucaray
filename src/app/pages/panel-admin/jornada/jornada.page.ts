import { Component, OnInit } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { DiaTurno, Feriado, Jornada, JornadaService } from 'src/app/services/jornada.service';

@Component({
  selector: 'app-jornada',
  templateUrl: './jornada.page.html',
  styleUrls: ['./jornada.page.scss'],
  standalone: false,
})
export class JornadaPage implements OnInit {
  readonly nombresDias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  cargada: boolean = false;
  configurada: boolean = false;
  turnoNocheActivo: boolean = false;
  turnos: { titulo: string; dias: DiaTurno[] }[] = [];
  guardando: boolean = false;

  anio: number = new Date().getFullYear();
  readonly anios = [this.anio - 1, this.anio, this.anio + 1, this.anio + 2];
  feriados: Feriado[] = [];
  nuevaFecha: string = '';
  nuevaDescripcion: string = '';

  constructor(
    private jornadaService: JornadaService,
    private toastCtrl: ToastController,
  ) {}

  ngOnInit() {
    this.jornadaService.obtener().subscribe({
      next: (j) => this.aplicar(j),
      error: (err) => this.mostrarError(err, 'No se pudo cargar la jornada.'),
    });
    this.cargarFeriados();
  }

  private aplicar(j: Jornada) {
    this.configurada = j.configurada;
    this.turnoNocheActivo = j.turno_noche_activo;
    // Sin jornada guardada se propone lunes a viernes; no se aplica hasta pulsar "Guardar"
    const dia = j.configurada
      ? j.dia
      : j.dia.map((d, i) => (i < 5 ? { ...d, trabaja: true, inicio: '08:00', fin: '18:00' } : d));
    this.turnos = [
      { titulo: 'Turno de día', dias: dia },
      { titulo: 'Turno de noche', dias: j.noche },
    ];
    this.cargada = true;
  }

  guardar() {
    if (this.guardando) return;
    const limpiar = (dias: DiaTurno[]) =>
      dias.map((d) => ({
        dia_semana: d.dia_semana,
        trabaja: d.trabaja,
        inicio: d.trabaja ? d.inicio || null : null,
        fin: d.trabaja ? d.fin || null : null,
      }));
    this.guardando = true;
    this.jornadaService.guardar(limpiar(this.turnos[0].dias), limpiar(this.turnos[1].dias)).subscribe({
      next: (j) => {
        this.guardando = false;
        this.aplicar(j);
        this.mostrarToast('Jornada guardada.', 'success');
      },
      error: (err) => {
        this.guardando = false;
        this.mostrarError(err, 'No se pudo guardar la jornada.');
      },
    });
  }

  cambiarTurnoNoche(activo: boolean) {
    this.jornadaService.cambiarTurnoNoche(activo).subscribe({
      next: (j) => {
        this.turnoNocheActivo = j.turno_noche_activo;
        this.mostrarToast(activo ? 'Turno de noche activado.' : 'Turno de noche desactivado.', 'success');
      },
      error: (err) => {
        this.turnoNocheActivo = !activo;
        this.mostrarError(err, 'No se pudo cambiar el turno de noche.');
      },
    });
  }

  cargarFeriados() {
    this.jornadaService.listarFeriados(this.anio).subscribe({
      next: (f) => (this.feriados = f),
      error: (err) => this.mostrarError(err, 'No se pudieron cargar los feriados.'),
    });
  }

  agregarFeriado() {
    if (!this.nuevaFecha) {
      this.mostrarToast('Debes seleccionar una fecha.', 'warning');
      return;
    }
    this.jornadaService.agregarFeriado(this.nuevaFecha, this.nuevaDescripcion.trim() || undefined).subscribe({
      next: () => {
        this.anio = Number(this.nuevaFecha.substring(0, 4));
        this.nuevaFecha = '';
        this.nuevaDescripcion = '';
        this.cargarFeriados();
      },
      error: (err) => this.mostrarError(err, 'No se pudo agregar el feriado.'),
    });
  }

  alternarFeriado(f: Feriado) {
    const peticion = f.activo
      ? this.jornadaService.quitarFeriado(f.fecha)
      : this.jornadaService.agregarFeriado(f.fecha);
    peticion.subscribe({
      next: (lista) => (this.feriados = lista),
      error: (err) => this.mostrarError(err, 'No se pudo cambiar el feriado.'),
    });
  }

  formatearFecha(fecha: string): string {
    return new Date(fecha + 'T00:00:00').toLocaleDateString('es-CL', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  }

  private mostrarError(err: any, porDefecto: string) {
    this.mostrarToast(err?.error?.detail || porDefecto, 'danger');
  }

  private async mostrarToast(mensaje: string, color: string = 'warning') {
    const toast = await this.toastCtrl.create({ message: mensaje, color, duration: 3000 });
    toast.present();
  }
}
