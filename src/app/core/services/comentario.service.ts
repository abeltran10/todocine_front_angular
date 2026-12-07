import { Injectable } from "@angular/core";
import { environment } from "../../../environments/environment";
import { catchError, Observable, throwError } from "rxjs";
import { Comentario } from "../models/comentario.model";
import { HttpClient } from "@angular/common/http";
import { VotoComentario } from "../models/votoComentario.model";

@Injectable({
  providedIn: 'root'
})
export class ComentarioService {
    private readonly baseUrl = `${environment.apiUrl}/comentarios`;

    constructor(private http: HttpClient) {}

    getRespuestasByComentario(comentarioId: number): Observable<Comentario[]> {
        const url = `${this.baseUrl}/${comentarioId}/replies`;
        
        return this.http.get<Comentario[]>(url).pipe(
            catchError(err => {
            // Puedes loguear o transformar el error aquí
            return throwError(() => err);
            })
        );
    }

    votarComentario(comentarioId: number, votarComentario: VotoComentario): Observable<Comentario> {
        const url = `${this.baseUrl}/${comentarioId}/votos`;
        
        return this.http.put<Comentario>(url, votarComentario).pipe(
            catchError(err => {
            // Puedes loguear o transformar el error aquí
            return throwError(() => err);
            })
        );
    }

    insertarComentario(comentario:Comentario): Observable<Comentario> {
        return this.http.post<Comentario>(this.baseUrl, comentario).pipe(
            catchError(err => {
            // Puedes loguear o transformar el error aquí
            return throwError(() => err);
            })
        );
    }

    updateComentario(comentarioId: number, comentario: Comentario): Observable<Comentario> {
        const url = `${this.baseUrl}/${comentarioId}`;
        
        return this.http.put<Comentario>(url, comentario).pipe(
            catchError(err => {
            // Puedes loguear o transformar el error aquí
            return throwError(() => err);
            })
        );
    }

    deleteComentario(comentarioId: number): Observable<void> {
        const url = `${this.baseUrl}/${comentarioId}`;
        
        return this.http.delete<void>(url).pipe(
            catchError(err => {
            // Puedes loguear o transformar el error aquí
            return throwError(() => err);
            })
        );
    }
}