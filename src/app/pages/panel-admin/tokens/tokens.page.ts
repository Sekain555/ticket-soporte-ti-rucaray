import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { AdminService } from 'src/app/services/admin.service';

@Component({
  selector: 'app-tokens',
  templateUrl: './tokens.page.html',
  styleUrls: ['./tokens.page.scss'],
  standalone: false,
})
export class TokensPage implements OnInit {
  private readonly tamanoPagina = 50;
  private readonly colores: Record<string, string> = {
    activo: 'success',
    vencido: 'medium',
    anulado: 'medium',
  };

  tokens: any[] = [];
  cargando: boolean = false;

  // Consultas del token desplegado (uno a la vez)
  idAbierto: number | null = null;
  usos: any[] = [];
  hayMasUsos: boolean = false;
  cargandoUsos: boolean = false;

  constructor(
    private adminService: AdminService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
  ) {}

  ngOnInit() {
    this.cargar();
  }

  color(estado: string): string {
    return this.colores[estado] || 'medium';
  }

  cargar() {
    if (this.cargando) return;
    this.cargando = true;
    this.idAbierto = null;
    this.adminService.listarTokens().subscribe({
      next: (resp) => {
        this.tokens = resp || [];
        this.cargando = false;
      },
      error: (err) => {
        this.cargando = false;
        this.avisar(err?.error?.detail || 'No se pudieron cargar los tokens.', 'danger');
      },
    });
  }

  alternarUsos(token: any) {
    if (this.idAbierto === token.id_token) {
      this.idAbierto = null;
      return;
    }
    this.idAbierto = token.id_token;
    this.usos = [];
    this.hayMasUsos = false;
    this.cargarUsos();
  }

  cargarUsos() {
    const id = this.idAbierto;
    if (id === null) return;
    this.cargandoUsos = true;
    this.adminService.listarUsosToken(id, this.tamanoPagina, this.usos.length).subscribe({
      next: (resp) => {
        // La respuesta puede llegar después de abrir otro token
        if (id !== this.idAbierto) return;
        const nuevos = resp || [];
        this.usos = [...this.usos, ...nuevos];
        this.hayMasUsos = nuevos.length === this.tamanoPagina;
        this.cargandoUsos = false;
      },
      error: (err) => {
        this.cargandoUsos = false;
        this.avisar(err?.error?.detail || 'No se pudieron cargar las consultas.', 'danger');
      },
    });
  }

  async confirmarAnulacion(token: any) {
    const alert = await this.alertCtrl.create({
      header: 'Anular token',
      message: `El asistente de ${token.nombre} ${token.apellido} dejará de tener acceso de inmediato.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Anular', role: 'destructive', handler: () => this.anular(token) },
      ],
    });
    await alert.present();
  }

  private anular(token: any) {
    this.adminService.anularToken(token.id_token).subscribe({
      next: () => {
        this.avisar('Token anulado.', 'success');
        this.cargar();
      },
      error: (err) => {
        this.avisar(err?.error?.detail || 'No se pudo anular el token.', 'danger');
      },
    });
  }

  private async avisar(message: string, color: string) {
    const toast = await this.toastCtrl.create({ message, color, duration: 3000 });
    toast.present();
  }
}
