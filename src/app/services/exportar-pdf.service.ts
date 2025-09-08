import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class ExportarPDFService {

    private baseUrl = `${environment.exportarUrl}`;
    private urls = {
        actaFinal: 'acta_final_pdf.php'
    }

    constructor(private http: HttpClient) { }

    // Retorna la URL del PDF (para iframe o descarga)
    getPdfUrl(carne: number): string {
        return `${this.baseUrl}/${this.urls.actaFinal}?carne=${carne}`;
    }

    // Descargar el PDF
    downloadPdf(carne: number) {
        const url = this.getPdfUrl(carne);
        return this.http.get(url, { responseType: 'blob' });
    }
}
