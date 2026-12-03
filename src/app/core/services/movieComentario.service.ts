import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "../../../environments/environment";
import { catchError, Observable, throwError } from "rxjs";
import { Comentario } from "../models/comentario.model";

@Injectable({
  providedIn: 'root'
})
export class MovieComentarioService {
    private readonly baseUrl = `${environment.apiUrl}/movies`;

    constructor(private http: HttpClient) {}

    getComentariosByMovie(movieId: number): Observable<Comentario[]> {
        const url = `${this.baseUrl}/${movieId}/comentarios`;
                
        return this.http.get<Comentario[]>(url).pipe(
            catchError(err => {
            // Puedes loguear o transformar el error aquí
            return throwError(() => err);
            })
        );    
    }

    guardarComentario(movieId: number, comentario: Comentario): Observable<Comentario> {
        const url = `${this.baseUrl}/${movieId}/comentarios`;
        
        return this.http.put<Comentario>(url, comentario).pipe(
            catchError(err => {
            // Puedes loguear o transformar el error aquí
            return throwError(() => err);
            })
        );
    }
}