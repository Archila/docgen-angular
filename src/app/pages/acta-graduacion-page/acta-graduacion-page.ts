import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { IActaGraduacion } from '../../models/acta-graduacion';
import { ActaGraduacionService } from '../../services/acta.service';
import { CommonModule } from '@angular/common';
import { EstudianteService } from '../../services/estudiante.service';
import { ToastrService } from 'ngx-toastr';
import { IEstudiante } from '../../models/estudiante';
import { ProfesionalService } from '../../services/profesional.service';
import { IProfesional } from '../../models/profesional';
import { firstValueFrom } from 'rxjs';
import { ExportarPDFService } from '../../services/exportar-pdf.service';
import { SafeUrlPipe } from '../../shared/safe-url.pipe';

@Component({
  selector: 'app-acta-graduacion-page',
  standalone: true,
  imports: [CommonModule, SafeUrlPipe],
  templateUrl: './acta-graduacion-page.html',
  styleUrl: './acta-graduacion-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class ActaGraduacionPage {
  private actaService = inject(ActaGraduacionService);
  private estudianteService = inject(EstudianteService);
  private profesionalService = inject(ProfesionalService);
  private exportarPdfService = inject(ExportarPDFService);
  private toastr = inject(ToastrService);

  carneBusqueda = signal<number | null>(null);
  acta = signal<IActaGraduacion | null>(null);
  editando = signal<boolean>(false);
  mostrarFormulario = signal<boolean>(false);
  mostrarPDF = signal<boolean>(false);
  profesionalesList = signal<IProfesional[]>([])
  searchProfesionalCoordinador = signal<string>('');   // texto ingresado
  mostrarSugerenciasCoordinador = signal<boolean>(false);
  searchProfesionalSupervisor = signal<string>('');   // texto ingresado
  mostrarSugerenciasSupervisor = signal<boolean>(false);
  searchProfesionalRevisor = signal<string>('');   // texto ingresado
  mostrarSugerenciasRevisor = signal<boolean>(false);

  pdfUrl: string | null = null;

  resultEstudiante = signal({
    mensaje: 'Ingrese carné para buscar estudiante',
    encontrado: false,
    estudiante: undefined as IEstudiante | undefined
  })

  // Lista filtrada dinámicamente
  profesionalesFiltradosC = computed(() => {
    const term = this.searchProfesionalCoordinador().toLowerCase();
    if (term.length < 4) return [];
    return this.profesionalesList().filter(p =>
      p.nombre.toLowerCase().includes(term) ||
      p.colegiado.toString().includes(term)
    );
  });
  profesionalesFiltradosS = computed(() => {
    const term = this.searchProfesionalSupervisor().toLowerCase();
    if (term.length < 4) return [];
    return this.profesionalesList().filter(p =>
      p.nombre.toLowerCase().includes(term) ||
      p.colegiado.toString().includes(term)
    );
  });
  profesionalesFiltradosR = computed(() => {
    const term = this.searchProfesionalRevisor().toLowerCase();
    if (term.length < 4) return [];
    return this.profesionalesList().filter(p =>
      p.nombre.toLowerCase().includes(term) ||
      p.colegiado.toString().includes(term)
    );
  });

  constructor() {
    this.obtenerProfesionales();

  }

  async buscarActa() {
    const carne = this.carneBusqueda();
    this.resultEstudiante.set({
      mensaje: '',
      encontrado: false,
      estudiante: undefined
    });
    this.acta.set(null);
    this.editando.set(false);
    this.mostrarPDF.set(false);
    this.mostrarFormulario.set(false);
    this.searchProfesionalCoordinador.set('');
    this.searchProfesionalSupervisor.set('');
    this.searchProfesionalRevisor.set('');
    this.mostrarSugerenciasCoordinador.set(false);
    this.mostrarSugerenciasSupervisor.set(false);
    this.mostrarSugerenciasRevisor.set(false);
    if (!carne) return;

    let estudiante = await this.estudianteService.getByCarne(carne).toPromise();
    if (!estudiante) {
      this.toastr.error('Error al buscar estudiante', 'Error', {
        timeOut: 5000,
        positionClass: 'toast-top-right',
      });
      this.resultEstudiante.set({
        mensaje: `❌ No se encontró ningún estudiante con carné ${carne}.`,
        encontrado: false,
        estudiante: undefined
      });
      this.acta.set(null);
      this.mostrarFormulario.set(false);
      return;
    }

    this.resultEstudiante.set({
      mensaje: `Acta final graduación: ${estudiante.nombre} (CUI: ${estudiante.cui})`,
      encontrado: true,
      estudiante: estudiante
    });

    this.actaService.getByCarne(carne).subscribe(res => {
      if (res) {
        this.acta.set(res);
        this.editando.set(true);
        this.seleccionarProfesionalCoordinador(res.coordinador);
        this.seleccionarProfesionalSupervisor(res.supervisor);
        this.seleccionarProfesionalRevisor(res.revisor);
        this.actualizarPdf();
        this.mostrarPDF.set(true);
      } else {
        this.acta.set({
          carne,
          folio: '',
          acta: '',
          fecha: new Date().toISOString().split('T')[0],
          hora: '16:00',
          duracion: 25,
          t_graduacion: '',
          coordinador: '',
          supervisor: '',
          revisor: '',
          fext_dia: '',
          fext_mes: '',
          fext_anio: ''
        });
        this.editando.set(false);
      }
      this.mostrarFormulario.set(true);
    });
  }

  actualizarCampo<K extends keyof IActaGraduacion>(campo: K, valor: IActaGraduacion[K]) {
    if (!this.acta()) return;
    this.acta.update(prev => ({ ...prev!, [campo]: valor }));
  }

  async guardarActa() {
    const actaData = this.acta();
    if (!actaData) return;

    //Validamos campos obligatorios
    if (!actaData.folio || !actaData.acta || !actaData.fecha || !actaData.hora ||
      !actaData.duracion || !actaData.t_graduacion ||
      !actaData.coordinador || !actaData.supervisor || !actaData.revisor) {
      this.toastr.warning('Por favor, complete todos los campos obligatorios', 'Error', {
        timeOut: 5000,
        positionClass: 'toast-top-right',
      });
      return;
    }


    // Verificamos que esté seleccionado un profesional en cada campo
    const coord = this.profesionalesList().find(p => p.nombre === actaData.coordinador);
    if (!coord) {
      this.toastr.error('Debe seleccionar un coordinador válido de la lista', 'Error', {
        timeOut: 6000,
        positionClass: 'toast-top-right',
      });
      return;
    }
    const sup = this.profesionalesList().find(p => p.nombre === actaData.supervisor);
    if (!sup) {
      this.toastr.error('Debe seleccionar un supervisor válido de la lista', 'Error', {
        timeOut: 6000,
        positionClass: 'toast-top-right',
      });
      return;
    }
    const rev = this.profesionalesList().find(p => p.nombre === actaData.revisor);
    if (!rev) {
      this.toastr.error('Debe seleccionar un revisor válido de la lista', 'Error', {
        timeOut: 6000,
        positionClass: 'toast-top-right',
      });
      return;
    }

    this.mostrarPDF.set(false);
    try {
      const actaRequest = await firstValueFrom(
        this.editando()
          ? this.actaService.update(actaData.carne, actaData)
          : this.actaService.create(actaData)
      );
      this.toastr.success(actaRequest.message, 'Éxito', {
        timeOut: 5000,
        positionClass: 'toast-top-right',
      });
      this.actualizarPdf();
      this.mostrarPDF.set(true);
      this.editando.set(true)

    } catch (err: any) {
      
      this.mostrarPDF.set(false);
      // Si tu API devuelve JSON con success/message
      if (err.error?.message) {
        this.toastr.error(err.error.message, 'Error', {
          timeOut: 7000,
          positionClass: 'toast-top-right',
        });
        console.log("Error API:", err.error, err.error.debug);
      } else {
        this.toastr.error('Error desconocido', 'Error', {
          timeOut: 7000,
          positionClass: 'toast-top-right',
        });
        console.log("Error API:", err.error, err.error.debug);
      }
    }
  }

  // Para el input type=date
  fechaInput(): string {
    const a = this.acta();
    if (!a || !a.facta_anio) return '';
    const mes = String(a.facta_mes).padStart(2, '0');
    const dia = String(a.facta_dia).padStart(2, '0');
    return `${a.facta_anio}-${mes}-${dia}`; // formato yyyy-mm-dd
  }

  cambiarFecha(valor: string) {
    const a = this.acta();
    if (!a) return;
    const [anio, mes, dia] = valor.split('-');
    this.acta.set({ ...a, facta_dia: dia, facta_mes: mes, facta_anio: anio });
  }

  // Devuelve la hora en formato HH:MM para el input
  horaInput(): string {
    const a = this.acta();
    if (!a) return '';
    const h = String(a.hora_acta || '').padStart(2, '0');
    const m = String(a.minuto_acta || '').padStart(2, '0');
    return h && m ? `${h}:${m}` : '';
  }

  // Actualiza la señal a partir del input type=time
  cambiarHora(valor: string) {
    const a = this.acta();
    if (!a) return;
    const [hora, minuto] = valor.split(':');
    this.acta.set({ ...a, hora_acta: hora, minuto_acta: minuto });
  }

  async obtenerProfesionales() {
    try {
      let profesionales = await firstValueFrom(this.profesionalService.getPaginated(1, 1, true));
      this.profesionalesList.set(profesionales.data);
    } catch (err: any) {
      // Si tu API devuelve JSON con success/message
      if (err.error?.message) {
        this.toastr.error(err.error.message, 'Error', {
          timeOut: 6000,
          positionClass: 'toast-top-right',
        });
        console.log("Error API:", err.error, err.error.debug);
      } else {
        this.toastr.error('Error desconocido', 'Error', {
          timeOut: 6000,
          positionClass: 'toast-top-right',
        });
      }
    }
  }

  seleccionarProfesionalCoordinador(nombre: string) {
    this.actualizarCampo('coordinador', nombre);
    this.searchProfesionalCoordinador.set(nombre);
    this.mostrarSugerenciasCoordinador.set(false);
  }

  seleccionarProfesionalRevisor(nombre: string) {
    this.actualizarCampo('revisor', nombre);
    this.searchProfesionalRevisor.set(nombre);
    this.mostrarSugerenciasRevisor.set(false);
  }

  seleccionarProfesionalSupervisor(nombre: string) {
    this.actualizarCampo('supervisor', nombre);
    this.searchProfesionalSupervisor.set(nombre);
    this.mostrarSugerenciasSupervisor.set(false);
  }

  // Refresca el PDF en el iframe
  actualizarPdf() {
    this.pdfUrl = this.exportarPdfService.getPdfUrl(this.carneBusqueda() || 0) + `&t=${Date.now()}`;
    // `&t=${Date.now()}` es un truco para evitar caché
  }

  // Descargar el PDF directamente
  descargarPDF() {
    window.open(this.exportarPdfService.getPdfUrl(this.carneBusqueda() || 0), '_blank');
  }
}
