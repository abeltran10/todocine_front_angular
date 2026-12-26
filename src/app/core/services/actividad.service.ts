import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Paginator } from "../models/paginator.model";
import { Actividad } from "../models/actividad.model";
import { catchError, Observable, throwError } from "rxjs";
import { environment } from "../../../environments/environment";

@Injectable({
  providedIn: 'root'
})
export class ActividadService {
    private readonly baseUrl = `${environment.apiUrl}/timeline`;

    constructor(private http: HttpClient) {}

    getTimeline(page: number): Observable<Paginator<Actividad>> {
           const url = `${this.baseUrl}?page=${page}`;
                
        return this.http.get<Paginator<Actividad>>(url).pipe(
            catchError(err => {
            // Puedes loguear o transformar el error aquí
            return throwError(() => err);
            })
        );    
    }

    
}