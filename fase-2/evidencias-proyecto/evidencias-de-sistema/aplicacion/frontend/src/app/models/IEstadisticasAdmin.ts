import { AyudantesPorEspecialidad } from "./IAyudante";

export interface EstadisticasAdministracion {
  ayudantes_registrados: number;
  consultas_activas: number;
  ayudantias_finalizadas: number;
  especialidades_cubiertas: number;
  ayudantes_por_especialidad: AyudantesPorEspecialidad[];
}