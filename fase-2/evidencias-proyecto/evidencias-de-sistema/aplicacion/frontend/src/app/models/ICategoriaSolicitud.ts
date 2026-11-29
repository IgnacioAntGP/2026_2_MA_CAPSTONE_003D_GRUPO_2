export interface CategoriaSolicitud{
    id_categoria: bigint;
    nombre: string;
    descripcion: string;
    esActivo: boolean;
    esEspecialidad: boolean;
}

export interface NuevaCategoriaSolicitud{
    nombre: string;
    descripcion: string;
    esActivo?: boolean;
    esEspecialidad: boolean;
};

export interface CategoriaSolicitudApiResponse {
  id_categoria: number | string;
  nombre: string;
  descripcion: string | null;
  es_activo: boolean;
  es_especialidad: boolean;
}