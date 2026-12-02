import { Component, computed, Input, input, OnInit, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Comentario } from '../../../core/models/comentario.model';
import { ComentarioService } from '../../../core/services/comentario.service';
import { NotificationService } from '../../../core/services/notification.service';
import { MovieComentarioService } from '../../../core/services/movieComentario.service';
import { VotoComentario } from '../../../core/models/votoComentario.model';

@Component({
  selector: 'app-comentarios-movie',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './comments.component.html',
  styleUrl: './comments.component.css'
})
export class ComentariosMovieComponent implements OnInit {
  @Input() movieId!: number;
  @Input() currentUsername!: string | null;

  comentarios = signal<Comentario[]>([]);

  errorMessage = output<string>();

  mostrarFormulario: boolean = false;
  nuevoContenido!: string;

  comentarioAbiertoId!: number | null;
  textoRespuesta!: string;

  respuestas = signal<Map<number, Comentario[]> | null>(new Map<number, Comentario[]>);

  respuestasPorPadre: Map<number, Comentario[]> = new Map<number, Comentario[]>;

  nuevoComentario = signal<Comentario | null>(null);

  comentarioEditando: Comentario | null = null;
  textoEdicion = '';

  constructor(
    private comentarioService: ComentarioService,
    private movieComentarioService: MovieComentarioService) {}

    ngOnInit(): void {
      this.loadComentariosByMovie();
    }
  
    loadComentariosByMovie() {
        this.movieComentarioService.getComentariosByMovie(this.movieId).subscribe({
          next: (comentarios) => this.comentarios.set(comentarios), 
          error: (error) => this.errorMessage.emit(error?.error?.message ?? 'Error cargando los comentarios')
        })
    }

  getStats(comentario: Comentario): {
    likes: string[];
    dislikes: string[];
    miVoto: number | null;
  } {
    const votes = comentario.votes ?? [];
    const likes = votes.filter(v => v.voto === 1).map(v => v.username);
    const dislikes = votes.filter(v => v.voto !== 1).map(v => v.username);
    const actual = votes.find(v => v.username === this.currentUsername);

    return {
      likes,
      dislikes,
      miVoto: actual ? actual.voto : null
    };
  }

  toggleVerRespuestas(comentarioId: number | null): void {
    if (!comentarioId) {
      return;
    }

    const yaCargadas = (this.respuestasPorPadre.get(comentarioId)?.length ?? 0) > 0;

    if (yaCargadas) {
      const actualizado = new Map(this.respuestasPorPadre);
      actualizado.delete(comentarioId);
      this.respuestasPorPadre = actualizado;
      this.respuestas.set(actualizado);
      return;
    } else {
      this.getRespuestas(comentarioId);
    }

    
  }

  private marcarTieneRespuestas(parentId: number, hasReplies: boolean): void {
    this.comentarios.update((lista) =>
      lista.map((c) => (c.id === parentId ? { ...c, hasReplies } : c))
    );
   
    const actualizado = new Map<number, Comentario[]>();
    for (const [clave, hijos] of this.respuestasPorPadre.entries()) {
      actualizado.set(
        clave,
        hijos.map((r) => (r.id === parentId ? { ...r, hasReplies } : r))
      );
    }
    this.respuestasPorPadre = actualizado;
    this.respuestas.set(actualizado);
  }

  
  getRespuestas(comentarioId: number) {
      this.comentarioService.getRespuestasByComentario(comentarioId).subscribe({
          next: (comentarios) => {
             const next = new Map(this.respuestasPorPadre); 
             next.set(comentarioId, comentarios);
             this.respuestasPorPadre = next; 
             this.respuestas.set(next); 
          },
          error: (error) => this.errorMessage.emit(error?.error?.message ?? 'Error cargando las respuestas al comentario')
        })
  }

  toggleFormulario(): void {
    this.mostrarFormulario = !this.mostrarFormulario;
  }

  cancelarComentario(): void {
    this.nuevoContenido = '';
    this.mostrarFormulario = false;
  }

  publicarComentario(): void {
    const contenidoLimpio = this.nuevoContenido.trim();
    if (!contenidoLimpio) {
      return;
    }

    if (!this.currentUsername) return;

    const comentario: Comentario = {
      id: null,
      username: this.currentUsername,
      movieId: this.movieId,
      contenido: contenidoLimpio,
      parentId: null,
      fecha: null,
      hasReplies: false,
      votes: null
    };

    this.movieComentarioService.guardarComentario(this.movieId, comentario).subscribe({
          next: (comentario) => {
             this.loadComentariosByMovie();
          },
          error: (error) => this.errorMessage.emit(error?.error?.message ?? 'Error publicando el comentario')
    });

    this.cancelarComentario();
  }

