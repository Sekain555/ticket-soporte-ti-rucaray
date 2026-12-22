import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from 'src/environments/environment';

export interface DiaHorario {
  dia_semana: number;
  dia?: string;
  atiende: boolean;
  inicio_1: string | null;
  fin_1: string | null;
  inicio_2: string | null;
  fin_2: string | null;
}

export interface Disponibilidad {
  configurado: boolean;
  disponible: boolean;
  vuelve: string | null; // 'AAAA-MM-DD HH:MM'
}

@Injectable({
  providedIn: 'root',
})
export class HorarioService {
  constructor(
    private http: HttpClient,
    private authService: AuthService,
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    if (!token) throw new Error('Usuario no autenticado');
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  obtenerMiHorario(): Observable<{ horario: DiaHorario[] | null }> {
    return this.http.get<{ horario: DiaHorario[] | null }>(
      `${environment.apiBaseUrl}/horario`,
      { headers: this.getHeaders() },
    );
  }

  guardarMiHorario(dias: DiaHorario[]): Observable<{ horario: DiaHorario[] }> {
    return this.http.put<{ horario: DiaHorario[] }>(
      `${environment.apiBaseUrl}/horario`,
      { dias },
      { headers: this.getHeaders() },
    );
  }

  quitarMiHorario(): Observable<{ horario: null }> {
    return this.http.delete<{ horario: null }>(
      `${environment.apiBaseUrl}/horario`,
      { headers: this.getHeaders() },
    );
  }

  obtenerDisponibilidad(idUsuario: number): Observable<Disponibilidad> {
    return this.http.get<Disponibilidad>(
      `${environment.apiBaseUrl}/usuarios/${idUsuario}/disponibilidad`,
      { headers: this.getHeaders() },
    );
  }

  // Texto de "cuándo vuelve a atender": "hoy a las 14:00", "mañana a las 08:00"
  // o "el lunes, 28 de diciembre a las 08:00"
  textoVuelve(vuelve: string | null, ahora: Date = new Date()): string {
    if (!vuelve) return 'no tiene días de atención configurados';
    const [fecha, hora] = vuelve.split(' ');
    const [a, m, d] = fecha.split('-').map(Number);
    const destino = new Date(a, m - 1, d);
    const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
    const diasDeDiferencia = Math.round((destino.getTime() - hoy.getTime()) / 86400000);

    if (diasDeDiferencia === 0) return `vuelve a atender hoy a las ${hora}`;
    if (diasDeDiferencia === 1) return `vuelve a atender mañana a las ${hora}`;
    const dia = destino.toLocaleDateString('es-CL', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
    return `vuelve a atender el ${dia} a las ${hora}`;
  }
}
