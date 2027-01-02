import { VotoComentario } from "./votoComentario.model";

export interface Comentario {
   id: number | null;
   username?: string;
   movieId: number;
   contenido: string;
   fecha: string | null;
   hasReplies: boolean | null;
   parentId: number | null;
   votes: VotoComentario[] | null; 
}   