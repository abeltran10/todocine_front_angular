import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Seguidor } from '../models/siguidor.model';

export interface FollowState {
  siguiendo: boolean;
  cargando: boolean;
  error?: string;
}

@Injectable({ providedIn: 'root' })
export class UsuarioSeguidoresService {
  private baseUrl = `${environment.apiUrl}/usuarios`; 
  private readonly estados = signal<Map<string, FollowState>>(new Map());

  constructor(private http: HttpClient) {}

  getEstado(username: string): FollowState {
    return (
      this.estados().get(username) ?? {
        siguiendo: false,
        cargando: false,
      }
    );
  }

  limpiarCache(): void {
    this.estados.set(new Map());
  }

  cargarEstadoSiFalta(username: string): void {
    const actual = this.estados().get(username);
    if (actual || !username) return;

    this.setEstado(username, { siguiendo: false, cargando: true });

    this.http
      .get<Seguidor>(`${this.baseUrl}/${username}/siguiendo`)
      .subscribe({
        next: (response) => {
          this.setEstado(username, { siguiendo: response.siguiendo, cargando: false });
        },
        error: () => {
          this.setEstado(username, {
            siguiendo: false,
            cargando: false,
            error: 'No se pudo comprobar',
          });
        },
      });
  }

  toggleFollow(username: string): void {
    const actual = this.getEstado(username);
    const payload = {siguiendo: !actual.siguiendo};

    this.setEstado(username, { ...actual, cargando: true, error: undefined });

    this.http.put<Seguidor>(`${this.baseUrl}/${username}/siguiendo`, payload).subscribe(
      {
        next: (response) => {
          this.setEstado(username, {
            siguiendo: response?.siguiendo ?? !actual.siguiendo,
            cargando: false,
          });
        },
        error: () => {
          this.setEstado(username, {
            ...actual,
            cargando: false,
            error: 'Error al actualizar',
          });
        },
      })
  }

  private setEstado(username: string, state: FollowState): void {
    const next = new Map(this.estados());
    next.set(username, state);
    this.estados.set(next);
  }
}