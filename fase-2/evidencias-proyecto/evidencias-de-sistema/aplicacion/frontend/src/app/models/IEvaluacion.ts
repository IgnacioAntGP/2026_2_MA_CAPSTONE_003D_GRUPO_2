export interface Evaluacion {
  idEvaluacion: number;
  idAyudantia: number;
  valoracion: number;
  comentario: string | null;
  fechaEvaluacion: string | null;
}

export interface EvaluacionAyudantiaResumen {
  idAyudantia: number;
  idSolicitud: number;
  estado: string;
  fechaInicio: string | null;
  fechaFin: string | null;
}

export interface EvaluacionConsultaResumen {
  idConsulta: number;
  titulo: string | null;
  descripcion: string | null;
  asignatura: string | null;
}

export interface EvaluacionAyudanteResumen {
  idAyudante: number | null;
  idUsuario: number | null;
  nombre: string | null;
}

export interface EvaluacionActividad {
  idActividad: number | null;
  nombre: string | null;
  descripcion: string | null;
  categoria: string | null;
  estado: string | null;
  fechaCompletado: string | null;
}

export interface ContextoEvaluacion {
  ayudantia: EvaluacionAyudantiaResumen;
  consulta: EvaluacionConsultaResumen;
  ayudante: EvaluacionAyudanteResumen;
  actividades: EvaluacionActividad[];
  evaluacion: Evaluacion | null;
  puedeEvaluar: boolean;
}

export interface CrearEvaluacionPayload {
  id_ayudantia: number;
  valoracion: number;
  comentario: string | null;
}

export interface CrearEvaluacionResponse {
  evaluacion: Evaluacion;
  mensaje: string;
}