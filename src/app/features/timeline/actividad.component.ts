import { Component, OnInit, signal } from "@angular/core";
import { HeaderComponent } from "../../shared/layout/header/header.component";
import { NotificationService } from "../../core/services/notification.service";
import { Paginator } from "../../core/models/paginator.model";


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

    paginator: Paginator<Actividad> = signal<Paginator<Actividad> | null>(null);

    constructor(
        private actividadService: ActividadService
        private notificationService: NotificationService
      ) {}

    ngOnInit(): void {
        loadActividad(1);
    }

    private loadActividad(page: number = 1): void {
        this.actividadService.getTimeline(page).subscribe({
            next: (actividad) => this.paginator.set(actividad),
            error: (error) => 
        });
    }
  }
  