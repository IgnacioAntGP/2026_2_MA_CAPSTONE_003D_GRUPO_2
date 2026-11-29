import { EspecialidadAyudante } from "./IEspecialidadAyudante";
import { Evaluacion } from "./IEvaluacion";

export interface AyudantesPorEspecialidad {
  id_asignatura: number;
  especialidad: string;
  codigo: string | null;
  total_ayudantes: number;
}

export interface PerfilPublicoAyudante {
  id_ayudante: number;
  id_usuario: number;

  nombre: string;
  apellido: string;

  descripcion: string | null;

  carrera: string | null;
  semestre: number | null;
  institucion: string | null;

  especialidades: EspecialidadAyudante[];

  evaluaciones: Evaluacion[];

  estadisticas: EstadisticasAyudante;
}

export interface RespuestaPerfilPublicoAyudante {
  esAyudante: boolean;
  perfil: PerfilPublicoAyudante | null;
  mensaje?: string;
}

export interface EstadisticasAyudante {
  ayudantias_activas: number;
  ayudantias_finalizadas: number;
  puntos_reputacion: number;
  total_evaluaciones: number;
  promedio_valoracion: number | null;
}