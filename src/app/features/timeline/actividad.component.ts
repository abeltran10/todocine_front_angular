import { Component, OnInit, signal } from "@angular/core";
import { HeaderComponent } from "../../shared/layout/header/header.component";
import { NotificationService } from "../../core/services/notification.service";
import { Paginator } from "../../core/models/paginator.model";
import { Actividad } from "../../core/models/actividad.model";
import { ActividadService } from "../../core/services/actividad.service";


@Component({
    selector: 'app-timeline',
    standalone: true,
    imports: [
      HeaderComponent
    ],
    templateUrl: './actividad.component.html'
  })
  export class ActividadComponent implements OnInit{
        
    title: string = 'ACTIVIDAD';
    page: number = 1;

    timeline = signal<Paginator<Actividad> | null>(null);

    constructor(
        private actividadService: ActividadService,
        private notificationService: NotificationService
      ) {}

    ngOnInit(): void {
        this.loadActividad(1);
    }

    private loadActividad(page: number = 1): void {
        this.actividadService.getTimeline(page).subscribe({
            next: (actividad) => this.timeline.set(actividad),
            error: (error) => this.showErrorMessage(error?.error?.message ?? "Error al cargar la actividad en el timeline")
        });
    }

    showErrorMessage(msg: string): void {
      this.notificationService.showError(msg);
    }
  }
  