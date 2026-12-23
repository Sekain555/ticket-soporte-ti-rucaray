import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from 'src/environments/environment';

export interface AccionHistorial {
  accion: string;
  entidad_tipo: string;
  etiqueta: string;
}

export interface EventoHistorial {
  id_evento: number;
  accion: string;
  entidad_tipo: string;
  entidad_id: number | null;
  detalle: string | null;
  fecha: string;
  etiqueta: string;
}

export interface RespuestaHistorial {
  eventos: EventoHistorial[];
  total: number;
  limit: number;
  offset: number;
}

export interface FiltrosHistorial {
  accion?: string;
  desde?: string;
  hasta?: string;
  limit?: number;
  offset?: number;
}

@Injectable({
  providedIn: 'root',
})
export class HistorialService {
  constructor(
    private http: HttpClient,
    private authService: AuthService,
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    if (!token) throw new Error('Usuario no autenticado');
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  listarAcciones(): Observable<AccionHistorial[]> {
    return this.http.get<AccionHistorial[]>(
      `${environment.apiBaseUrl}/historial/acciones`,
      { headers: this.getHeaders() },
    );
  }

  obtenerHistorial(
    idUsuario: number,
    filtros: FiltrosHistorial = {},
  ): Observable<RespuestaHistorial> {
    let params = new HttpParams();
    if (filtros.accion) params = params.set('accion', filtros.accion);
    if (filtros.desde) params = params.set('desde', filtros.desde);
    if (filtros.hasta) params = params.set('hasta', filtros.hasta);
    if (filtros.limit != null) params = params.set('limit', String(filtros.limit));
    if (filtros.offset != null) params = params.set('offset', String(filtros.offset));
    return this.http.get<RespuestaHistorial>(
      `${environment.apiBaseUrl}/usuarios/${idUsuario}/historial`,
      { headers: this.getHeaders(), params },
    );
  }
}
