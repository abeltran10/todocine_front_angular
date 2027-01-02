import { Component, Input, OnInit, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Comentario } from '../../../core/models/comentario.model';
import { ComentarioService } from '../../../core/services/comentario.service';
import { MovieComentarioService } from '../../../core/services/movieComentario.service';
import { VotoComentario } from '../../../core/models/votoComentario.model';
import { User } from '../../../core/models/user.model';
import { AuthService } from '../../../core/services/auth.service';
import { FollowComponent } from '../../../shared/common/follow/follow.component';

@Component({
  selector: 'app-comentarios-movie',
  standalone: true,
  imports: [CommonModule, FormsModule, FollowComponent],
  templateUrl: './comments.component.html',
  styleUrl: './comments.component.css'
})
export class ComentariosMovieComponent implements OnInit {
  @Input() movieId!: number;
  usuario!: User | null;

  comentarios = signal<Comentario[]>([]);

  mostrarFormulario: boolean = false;
  nuevoContenido!: string;

  comentarioAbiertoId!: number | null;
  textoRespuesta!: string;

  respuestas = signal<Map<number, Comentario[]> | null>(new Map<number, Comentario[]>);
  respuestasPorPadre: Map<number, Comentario[]> = new Map<number, Comentario[]>;
  
  comentarioEditando: Comentario | null = null;
  textoEdicion = '';

  errorMessage = output<string>();

  constructor(
    private comentarioService: ComentarioService,
    private movieComentarioService: MovieComentarioService,
    private authService: AuthService) {}

    ngOnInit(): void {
      this.usuario = this.authService.currentUser;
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
    const likes = votes.filter(v => v.voto === 1).map(v => v.username ?? '');
    const dislikes = votes.filter(v => v.voto !== 1).map(v => v.username ?? '');
    const actual = votes.find(v => v.username === this.usuario?.username);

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

    const comentario: Comentario = {
      id: null,
      movieId: this.movieId,
      contenido: contenidoLimpio,
      parentId: null,
      fecha: null,
      hasReplies: false,
      votes: null
    };

    this.comentarioService.insertarComentario(comentario).subscribe({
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

    if (!parentId) return;

     const comentario: Comentario = {
      id: null,
      movieId: this.movieId,
      contenido: contenidoLimpio,
      parentId: parentId,
      fecha: null,
      hasReplies: false,
      votes: null
    };

    this.comentarioService.insertarComentario(comentario).subscribe({
      next: (comentario) => {
        const count = this.respuestasPorPadre.get(parentId)?.length;
        if (!count) this.marcarTieneRespuestas(parentId, true);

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

  editComentario(parentId: number | null) {
      const contenidoLimpio = this.textoEdicion.trim();
      if (!contenidoLimpio || !this.comentarioEditando?.id) {
        return;
      }

      if (!this.comentarioEditando.id) return;

      const comentarioActualizado: Comentario = {
        id: this.comentarioEditando.id,
        movieId: this.comentarioEditando.movieId,
        contenido: contenidoLimpio,
        parentId: this.comentarioEditando.parentId,
        fecha: this.comentarioEditando.fecha,
        hasReplies: this.comentarioEditando.hasReplies,
        votes: this.comentarioEditando.votes,        
      };

      this.comentarioService.updateComentario(this.comentarioEditando.id, comentarioActualizado).subscribe({
            next: (comentario) => {
              if (parentId) {
                  this.getRespuestas(parentId); 
              } else {
                  this.loadComentariosByMovie();
              }                             
            },
            error: (error) => this.errorMessage.emit(error?.error?.message ?? 'Error publicando el comentario')
      });

      this.cancelarEdicion();
  }

 emitirVoto(comentarioId: number | null, voto: number, parentId: number | null = null): void {
    if (!this.usuario) return;
    if (!comentarioId) return;

    const votoPayLoad: VotoComentario = {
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
            const count = this.respuestasPorPadre.get(parentId)?.filter(c => c.id !== comentarioId).length;
            if (!count) this.marcarTieneRespuestas(parentId, false);
                          
            this.getRespuestas(parentId);
          } else {
            this.loadComentariosByMovie();
          }
      },
      error: (error) => this.errorMessage.emit(error?.error?.message ?? 'Error eliminando el comentario')
    })
  }


}