import { Component, OnInit, signal } from "@angular/core";
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from "../../shared/layout/header/header.component";
import { NotificationService } from "../../core/services/notification.service";
import { PaginatorComponent } from "../../shared/common/paginator/paginator.component";
import { Paginator } from "../../core/models/paginator.model";
import { Actividad } from "../../core/models/actividad.model";
import { ActividadService } from "../../core/services/actividad.service";


@Component({
    selector: 'app-timeline',
    standalone: true,
    imports: [
      HeaderComponent,
      DatePipe,
      RouterLink,
      PaginatorComponent
    ],
    templateUrl: './actividad.component.html'
  })
  export class ActividadComponent implements OnInit{
        
    title: string = 'ACTIVIDAD';
    
    timeline = signal<Paginator<Actividad> | null>(null);

    constructor(
        private actividadService: ActividadService,
        private notificationService: NotificationService
      ) {}

    ngOnInit(): void {
        this.loadActividad(1);
    }

    loadActividad(page: number = 1): void {
      // Al iniciar la búsqueda/cambio de página, subimos el scroll
      window.scrollTo(0,0);
      
      this.actividadService.getTimeline(page).subscribe({
            next: (actividad) => this.timeline.set(actividad),
            error: (error) => this.showErrorMessage(error?.error?.message ?? "Error al cargar la actividad en el timeline")
      });
    }

    showErrorMessage(msg: string): void {
      this.notificationService.showError(msg);
    }

    isLista(tipo: string): boolean {
      return tipo.endsWith('_LISTA');
    }

  /**
   * Resuelve la ruta de destino según el tipo:
   * - *_LISTA -> detalle de lista con referenciaId
   * - *_COMENTARIO / *_PELICULA -> detalle de película con referenciaId
   */
  getActividadRoute(item: Actividad): (string | number)[] {
    if (this.isLista(item.tipo)) {
      return ['/app/listas', item.referenciaId];
    }
    return ['/app/moviedetail', item.referenciaId];
  }

  getPosterUrl(posterPath: string | null): string | null {
    if (!posterPath) {
      return null;
    }
    if (posterPath.startsWith('http://') || posterPath.startsWith('https://')) {
      return posterPath;
    }
    return `https://image.tmdb.org/t/p/w185${posterPath}`;
  }

  getTipoIcon(tipo: string): string {
    if (this.isLista(tipo)) {
      return 'fa-list';
    }
    if (tipo.endsWith('_COMENTARIO')) {
      return 'fa-comment-o';
    }
    if (tipo === 'FAVORITO_PELICULA') {
      return 'fa-heart';
    }
    if (tipo === 'PUNTUACION_PELICULA') {
      return 'fa-star';
    }
    if (tipo === 'VISTA_PELICULA') {
      return 'fa-eye';
    }
    return 'fa-film';
  }
  }
  