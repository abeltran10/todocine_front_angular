export interface Actividad {
    id: number;
    username: string;
    tipo: string;
    referenciaId: number;
    tituloReferencia: string;
    posterPath: string | null;
    detalleExtra: string;
    fechaCreacion: string;
}
