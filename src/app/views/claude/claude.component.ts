
import { Component, OnInit } from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { CommonModule } from '@angular/common';

import { ClaudeService, QueryRequest, QueryResponse }
  from '../../services/claude.service';

// PrimeNG
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-claude',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,

    ButtonModule,
    AvatarModule,
    TableModule,
    TagModule,
    TextareaModule,
    TooltipModule
  ],
  templateUrl: './claude.component.html',
  styleUrl: './claude.component.scss'
})
export class ClaudeComponent implements OnInit {

  // ==========================================
  // CLAUDE
  // ==========================================

  naturalLanguage = '';
  consultaSQL = '';
  resultados: any[] = [];

  queryForm!: FormGroup;

  loading = false;

  result: QueryResponse | null = null;
  error: string | null = null;

  respuesta = '';
  Conteo = '';

  // ==========================================
  // PRESUPUESTATITO
  // ==========================================

  naturalLanguage_ml = '';
  consultaSQL_ml = '';
  resultados_ml: any[] = [];

  queryForm_ml!: FormGroup;

  loading_ml = false;

  result_ml: QueryResponse | null = null;
  error_ml: string | null = null;

  respuesta_ml = '';
  Conteo_ml = '';

  // Imagen del agente
  public image =
    'https://github.com/cabarronc/RecursosMultimedia/blob/main/inversiones.png?raw=true';

  constructor(
    private claudeService: ClaudeService,
    private fb: FormBuilder
  ) {

    // Formulario Claude
    this.queryForm = this.fb.group({
      naturalLanguage: ['', [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(500)
      ]]
    });

    // Formulario Presupuestalito
    this.queryForm_ml = this.fb.group({
      naturalLanguage_ml: ['', [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(500)
      ]]
    });

  }

  ngOnInit(): void {}

  // ==========================================
  // ENVÍO DE CONSULTAS
  // ==========================================

  onSubmit(): void {

    if (this.loading) return;

    if (this.queryForm.valid) {
      this.executeQuery();
    } else {
      this.markFormGroupTouched();
    }

  }

  onSubmit_ml(): void {

    if (this.loading_ml) return;

    if (this.queryForm_ml.valid) {
      this.executeQuery_ml();
    } else {
      this.markFormGroupTouched_ml();
    }

  }

  // ==========================================
  // EJECUTAR CONSULTA CLAUDE
  // ==========================================

  private executeQuery(): void {

    this.loading = true;
    this.result = null;
    this.error = null;

    const request: QueryRequest = {
      naturalLanguage: this.queryForm
        .get('naturalLanguage')?.value.trim()
    };

    console.log('Enviando consulta Claude:', request);

    this.claudeService.translateAndQuery(request).subscribe({

      next: (response) => {

        console.log('Respuesta Claude:', response);

        this.result = response;
        this.loading = false;

        this.respuesta = response.message;

        // Descarga opcional de Excel
        if (
          response.success &&
          response.excelFile &&
          response.fileName
        ) {

          setTimeout(() => {

            const download = confirm(
              `Se generaron ${response.recordCount} resultados en un archivo Excel. ¿Desea descargarlo ahora?`
            );

            if (download) {
              this.downloadExcel();
            }

          }, 3000);

        }

      },

      error: (error) => {

        console.error('Error en consulta Claude:', error);

        this.error = typeof error === 'string'
          ? error
          : 'Error procesando la consulta';

        this.loading = false;

      }

    });

  }

  // ==========================================
  // EJECUTAR CONSULTA PRESUPUESTATITO
  // ==========================================

  private executeQuery_ml(): void {

    this.loading_ml = true;
    this.result_ml = null;
    this.error_ml = null;

    const request: QueryRequest = {
      naturalLanguage: this.queryForm_ml
        .get('naturalLanguage_ml')?.value.trim()
    };

    console.log('Enviando consulta Presupuestalito:', request);

    this.claudeService.modeloLocal(request).subscribe({

      next: (response) => {

        console.log('Respuesta Presupuestalito:', response);

        this.result_ml = response;
        this.loading_ml = false;

        this.respuesta_ml = response.message;

        // Descarga opcional de Excel
        if (
          response.success &&
          response.excelFile &&
          response.fileName
        ) {

          setTimeout(() => {

            const download = confirm(
              `Se generaron ${response.recordCount} resultados en un archivo Excel. ¿Desea descargarlo ahora?`
            );

            if (download) {
              this.downloadExcel_ml();
            }

          }, 3000);

        }

      },

      error: (error) => {

        console.error('Error en consulta Presupuestalito:', error);

        this.error_ml = typeof error === 'string'
          ? error
          : 'Error procesando la consulta';

        this.loading_ml = false;

      }

    });

  }

  // ==========================================
  // LIMPIAR FORMULARIOS
  // ==========================================

  clearForm(): void {

    this.queryForm.reset();

    this.result = null;
    this.error = null;
    this.respuesta = '';

  }

  clearForm_ml(): void {

    this.queryForm_ml.reset();

    this.result_ml = null;
    this.error_ml = null;
    this.respuesta_ml = '';

  }

  // ==========================================
  // VALIDACIONES
  // ==========================================

  private markFormGroupTouched(): void {

    Object.keys(this.queryForm.controls).forEach(key => {

      this.queryForm.get(key)?.markAsTouched();

    });

  }

  private markFormGroupTouched_ml(): void {

    Object.keys(this.queryForm_ml.controls).forEach(key => {

      this.queryForm_ml.get(key)?.markAsTouched();

    });

  }

  get naturalLanguageControl() {
    return this.queryForm.get('naturalLanguage');
  }

  get naturalLanguageControl_ml() {
    return this.queryForm_ml.get('naturalLanguage_ml');
  }

  get isFormValid(): boolean {
    return this.queryForm.valid;
  }

  get isFormValid_ml(): boolean {
    return this.queryForm_ml.valid;
  }

  // ==========================================
  // ESTADOS CLAUDE
  // ==========================================

  get hasResults(): boolean {
    return this.result?.success === true;
  }

  get hasError(): boolean {
    return this.result?.success === false || !!this.error;
  }

  get resultMessage(): string {
    return this.result?.message || this.error || '';
  }

  get resultColumns(): string[] {
    return this.result?.data?.length
      ? Object.keys(this.result.data[0])
      : [];
  }

  // ==========================================
  // ESTADOS PRESUPUESTATITO
  // ==========================================

  get hasResults_ml(): boolean {
    return this.result_ml?.success === true;
  }

  get hasError_ml(): boolean {
    return this.result_ml?.success === false || !!this.error_ml;
  }

  get resultMessage_ml(): string {
    return this.result_ml?.message || this.error_ml || '';
  }

  get resultMlColumns(): string[] {
    return this.result_ml?.data?.length
      ? Object.keys(this.result_ml.data[0])
      : [];
  }

  // ==========================================
  // DESCARGAS EXCEL
  // ==========================================

  downloadExcel(): void {

    if (this.result?.excelFile && this.result?.fileName) {

      this.claudeService.downloadExcelFile(
        this.result.excelFile,
        this.result.fileName
      );

    }

  }

  downloadExcel_ml(): void {

    if (this.result_ml?.excelFile && this.result_ml?.fileName) {

      this.claudeService.downloadExcelFile(
        this.result_ml.excelFile,
        this.result_ml.fileName
      );

    }

  }

}
