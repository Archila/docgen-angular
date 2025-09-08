import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { IProfesional } from '../models/profesional';

export interface IPaginatedResponse<T> {
  page: number;
  top: number;
  total: number;
  data: T[];
}

export interface IResponse<T> {
  success: boolean;
  code: number;
  message: string;
  debug?: string;
  data: T;
}

@Injectable({ providedIn: 'root' })
export class ProfesionalService {
  private apiUrl = `${environment.apiUrl}/profesionales.php`;

  constructor(private http: HttpClient) {}


  // ⚡ nuevo: obtener con paginación
  getPaginated(page: number = 1, top: number = 25, all = false): Observable<IPaginatedResponse<IProfesional>> {
    return this.http.get<IPaginatedResponse<IProfesional>>(`${this.apiUrl}?page=${page}&top=${top}&all=${all}`);
  }

  create(estudiante: IProfesional): Observable<IResponse<null>> {
    return this.http.post<IResponse<null>>(this.apiUrl, estudiante);
  }

  update(carne: number, estudiante: Partial<IProfesional>): Observable<IResponse<null>> {
    return this.http.put<IResponse<null>>(`${this.apiUrl}?carne=${carne}`, estudiante);
  }

  delete(carne: number): Observable<IResponse<null>> {
    return this.http.delete<IResponse<null>>(`${this.apiUrl}?carne=${carne}`);
  }
}
