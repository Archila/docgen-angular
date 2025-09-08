export interface IEstudiante {
  carne: number;
  cui: number;        // bigint → se mapea a number (si no supera 53 bits seguros en JS)
  nombre: string;
  genero: string;     // M o F
  nacionalidad: string;
  carrera: string;
  direccion: string;
  telefono: string;
}