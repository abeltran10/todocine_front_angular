import { Component, Input, OnDestroy, signal } from '@angular/core';
import { UsuarioSeguidoresService } from '../../../core/services/usuarioSeguidores.service';

@Component({
  selector: 'app-usuario-follow-popover',
  standalone: true,
  templateUrl: './follow.component.html',
  styleUrl: './follow.component.css',
})
export class FollowComponent implements OnDestroy {
  @Input({ required: true }) username!: string | undefined;
  @Input() currentUsername: string | null = null;
  @Input() textClass = 'text-light';

  abierto = signal(false);
  private timeoutId: ReturnType<typeof setTimeout> | null = null;

  constructor(private seguidorService: UsuarioSeguidoresService) {}

  get esPropioUsuario(): boolean {
    return !!this.currentUsername && this.currentUsername === this.username;
  }

  abrir(): void {
    this.limpiarTimeout();
    this.abierto.set(true);
    if (!this.esPropioUsuario && this.username) {
      this.seguidorService.cargarEstadoSiFalta(this.username);
    }
  }

  programarCierre(): void {
    this.limpiarTimeout();
    this.timeoutId = setTimeout(() => {
      this.abierto.set(false);
    }, 180);
  }

  onToggleFollow(event: MouseEvent): void {
    event.stopPropagation();
    if (!this.username || this.esPropioUsuario) return;

    this.seguidorService.toggleFollow(this.username);
  }

  get followEstado(): any {
    if (!this.username) return;
    return this.seguidorService.getEstado(this.username);
  }

  ngOnDestroy(): void {
    this.limpiarTimeout();
  }

  private limpiarTimeout(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }
}