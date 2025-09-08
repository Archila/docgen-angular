import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IActaGraduacion } from '../models/acta-graduacion';
import { environment } from '../../environments/environment';
import { IEstudiante } from '../models/estudiante';

export interface IPaginatedResponse<T> {
  page: number;
  top: number;
  total: number;
  data: T[];
}

@Injectable({ providedIn: 'root' })
export class EstudianteService {
  private apiUrl = `${environment.apiUrl}/estudiantes.php`;

  constructor(private http: HttpClient) {}

  getByCarne(carne: number): Observable<IEstudiante | null> {
    return this.http.get<IEstudiante | null>(`${this.apiUrl}?carne=${carne}`);
  }

  // ⚡ nuevo: obtener con paginación
  getPaginated(page: number = 1, top: number = 25): Observable<IPaginatedResponse<IEstudiante>> {
    return this.http.get<IPaginatedResponse<IEstudiante>>(`${this.apiUrl}?page=${page}&top=${top}`);
  }

  create(estudiante: IEstudiante): Observable<any> {
    return this.http.post(this.apiUrl, estudiante);
  }

  update(carne: number, estudiante: Partial<IEstudiante>): Observable<any> {
    return this.http.put(`${this.apiUrl}?carne=${carne}`, estudiante);
  }

  delete(carne: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}?carne=${carne}`);
  }
}