  toggleRespuesta(comentarioId: number | null): void {
    if (!comentarioId) return;
    
    if (this.comentarioAbiertoId === comentarioId) {
      this.cancelarRespuesta();
    } else {
      this.comentarioAbiertoId = comentarioId;
      this.textoRespuesta = '';
    }
  }

  cancelarRespuesta(): void {
    this.comentarioAbiertoId = null;
    this.textoRespuesta = '';
  }

  publicarRespuesta(parentId: number | null): void {
    const contenidoLimpio = this.textoRespuesta.trim();
    if (!contenidoLimpio) {
      return;
    }

    if (!this.currentUsername) return;
    if (!parentId) return;

     const comentario: Comentario = {
      id: null,
      username: this.currentUsername,
      movieId: this.movieId,
      contenido: contenidoLimpio,
      parentId: parentId,
      fecha: null,
      hasReplies: false,
      votes: null
    };

    this.movieComentarioService.guardarComentario(this.movieId, comentario).subscribe({
      next: (comentario) => {
        this.textoRespuesta = '';
        this.comentarioAbiertoId = null;
        this.marcarTieneRespuestas(parentId, true);
        this.getRespuestas(parentId);
      },
      error: (error) => this.errorMessage.emit(error?.error?.message ?? 'Error publicando la respuesta')
    }) 

    this.cancelarRespuesta();
  }

  iniciarEdicion(item: Comentario): void {
    if (!item.id) return;
    this.comentarioEditando = item;
    this.textoEdicion = item.contenido ?? '';
    this.comentarioAbiertoId = null; // Cierra el formulario de responder si estaba abierto
  }

  cancelarEdicion(): void {
    this.comentarioEditando = null;
    this.textoEdicion = '';
  }

  private actualizarEdicion(comentario: Comentario): void {
    this.comentarios.update((lista) =>
      lista.map((c) => (c.id === comentario.id ? { ...c, contenido: comentario.contenido } : c))
    );
   
    const actualizado = new Map<number, Comentario[]>();
    for (const [clave, hijos] of this.respuestasPorPadre.entries()) {
      actualizado.set(
        clave,
        hijos.map((r) => (r.id === comentario.id ? { ...r, contenido: comentario.contenido } : r))
      );
    }
    this.respuestasPorPadre = actualizado;
    this.respuestas.set(actualizado);
  }

  editComentario() {
      const contenidoLimpio = this.textoEdicion.trim();
      if (!contenidoLimpio || !this.comentarioEditando?.id) {
        return;
      }

      if (!this.currentUsername) return;

      const actual = this.comentarioEditando;
      const comentarioActualizado: Comentario = {
        ...actual,
        contenido: contenidoLimpio        
      };

      this.movieComentarioService.guardarComentario(this.movieId, comentarioActualizado).subscribe({
            next: (comentario) => {
              this.actualizarEdicion(comentario);                 
            },
            error: (error) => this.errorMessage.emit(error?.error?.message ?? 'Error publicando el comentario')
      });

      this.cancelarEdicion();
  }

 emitirVoto(comentarioId: number | null, voto: number, parentId: number | null = null): void {
    if (!this.currentUsername) return;
    if (!comentarioId) return;

    const votoPayLoad: VotoComentario = {
      username: this.currentUsername,
      comentarioId: comentarioId,
      voto: voto
    };

    this.comentarioService.votarComentario(comentarioId, votoPayLoad).subscribe({
      next: (comentario) => {
        if (parentId) {
          this.getRespuestas(parentId);
        } else {
          this.loadComentariosByMovie();
        }
      },
      error: (error) =>
        this.errorMessage.emit(error?.error?.message ?? 'Error valorando el comentario')
    });
 }

 
  eliminarComentario(comentarioId: number, parentId: number | null = null) {
    this.comentarioService.deleteComentario(comentarioId).subscribe({
      next: () => {
          if (parentId) {
            const length = this.respuestasPorPadre.get(parentId)?.filter(c => c.id !== comentarioId).length;
            
            if (!length) {
                this.respuestasPorPadre.delete(parentId);
                const actual = new Map<number, Comentario[]>(this.respuestasPorPadre);
                this.respuestas.set(actual);    
                this.marcarTieneRespuestas(parentId, false);
            }
              
            this.getRespuestas(parentId);
          } else {
            this.loadComentariosByMovie();
          }
      }
    })
  }


}