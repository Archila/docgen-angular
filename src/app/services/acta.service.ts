import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IActaGraduacion } from '../models/acta-graduacion';
import { environment } from '../../environments/environment';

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
export class ActaGraduacionService {
  private apiUrl = `${environment.apiUrl}/actas_graduacion.php`;

  constructor(private http: HttpClient) {}

  getByCarne(carne: number): Observable<IActaGraduacion | null> {
    return this.http.get<IActaGraduacion | null>(`${this.apiUrl}?carne=${carne}`);
  }

  // ⚡ nuevo: obtener con paginación
  getPaginated(page: number = 1, top: number = 25): Observable<IPaginatedResponse<IActaGraduacion>> {
    return this.http.get<IPaginatedResponse<IActaGraduacion>>(`${this.apiUrl}?page=${page}&top=${top}`);
  }

  create(acta: IActaGraduacion): Observable<IResponse<null>> {
    return this.http.post<IResponse<null>>(this.apiUrl, acta);
  }

  update(carne: number, acta: Partial<IActaGraduacion>): Observable<IResponse<null>> {
    return this.http.put<IResponse<null>>(`${this.apiUrl}?carne=${carne}`, acta);
  }

  delete(carne: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}?carne=${carne}`);
  }
}
