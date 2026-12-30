import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { AuthService } from './auth.service';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  constructor(
    private http: HttpClient,
    private authService: AuthService,
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    if (!token) throw new Error('Usuario no autenticado');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    });
  }

  // --- Usuarios ---
  listarUsuarios(incluirInactivos = true): Observable<any> {
    let params = new HttpParams();
    if (incluirInactivos) params = params.set('incluir_inactivos', 'true');
    return this.http.get(`${environment.apiBaseUrl}/usuarios`, {
      headers: this.getHeaders(),
      params,
    });
  }

  crearUsuario(data: {
    nombre: string;
    apellido: string;
    correo: string;
    usuario: string;
    contraseña: string;
    rol: string;
    departamento: string;
    puesto: string;
  }): Observable<any> {
    return this.http.post(`${environment.apiBaseUrl}/usuarios`, data, {
      headers: this.getHeaders(),
    });
  }

  editarUsuario(id_usuario: number, campos: Partial<{
    nombre: string;
    apellido: string;
    correo: string;
    departamento: string;
    puesto: string;
    rol: string;
  }>): Observable<any> {
    return this.http.patch(
      `${environment.apiBaseUrl}/usuarios/${id_usuario}`,
      campos,
      { headers: this.getHeaders() },
    );
  }

  cambiarEstadoUsuario(id_usuario: number, activo: boolean): Observable<any> {
    return this.http.patch(
      `${environment.apiBaseUrl}/usuarios/${id_usuario}/estado`,
      { activo },
      { headers: this.getHeaders() },
    );
  }

  resetearPassword(id_usuario: number, contraseña: string): Observable<any> {
    return this.http.patch(
      `${environment.apiBaseUrl}/usuarios/${id_usuario}/password`,
      { contraseña },
      { headers: this.getHeaders() },
    );
  }

  // --- Catálogo SLA ---
  listarTiposSla(soloActivos = false): Observable<any> {
    let params = new HttpParams();
    if (soloActivos) params = params.set('solo_activos', 'true');
    return this.http.get(`${environment.apiBaseUrl}/sla-tipos-problema`, {
      headers: this.getHeaders(),
      params,
    });
  }

  crearTipoSla(data: {
    tipo_problema: string;
    tiempo_minimo_horas: number;
    tiempo_maximo_horas: number;
  }): Observable<any> {
    return this.http.post(`${environment.apiBaseUrl}/sla-tipos-problema`, data, {
      headers: this.getHeaders(),
    });
  }

  editarTipoSla(id_sla_tipo: number, campos: Partial<{
    tipo_problema: string;
    tiempo_minimo_horas: number;
    tiempo_maximo_horas: number;
    activo: boolean;
  }>): Observable<any> {
    return this.http.patch(
      `${environment.apiBaseUrl}/sla-tipos-problema/${id_sla_tipo}`,
      campos,
      { headers: this.getHeaders() },
    );
  }

  // --- Auditoría ---
  listarAuditoria(limit = 50, offset = 0): Observable<any> {
    const params = new HttpParams()
      .set('limit', String(limit))
      .set('offset', String(offset));
    return this.http.get(`${environment.apiBaseUrl}/auditoria`, {
      headers: this.getHeaders(),
      params,
    });
  }

  // --- Tokens del asistente ---
  listarTokens(): Observable<any> {
    return this.http.get(`${environment.apiBaseUrl}/tokens`, {
      headers: this.getHeaders(),
    });
  }

  listarUsosToken(id_token: number, limit = 50, offset = 0): Observable<any> {
    const params = new HttpParams()
      .set('limit', String(limit))
      .set('offset', String(offset));
    return this.http.get(`${environment.apiBaseUrl}/tokens/${id_token}/usos`, {
      headers: this.getHeaders(),
      params,
    });
  }

  anularToken(id_token: number): Observable<any> {
    return this.http.delete(`${environment.apiBaseUrl}/tokens/${id_token}`, {
      headers: this.getHeaders(),
    });
  }

  // --- Catálogo tipos de dispositivo ---
  listarTiposDispositivo(soloActivos = false): Observable<any> {
    let params = new HttpParams();
    if (soloActivos) params = params.set('solo_activos', 'true');
    return this.http.get(`${environment.apiBaseUrl}/tipos-dispositivo`, {
      headers: this.getHeaders(),
      params,
    });
  }

  crearTipoDispositivo(nombre: string): Observable<any> {
    return this.http.post(
      `${environment.apiBaseUrl}/tipos-dispositivo`,
      { nombre },
      { headers: this.getHeaders() },
    );
  }

  editarTipoDispositivo(
    id_tipo_dispositivo: number,
    campos: Partial<{ nombre: string; activo: boolean }>,
  ): Observable<any> {
    return this.http.patch(
      `${environment.apiBaseUrl}/tipos-dispositivo/${id_tipo_dispositivo}`,
      campos,
      { headers: this.getHeaders() },
    );
  }
}
