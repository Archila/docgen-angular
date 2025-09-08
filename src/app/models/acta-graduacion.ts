export interface IActaGraduacion {
  carne: number;
  folio: string;
  acta: string;
  fecha: string; // YYYY-MM-DD
  hora: string; // HH:MM
  duracion: number; // en minutos
  facta_dia?: string;
  facta_mes?: string;
  facta_anio?: string;
  hora_acta?: string;
  minuto_acta?: string;
  tduracion_acta?: string;
  t_graduacion: string;
  coordinador: string;
  supervisor: string;
  revisor: string;
  fext_dia: string;
  fext_mes: string;
  fext_anio: string;
}