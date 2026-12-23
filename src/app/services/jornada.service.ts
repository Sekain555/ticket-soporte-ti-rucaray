import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { AlertController } from '@ionic/angular';
import { firstValueFrom, Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from 'src/environments/environment';

export interface DiaTurno {
  dia_semana: number;
  trabaja: boolean;
  inicio: string | null;
  fin: string | null;
}

export interface Jornada {
  configurada: boolean;
  turno_noche_activo: boolean;
  dia: DiaTurno[];
  noche: DiaTurno[];
}

export interface Feriado {
  fecha: string; // 'AAAA-MM-DD'
  descripcion: string;
  origen: 'calendario' | 'manual';
  activo: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class JornadaService {
  private readonly url = `${environment.apiBaseUrl}/jornada`;

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private alertCtrl: AlertController,
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    if (!token) throw new Error('Usuario no autenticado');
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  obtener(): Observable<Jornada> {
    return this.http.get<Jornada>(this.url, { headers: this.getHeaders() });
  }

  guardar(dia: DiaTurno[], noche: DiaTurno[]): Observable<Jornada> {
    return this.http.put<Jornada>(this.url, { dia, noche }, { headers: this.getHeaders() });
  }

  cambiarTurnoNoche(activo: boolean): Observable<Jornada> {
    return this.http.put<Jornada>(`${this.url}/turno-noche`, { activo }, { headers: this.getHeaders() });
  }

  listarFeriados(anio: number): Observable<Feriado[]> {
    const params = new HttpParams().set('anio', String(anio));
    return this.http.get<Feriado[]>(`${this.url}/feriados`, { headers: this.getHeaders(), params });
  }

  agregarFeriado(fecha: string, descripcion?: string): Observable<Feriado[]> {
    return this.http.post<Feriado[]>(
      `${this.url}/feriados`,
      { fecha, descripcion },
      { headers: this.getHeaders() },
    );
  }

  quitarFeriado(fecha: string): Observable<Feriado[]> {
    return this.http.delete<Feriado[]>(`${this.url}/feriados/${fecha}`, { headers: this.getHeaders() });
  }

  // Si el rango queda fuera de la jornada pide confirmación. Devuelve true si se puede seguir.
  async confirmarFueraDeJornada(
    fecha: string,
    horaInicio: string,
    horaFin: string,
    textoContinuar: string,
  ): Promise<boolean> {
    let motivo: string | null = null;
    try {
      const params = new HttpParams()
        .set('fecha', fecha)
        .set('hora_inicio', horaInicio)
        .set('hora_fin', horaFin);
      const resp = await firstValueFrom(
        this.http.get<{ fuera_jornada: boolean; motivo: string | null }>(`${this.url}/verificar`, {
          headers: this.getHeaders(),
          params,
        }),
      );
      motivo = resp.fuera_jornada ? resp.motivo : null;
    } catch {
      return true; // La advertencia nunca impide agendar
    }
    if (!motivo) return true;

    const alert = await this.alertCtrl.create({
      header: 'Fuera de jornada',
      message: `${motivo}. ¿Deseas continuar de todas formas?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: textoContinuar, role: 'confirm' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    return role === 'confirm';
  }
}
