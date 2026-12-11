import { Component, Input, OnInit } from '@angular/core';
import { NgClass } from '@angular/common';
import { FormArray, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Menu, MenuModule } from 'primeng/menu';
import { MenuItem, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputMaskModule } from 'primeng/inputmask';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { PanelModule } from 'primeng/panel';
import { TextareaModule } from 'primeng/textarea';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { ChipModule } from 'primeng/chip';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';
import { PocketbaseService } from '../../../services/pocketbase.service';
import { ApiService } from '../../../services/api.service';
import { NumberFormatService } from '../../../helpers/number-format.service';
import { AdecuacionesService } from '../../../services/adecuaciones.service';
import { FileService } from '../../../services/file.service';
import * as moment from 'moment-timezone';
import { CardModule } from 'primeng/card';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { FloatLabelModule } from 'primeng/floatlabel';

interface ColumnaTabla {
  field: string;
  title: string;
  width: number;
  center: boolean;
  frozen: boolean;
}

@Component({
  selector: 'app-adecuaciones-content',
  standalone: true,
  imports: [
    FormsModule, ReactiveFormsModule, NgClass, ButtonModule, InputTextModule, InputMaskModule,
    DatePickerModule, SelectModule, AutoCompleteModule, PanelModule, MenuModule, TextareaModule,
    ToggleSwitchModule, ChipModule, TableModule, TooltipModule, DialogModule, ToastModule,
    CardModule, NgxExtendedPdfViewerModule,ProgressSpinnerModule, IconFieldModule, InputIconModule, FloatLabelModule  
  ],
  providers: [MessageService],
  templateUrl: './adecuaciones-content.component.html',
  styleUrl: './adecuaciones-content.component.scss'
})
export class AdecuacionesContentComponent implements OnInit {
  @Input() selectedItem: string | undefined;
  proyectoAbierto: number | null = null;
  proyectoAbiertoR: number | null = null;
  isExpandedGroup1: boolean = true
  public form: FormGroup;
  public form_r: FormGroup;
  public cheked = true
  public cheked2 = true
  public cheked3 = false
  public asunto: string = ""
  public oficio_atencion: string = ""
  public dep: string = "" //Valor de la Dependencia(Necesario Form)
  public cargo: string = "" //Valor del Cargo del destinario(Necesario Form)
  public dep_dir: string = ""
  public siglas: string = ""
  public proy: string = ""
  fecha: Date = new Date()
  public maxlength = 300;
  public charachtersCount: number;
  public counter: string
  public resultadoFinal: string = ''; //Valor de Monto Global(Necesario Form)
  public resultadoFinal_input: string = '';
  public resultadoFinal2: string = ''; //Valor de Monto de cada Proyecto(Necesario Form)
  public resultadoFinal_input_proyectos: string[] = [];
  public resultadoFinal_proyectos: string[] = []; 
  public mascara: string = '';
  public mask = "999,999,999.99";
  public mask_reducciones = "999,999,999.99";
  public isGenered: boolean = true
  public expanded: boolean = true
  public dependencias: Array<{ nombre: string, siglas: string }> = [];
  public copias: Array<{ siglas: string, nombre: string }> = [];
  public Proyecto: Array<{ Proyecto: string, siglas: string, dependencia: string }> = [];
  public Proyecto_r: Array<{ Proyecto: string, siglas: string, dependencia: string }> = [];
  public Destinatario: any[] = [];
  public Destinatario_r: any[] = [];
  public DestinatarioFiltrado:  Array<{ destinatario: string }>= [];
  public DestinatarioFiltrado_r:  Array<{ destinatario: string }>= [];
  public copia: string = ""
  public files: any[] = [];
  public isDisabled = false;
  public idRegistroSeleccionado: string = '';
  public idRegistroSeleccionado_r: string = '';
  public getAmpliaciones: any[] = [];
  public getReducciones: any[] = [];
  public gridData?: unknown[];
  public group: { field: string }[] = [
    {
      field: "Estado",
    },
  ];
  public events: string[] = [];
  ///+++++++++++++++++++++++++++++++++VARIABLES DE REDUCCION
  public auth_r: boolean = true
  public exits: boolean = true
  public plus: boolean = false
  public cargo_r: string = "";
  
  public dep_dir_r: string = "";
  public siglas_r: string = "";
  public resultadoFinal_r: string = "";
  public resultadoFinal_r_input: string = "";
  public dep_r: string = ""
  public resultadoFinal2_r: string = "";
  public copia_r: string = "";
  public files_reduccion: any[] = [];
  public resultadoFinal2_input: string = '';
  public Doe: Array<{ nombre: string, siglas: string, DoE: string }> = [];
  public Doe_aux: string = "";
  public Doe_aux_r: string = "";
  public DoE_dir: string = "";
  public DoE_dir_r: string = "";
 

  ngOnInit(): void {
    this.loadDependencias();
    this.GetProyectos();
    this.loadCopias();
    this.GetFiles();
    this.GetDestinatarios();
    this.GetFiles_R()
    this.obtenerAmpliaciones();
    this.obtenerReducciones();
    this.agregarProyecto();
    this.agregarProyecto_R();
  }
  ///FUNCIONES AUXILIARES Y DE REINICIRA CAMPOS
  formatDate(dateString: string): string {
    return moment.utc(dateString).tz("America/Mexico_City").format("DD/MM/YYYY HH:mm");
  }
  limpiarMascara() {
    this.resultadoFinal = '';
    this.resultadoFinal_input = ''
  }
  limpiarMascara_R() {
    this.resultadoFinal_r = ''; // Borra el valor
    this.resultadoFinal_r_input = ''
  }
  limpiarMascaraProy(i: number) {
    this.resultadoFinal2 = '';
     this.resultadoFinal_input_proyectos[i] = '';
    this.proyectos.at(i).get("monto")?.setValue('');
  }
  limpiarMascaraProyecto(index: number) {
  this.resultadoFinal_input_proyectos[index] = '';
  this.resultadoFinal_proyectos[index] = '';

  this.proyectos.at(index).get('monto')?.setValue('');
  }
  limpiarMascaraProy_R(i: number) {
    this.resultadoFinal2_r = '';
    this.proyectos_R.at(i).get("monto_r")?.setValue('');
  }
  limpiarJustificacion() {
    this.form.get('justificacion')?.setValue('');
  }
  limpiarJustificacio_R() {
    this.form_r.get("justificacion_r")?.setValue('');
    this.counter = ""
  }
  limpiarNumeroCircular(): void {
    this.form.get('numero_circular')?.reset('');
}
  //OBTENER ARCHIVOS
  GetFiles() {
    this.fileService.getFilesAmpliaciones().subscribe(
      (data) => {
        this.files = data;
      },
      (error) => {
        console.error('Error fetching files', error);
      }
    );
  }
  GetFiles_R() {
    this.fileService.getFilesReducciones().subscribe(
      (data) => {
        this.files_reduccion = data;
      },
      (error) => {
        console.error('Error fetching files', error);
      }
    );
  }
  //FUNCION PARA INTERCALAR EL ESTADO DE LOS EXPANSION PANEL DE LOS PROYECTOS(AMPLIACIONES)
  public onAction(index: number, collapsed: boolean): void {
    this.proyectoAbierto = collapsed ? null : index;
  }
  //FUNCION PARA INTERCALAR EL ESTADO DE LOS EXPANSION PANEL DE LOS PROYECTOS(REDUCCIONES)
  public onAction_R(index: number, collapsed: boolean): void {
    this.proyectoAbiertoR = collapsed ? null : index;
  }
  //DESCARGAR ARCHIVOS
  downloadFile(filename: string): void {
    this.fileService.downloadFile(filename).subscribe(
      (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
      },
      (error) => {
        console.error('Error downloading file', error);
      }
    );
  }
  downloadFile_R(filename: string): void {
    this.fileService.downloadFileRed(filename).subscribe(
      (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
      },
      (error) => {
        console.error('Error downloading file', error);
      }
    );
  }
  //MANEJO DEL MODAL DEL PDF
  selectedPdf: string | null = null;  // 📌 Almacena el PDF en Base64 cuando se abre el modal
  nombre_archivo: string | null = null;
  selectedPdf_r: string | null = null;
  nombre_archivo_r: string | null = null;
  openPdfModal(pdfBase64: string, name: string) {
    this.selectedPdf = pdfBase64.replace(/^data:application\/pdf;base64,/i, '');
    this.nombre_archivo = name;
  }
  openPdfModal_R(pdfBase64: string, name: string) {
    this.selectedPdf_r = pdfBase64.replace(/^data:application\/pdf;base64,/i, '');
    this.nombre_archivo_r = name;
  }
  closePdfModal() {
    this.selectedPdf = null;
  }
  closePdfModal_R() {
    this.selectedPdf_r = null;
  }

  constructor(private pocketBaseService: PocketbaseService,
    private apiService: ApiService, private numberFormatService: NumberFormatService, private adecuacionesService: AdecuacionesService,
    private notificationService: MessageService, private fileService: FileService) {
    this.form = new FormGroup({
      numero_circular: new FormControl("", [Validators.required, Validators.pattern(/^\d{4}$/)]),
      fecha: new FormControl(this.fecha, [Validators.required,]),
      asunto: new FormControl("", [Validators.required,]),
      oficio_atencion: new FormControl("", [Validators.required, Validators.pattern(/^([A-Z]+\/\d{1,4}\/\d{1,4})(\s*(,|y)\s*[A-Z]+\/\d{1,4}\/\d{1,4})*$/)]),
      proyecto: new FormControl("", [Validators.required,]),
      justificacion: new FormControl("", [Validators.required,]),
      solicitud_afectacion_presupuestal: new FormControl("", [Validators.required]),
      formato_adecuacion_metas: new FormControl("", [Validators.required]),
      copias: new FormControl(""),
      proyectos: new FormArray([]),
      destinatario: new FormControl("")

    });
    this.form_r = new FormGroup({
      numero_circular_r: new FormControl("", [Validators.required, Validators.minLength(4), Validators.pattern(/^\d{4}$/)]),
      fecha_r: new FormControl(this.fecha, [Validators.required,]),
      asunto_r: new FormControl("", [Validators.required,]),
      oficio_atencion_r: new FormControl("", [Validators.required, Validators.pattern(/^([A-Z]+\/\d{1,4}\/\d{1,4})(\s*(,|y)\s*[A-Z]+\/\d{1,4}\/\d{1,4})*$/)]),
      proyecto_r: new FormControl("", [Validators.required,]),
      justificacion_r: new FormControl("", [Validators.required,]),
      solicitud_afectacion_presupuestal_r: new FormControl("", [Validators.required]),
      formato_adecuacion_metas_r: new FormControl("", [Validators.required]),
      copias_r: new FormControl(""),
      proyectos_r: new FormArray([]),
      destinatario_r: new FormControl(""),

    });
    this.charachtersCount = this.form.value.justificacion ? this.form.value.justificacionlength : 0;
    this.counter = `${this.charachtersCount}/${this.maxlength}`;
    this.allData = this.allData.bind(this);
  }

  //LOGICA MAS PROYECTOS CREAR ESTRUCTURA
  get proyectos(): FormArray {
    return this.form.get('proyectos') as FormArray;
  }

  get proyectos_R(): FormArray {
    return this.form_r.get('proyectos_r') as FormArray;
  }

  get proyectoFormGroup(): FormGroup[] {
    return this.proyectos.controls as FormGroup[];
  }

  get proyectoFormGroup_R(): FormGroup[] {
    return this.proyectos_R.controls as FormGroup[];
  }
  // AGREGAR UN NUEVO PROYECTO AL REGISTROS
  agregarProyecto() {
    const proyectoForm = new FormGroup({
      nombre_proyecto: new FormControl('',),
      dependencia: new FormControl('',),
      monto: new FormControl("",),
    });
    this.proyectos.push(proyectoForm);
    this.resultadoFinal2 = ''
    this.resultadoFinal_input_proyectos.push('');
  }
  agregarProyecto_R() {
    const proyectoForm = new FormGroup({
      nombre_proyecto_r: new FormControl('',),
      dependencia_r: new FormControl('',),
      monto_r: new FormControl("",),
    });
    this.proyectos_R.push(proyectoForm);
    this.resultadoFinal2_r = ''
  }

  //ELIMINAR UN PROEYCTO DEL FORMULARIO
  eliminarProyecto(index: number, event: Event) {
    this.proyectos.removeAt(index);
    this.resultadoFinal2 = ''
    this.resultadoFinal_input_proyectos.splice(index, 1);
    event.stopPropagation(); // Evita que el clic afecte el panel
  }
  eliminarProyecto_R(index: number, event: Event) {
    this.proyectos_R.removeAt(index);
    this.resultadoFinal2_r = ''
    event.stopPropagation();
  }

  //METODO DE LOS MONTOS PRINCIPALES
  onInput(valorMascara: string) {
    const valor = valorMascara.replace(/[^0-9.]/g, ''); // 🔵 Permitir números y punto decimal
    if (!valor || isNaN(parseFloat(valor))) {
      this.resultadoFinal = '';
      return;
    }

    let numero = parseFloat(valor);
    let cantidadFormateada = this.numberFormatService.formatAsCurrency(numero); // 🔵 Formatea número
    let cantidadEnTexto = this.numberFormatService.numberToWords(numero); // 🔵 Convierte a texto

    this.resultadoFinal = `${cantidadFormateada} (${cantidadEnTexto})`; // 🔵 Genera la salida final
  }
  onInput_R(valorMascara: string) {
    const valor = valorMascara.replace(/[^0-9.]/g, ''); // 🔵 Permitir números y punto decimal
    if (!valor || isNaN(parseFloat(valor))) {
      this.resultadoFinal_r = '';
      this.form_r.get('monto_r')?.setValue('');
      return;
    }

    let numero = parseFloat(valor);
    let cantidadFormateada = this.numberFormatService.formatAsCurrency(numero); // 🔵 Formatea número
    let cantidadEnTexto = this.numberFormatService.numberToWords(numero); // 🔵 Convierte a texto
    this.resultadoFinal_r = `${cantidadFormateada} (${cantidadEnTexto})`

  }
  //METODO DE LOS MONTOS  DE LOS PROYECTOS
  actualizarMontoProyecto(valor: string, index: number) {
  this.resultadoFinal_input_proyectos[index] = valor ?? '';

  // Guardar el monto en el FormControl que ya tienes.
  this.proyectos.at(index).get('monto')?.setValue(valor ?? '');

  if (!valor || isNaN(parseFloat(valor.replace(/[^0-9.]/g, '')))) {
    this.resultadoFinal_proyectos[index] = '';
    return;
  }

  const numero = parseFloat(valor.replace(/[^0-9.]/g, ''));

  const cantidadFormateada =
    this.numberFormatService.formatAsCurrency(numero);

  const cantidadEnTexto =
    this.numberFormatService.numberToWords(numero);

  this.resultadoFinal_proyectos[index] =
    `${cantidadFormateada} (${cantidadEnTexto})`;
  }

  onInput2(event: any,index: number) {
    let valor = event.target.value.replace(/[^0-9.]/g, ''); // 🔵 Permitir números y punto decimal
    if (!valor || isNaN(parseFloat(valor))) {
      this.resultadoFinal2 = '';
      return;
    }

    let numero = parseFloat(valor);
    let cantidadFormateada = this.numberFormatService.formatAsCurrency(numero); // 🔵 Formatea número
    let cantidadEnTexto = this.numberFormatService.numberToWords(numero); // 🔵 Convierte a texto

    this.resultadoFinal2 = `${cantidadFormateada} (${cantidadEnTexto})`; 
    this.resultadoFinal_input_proyectos[index] =
    `${cantidadFormateada} (${cantidadEnTexto})`;
  }
  onInput2_R(event: any) {
    let valor = event.target.value.replace(/[^0-9.]/g, ''); // 🔵 Permitir números y punto decimal
    if (!valor || isNaN(parseFloat(valor))) {
      this.resultadoFinal2_r = '';
      return;
    }

    let numero = parseFloat(valor);
    let cantidadFormateada = this.numberFormatService.formatAsCurrency(numero); // 🔵 Formatea número
    let cantidadEnTexto = this.numberFormatService.numberToWords(numero); // 🔵 Convierte a texto

    this.resultadoFinal2_r = `${cantidadFormateada} (${cantidadEnTexto})`; // 🔵 Genera la salida final
  }
  //MANEJO DEL CONTADOR DE PALABRAS EN LA JUSTIFICACION
  public onValueChange(ev: string): void {
    this.charachtersCount = ev.length;
    this.counter = `${this.charachtersCount}/${this.maxlength}`;
  }
  public onValueChange_R(ev: string): void {
    this.charachtersCount = ev.length;
    this.counter = `${this.charachtersCount}/${this.maxlength}`;
  }
  //CUANDO EL ESTADO DEL RADIO  PROCEDENTE O INPROCEDENTE, SE EJECUTA
  public onChangeProcedencias(value: boolean): void {
    this.log(`valueChange ${value}`);
    if (value === false) {
      this.form.get('destinatario')?.setValidators([Validators.required]);
      console.log("valor es falso")
    }
    else {
      this.form.get('destinatario')?.setValidators([]);
      this.cargo = ""
      this.form.get('destinatario')?.setValue('');
      console.log("valor es true")
    }
    this.form.get('destinatario')?.updateValueAndValidity();
  }
  public onChangeProcedencias_R(value: boolean): void {
    this.log(`valueChange ${value}`);
    if (value === false) {
      this.form_r.get('destinatario_r')?.setValidators([Validators.required]);
      console.log("valor es falso")
    }
    else {
      this.form_r.get('destinatario_r')?.setValidators([]);
      this.cargo = ""
      this.form_r.get('destinatario_r')?.setValue('');
      console.log("valor es true")
    }
    this.form_r.get('destinatario_r')?.updateValueAndValidity()
  }
  //CUANDO EL ESTADO DEL RADIO  PROYECTOS NUEVOS O EXISTENTES, SE EJECUTA
  public onChangeProyectosNuevos(value: boolean): void {
    this.log(`valueChange ${value}`);
    if (value === true) {
      this.dep = ""
      console.log("valor es falso")
    }
    else {
      this.dep = ""
      console.log("valor es true")
    }
  }
  public onChangeProyectosNuevos_R(value: boolean): void {
    this.log(`valueChange ${value}`);
    if (value === true) {
      this.dep_r = ""
      console.log("valor es falso")
    }
    else {
      this.dep_r = ""
      console.log("valor es true")
    }
  }
  //CUANDO EL ESTADO DEL RADIO  UN PROYECTO O MAS, SE EJECUTA
  public onChangeProyectosMas(value: boolean): void {
    this.log(`valueChange ${value}`);
    if (value === true) {
      this.form.get('proyecto')?.setValue("")
      this.form.get('proyecto')?.clearValidators();
      this.form.get('proyecto')?.updateValueAndValidity();
      (this.form.get('proyectos') as FormArray).controls.forEach((control) => {
        control.get("nombre_proyecto")?.setValidators([Validators.required]);
        control.get("dependencia")?.setValidators([Validators.required]);
        control.get("monto")?.setValidators([Validators.required]);

        control.get("monto")?.updateValueAndValidity();
        control.get("nombre_proyecto")?.updateValueAndValidity();
        control.get("dependencia")?.updateValueAndValidity();
      });


    }
    else {
      // Restaurar validación original de `proyecto`
      this.form.get('proyecto')?.setValidators([Validators.required]);
      this.form.get('proyecto')?.updateValueAndValidity();

      // Quitar validadores de `proyectos`
      (this.form.get('proyectos') as FormArray).controls.forEach((control) => {
        control.get("nombre_proyecto")?.clearValidators();
        control.get("dependencia")?.clearValidators();
        control.get("monto")?.clearValidators();

        control.get("monto")?.updateValueAndValidity();
        control.get("nombre_proyecto")?.updateValueAndValidity();
        control.get("dependencia")?.updateValueAndValidity();
      });
    }
  }
  public onChangeProyectosMas_R(value: boolean): void {
    this.log(`valueChange ${value}`);
    if (value === true) {
      this.form.get('proyecto_r')?.setValue("")
      this.form_r.get('proyecto_r')?.clearValidators();
      this.form_r.get('proyecto_r')?.updateValueAndValidity();
      (this.form_r.get('proyectos_r') as FormArray).controls.forEach((control) => {
        control.get("monto_r")?.setValidators([Validators.required]);
        control.get("nombre_proyecto_r")?.setValidators([Validators.required]);
        control.get("dependencia_r")?.setValidators([Validators.required]);

        control.get("monto_r")?.updateValueAndValidity();
        control.get("nombre_proyecto_r")?.updateValueAndValidity();
        control.get("dependencia_r")?.updateValueAndValidity();
      });
    }
    else {
      // Restaurar validación original de `proyecto`
      this.form_r.get('proyecto_r')?.setValidators([Validators.required]);
      this.form_r.get('proyecto_r')?.updateValueAndValidity();

      // Quitar validadores de `proyectos`
      (this.form_r.get('proyectos_r') as FormArray).controls.forEach((control) => {
        control.get("monto_r")?.clearValidators();
        control.get("nombre_proyecto_r")?.clearValidators();
        control.get("dependencia_r")?.clearValidators();

        control.get("monto_r")?.updateValueAndValidity();
        control.get("nombre_proyecto_r")?.updateValueAndValidity();
        control.get("dependencia_r")?.updateValueAndValidity();
      });
    }
  }
  //MANTIENE LOS REGISTROS O ACCIONES  IMPORTANTES
  private log(event: string): void {
    this.events.unshift(`${event}`);
  }
  // TRAE LOS PROYECTOS DE 2024 Y 2025, LOS MANTIENE AL INICIAR(ENDPOINT)
  public GetProyectos() {
    this.apiService.CatalaogoQ().subscribe(
      (data) => {
        this.Proyecto = data.respuesta
        this.Proyecto_r = data.respuesta
        console.log("Proyectos", data.respuesta)
      },
      (error) => {
        console.log(error)

      }
    );
  }
  // TRAE LOS DESTINATARIOS Y LOS MANTIENE AL INICIAR(POCKETBASE)
  async GetDestinatarios() {
    try {
      const response = await this.pocketBaseService.getRecords("destinatarios");
      this.Destinatario = response
      this.Destinatario_r = response
    } catch (error) {
      console.error("Error al obtener registros:", error);
    }

  }
  //////////////////////////////////////////////////////
  ///////// AGREGAR AMPLIACION A POCKETBASE  ///////////
  //////////////////////////////////////////////////////
  async agregarAmpliacion() {
    let body_json = {
      aprobado: this.cheked,
      q_existente: this.cheked2,
      mas_proyectos: this.cheked3,
      num_circular: this.form.value.numero_circular,
      fecha: this.form.value.fecha,
      asunto: this.form.value.asunto,
      aten_circular: this.form.value.oficio_atencion,
      proyecto: this.form.value.proyecto,
      dep: this.dep,
      monto: this.resultadoFinal,
      justificacion: this.form.value.justificacion,
      sap: this.form.value.solicitud_afectacion_presupuestal,
      fam: this.form.value.formato_adecuacion_metas,
      copias: this.copia,
      tipo_oficio: "Ampliación",
      doe: this.Doe_aux,
      proyectos: this.form.value.proyectos,
      destinatario: this.form.value.destinatario,
      cargo: this.cargo
    }

    try {
      const respuesta = await this.pocketBaseService.addRecord('ampliaciones', body_json);
      for (const proyecto of this.form.value.proyectos) {
        await this.pocketBaseService.agregarProyectoAmpliacion(
          respuesta.id,
          proyecto.nombre_proyecto,
          proyecto.dependencia,
          proyecto.monto
        );
      }
    } catch (error) {
      console.error('Error al agregar el registro:', error);
    }
  }
  ///////////////////////////////////////////////////////
  ///////// AGREGAR REDUCCIONES A POCKETBASE  ///////////
  //////////////////////////////////////////////////////
  async agregarReducciones() {
    let body_json = {
      aprobado: this.auth_r,
      q_existente: this.exits,
      mas_proyectos: this.plus,
      num_circular: this.form_r.value.numero_circular_r,
      fecha: this.form_r.value.fecha_r,
      asunto: this.form_r.value.asunto_r,
      aten_circular: this.form_r.value.oficio_atencion_r,
      proyecto: this.form_r.value.proyecto_r,
      dep: this.dep_r,
      monto: this.resultadoFinal_r,
      justificacion: this.form_r.value.justificacion_r,
      sap: this.form_r.value.solicitud_afectacion_presupuestal_r,
      fam: this.form_r.value.formato_adecuacion_metas_r,
      copias: this.copia_r,
      proyectos: this.form_r.value.proyectos_r,
      destinatario: this.form_r.value.destinatario_r,
      cargo: this.cargo_r
    }

    try {
      const respuesta = await this.pocketBaseService.addRecord('reducciones', body_json);
      for (const proyecto of this.form_r.value.proyectos_r) {
        await this.pocketBaseService.agregarProyectoReduccion(
          respuesta.id,
          proyecto.nombre_proyecto_r,
          proyecto.dependencia_r,
          proyecto.monto_r
        );
      }
    } catch (error) {
      console.error('Error al agregar el registro:', error);
    }
  }
  //**************************OBTENER AMPLIACIONES DESDE POCKET BASE(GRID)****************************
  async obtenerAmpliaciones() {
    try {
      const response = await this.pocketBaseService.getRecords("ampliaciones");
      this.getAmpliaciones = response.map(item => ({
        ...item,
        Estado: item['aprobado'] ? "Procedente" : "Improcedente"
      }));
    } catch (error) {
      console.error("Error al obtener registros:", error);
    }
  }
  //**************************OBTENER REDUCCIONES DESDE POCKET BASE (GRID)****************************
  async obtenerReducciones() {
    try {
      const response = await this.pocketBaseService.getRecords("reducciones");
      this.getReducciones = response.map(item => ({
        ...item,
        Estado: item['aprobado'] ? "Procedente" : "Improcedente"
      }));
    } catch (error) {
      console.error("Error al obtener registros:", error);
    }
  }
  // EXPORTAR TODOS LOS DATOS DE AMPLIACIONES
  columnasAmpliaciones: ColumnaTabla[] = [
    { field: "acciones", title: "Accion", width: 150, center: false, frozen: false },
    { field: "aprobado", title: "Estado", width: 120, center: true, frozen: false },
    { field: "num_circular", title: "Circular", width: 130, center: true, frozen: false },
    { field: "proyecto", title: "Proyecto", width: 250, center: false, frozen: false },
    { field: "created", title: "Creacion", width: 170, center: true, frozen: false },
    { field: "updated", title: "Modificacion", width: 170, center: true, frozen: false },
    { field: "asunto", title: "Asunto", width: 200, center: false, frozen: false },
    { field: "aten_circular", title: "Circular Atencion", width: 190, center: true, frozen: false },
    { field: "dep", title: "Dependencia", width: 190, center: false, frozen: false },
    { field: "justificacion", title: "Justificación", width: 300, center: false, frozen: false },
  ];
  columnasOficiosAmpliacion: ColumnaTabla[] = [
    { field: "name", title: "Nombre de Archivo", width: 230, center: false, frozen: false },
    { field: "size", title: "Tamaño", width: 130, center: true, frozen: false },
    { field: "creation_time", title: "Creación", width: 160, center: false, frozen: false },
    { field: "modification_time", title: "Modificación", width: 160, center: false, frozen: false },
    { field: "acciones", title: "Acciones", width: 210, center: false, frozen: false },
  ];
  columnasReducciones = this.columnasAmpliaciones.map(col => ({ ...col }));
  columnasOficiosReduccion = this.columnasOficiosAmpliacion.map(col => ({ ...col }));

  accionesColumna: MenuItem[] = [];

  abrirMenuColumna(evento: MouseEvent, menu: Menu, columnas: ColumnaTabla[], col: ColumnaTabla, filas: any[]): void {
    const indice = columnas.indexOf(col);
    const mover = (destino: number) => {
      columnas.splice(indice, 1);
      columnas.splice(destino, 0, col);
    };
    const ajustar = (columna: ColumnaTabla) => {
      const contexto = document.createElement('canvas').getContext('2d');
      if (!contexto) return;
      contexto.font = getComputedStyle(evento.target as Element).font || '14px sans-serif';
      let ancho = contexto.measureText(columna.title).width + 100;
      for (const fila of filas) {
        const valor = fila[columna.field];
        const texto = columna.field === 'acciones' ? 'Descargar  Ver PDF' :
          columna.field === 'aprobado' ? (valor ? 'Autorizado' : 'Improcedencia') :
          ['created', 'updated'].includes(columna.field) && valor ? this.formatDate(valor) : String(valor ?? '');
        ancho = Math.max(ancho, contexto.measureText(texto).width + 32);
      }
      columna.width = Math.ceil(ancho);
    };
    this.accionesColumna = [
      { label: col.frozen ? 'Desfijar columna' : 'Fijar columna', command: () => { col.frozen = !col.frozen; } },
      { label: 'Mover a la izquierda', disabled: indice === 0, command: () => mover(indice - 1) },
      { label: 'Mover a la derecha', disabled: indice === columnas.length - 1, command: () => mover(indice + 1) },
      { label: 'Ajustar ancho', command: () => ajustar(col) },
      { label: 'Ajustar todos los anchos', command: () => columnas.forEach(ajustar) }
    ];
    menu.show(evento);
  }

  readonly ordenTablero = [{ field: 'Estado', order: 1 }];
  readonly sugerencias = new WeakMap<object, string[]>();

  filtrarOpciones<T, K extends keyof T>(control: object, opciones: readonly T[], campo: K, consulta: string): void {
    const texto = consulta.toLocaleLowerCase();
    const valores = opciones.map(opcion => String(opcion[campo] ?? ''));
    this.sugerencias.set(control, valores.filter(valor => valor.toLocaleLowerCase().includes(texto)));
  }

  private agruparParaExcel(filas: any[]) {
    const grupo = this.group[0].field;
    const grupos = new Map<string, any[]>();
    for (const fila of [...filas].sort((a, b) => String(a.id).localeCompare(String(b.id)))) {
      const valor = String(fila[grupo] ?? '');
      if (!grupos.has(valor)) grupos.set(valor, []);
      grupos.get(valor)!.push(fila);
    }
    const data = Array.from(grupos.keys()).sort().map(value => ({
      field: grupo, value, items: grupos.get(value)!, aggregates: {}
    }));
    return { data, group: this.group };
  }

  public allData() {
    return this.agruparParaExcel(this.getAmpliaciones);
  }

  public allData_R() {
    return this.agruparParaExcel(this.getReducciones);
  }

  async exportarExcel(resultado: ReturnType<AdecuacionesContentComponent['allData']>, nombre: string): Promise<void> {
    const XLSX = await import('xlsx');
    const filas: (string | number | boolean | null)[][] = [
      ['Estado', 'Circular', 'Proyecto', 'Creacion', 'Modificacion', 'Asunto', 'Circular Atencion', 'Dependencia', 'Justificación']
    ];
    for (const grupo of resultado.data) {
      filas.push([grupo.value]);
      for (const fila of grupo.items) {
        filas.push([fila.aprobado, fila.num_circular, fila.proyecto, fila.created, fila.updated,
          fila.asunto, fila.aten_circular, fila.dep, fila.justificacion]);
      }
    }
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, XLSX.utils.aoa_to_sheet(filas), 'Registros');
    XLSX.writeFile(libro, nombre);
  }
  //EDITAR REGISTROS DE AMPLIACIONES(GRID)
  public editarRegistro(dataItem: any): void {
    this.idRegistroSeleccionado = dataItem.id;
    const datatime = dataItem.fecha
    const fechaConvertida = new Date(datatime);
    this.form.patchValue({
      numero_circular: dataItem.num_circular,
      asunto: dataItem.asunto,
      fecha: fechaConvertida,
      oficio_atencion: dataItem.aten_circular,
      proyecto: dataItem.proyecto,
      justificacion: dataItem.justificacion,
      solicitud_afectacion_presupuestal: dataItem.sap,
      formato_adecuacion_metas: dataItem.fam,
      destinatario: dataItem.destinatario,
    });
    // Variables adicionales que no están en el formulario
    this.dep = dataItem.dep;
    this.resultadoFinal = dataItem.monto;
    this.copia = dataItem.copias;
    this.cheked = dataItem.aprobado;
    this.cheked2 = dataItem.q_existente;
    this.cheked3 = dataItem.mas_proyectos;
    this.cargo = dataItem.cargo

    this.pocketBaseService.getRecords_ampliacion_proy("ampliaciones_proy", dataItem.id).then((record: any) => {
      if (record.items) {
        this.actualizarFormulario(record.items);
      } else {
        console.warn("⚠️ No hay proyectos relacionados.");
      }
    }).catch((error: any) => console.error("❌ Error al obtener datos:", error));
  }
  //TRAER AL FORM MAS PROYECTOS SI ES QUE EXISTEN
  public actualizarFormulario(proyectos: any[]) {
    const proyectosFormArray = this.form.get('proyectos') as FormArray;
    proyectosFormArray.clear(); // Limpiar antes de agregar nuevos
    proyectos.forEach((proyecto: any) => {
      proyectosFormArray.push(
        new FormGroup({
          nombre_proyecto: new FormControl(proyecto.nombre_proyecto),
          dependencia: new FormControl(proyecto.dependencia),
          monto: new FormControl(proyecto.monto)
        })
      );
    });
  }
  //EDITAR REGISTROS DE REDUCCIONES(GRID)
  public editarRegistro_R(dataItem: any): void {
    this.idRegistroSeleccionado_r = dataItem.id;
    console.log("Editar registros", this.idRegistroSeleccionado_r)
    const datatime = dataItem.fecha
    const fechaConvertida = new Date(datatime);
    this.form_r.patchValue({
      numero_circular_r: dataItem.num_circular,
      asunto_r: dataItem.asunto,
      fecha_r: fechaConvertida,
      oficio_atencion_r: dataItem.aten_circular,
      proyecto_r: dataItem.proyecto,
      justificacion_r: dataItem.justificacion,
      solicitud_afectacion_presupuestal_r: dataItem.sap,
      formato_adecuacion_metas_r: dataItem.fam,
      proyectos_r: dataItem.proyectos, // No sirvio esta parte de traer los demas Q's
      destinatario_r: dataItem.destinatario,
    });
    // Variables adicionales que no están en el formulario
    this.dep_r = dataItem.dep;
    this.resultadoFinal_r = dataItem.monto;
    this.copia_r = dataItem.copias;
    this.auth_r = dataItem.aprobado;
    this.exits = dataItem.q_existente;
    this.plus = dataItem.mas_proyectos;
    this.cargo_r = dataItem.cargo
    this.pocketBaseService.getRecords_reduccion_proy("reducciones_proy", dataItem.id).then((record: any) => {
      console.log("🛠️ Datos completos con proyectos:", record);
      if (record.items) {
        this.actualizarFormulario_R(record.items);
      } else {
        console.warn("⚠️ No hay proyectos relacionados.");
      }
    }).catch((error: any) => console.error("❌ Error al obtener datos:", error));

  }
  //TRAER AL FORM MAS PROYECTOS SI ES QUE EXISTEN
  public actualizarFormulario_R(proyectos: any[]) {
    const proyectosFormArray = this.form_r.get('proyectos_r') as FormArray;
    proyectosFormArray.clear();
    proyectos.forEach((proyecto: any) => {
      proyectosFormArray.push(
        new FormGroup({
          nombre_proyecto_r: new FormControl(proyecto.nombre_proyecto),
          dependencia_r: new FormControl(proyecto.dependencia),
          monto_r: new FormControl(proyecto.monto)
        })
      );
    });
  }
  ////////////////////////////////////////////////////////////////////////////////
  ///////// ACTUALIZAR AMPLIACIONES A POCKETBASE Y ACTUALIZAR OFICIO  ////////////
  ///////////////////////////////////////////////////////////////////////////////
  async actualizarAmpliaciones(id: string) {
    let proyectosFormArray = (this.form.get('proyectos') as FormArray).value;
    let proyectosTransformados = proyectosFormArray.map((proyecto: any) => ({
      nombre_proyecto: proyecto.nombre_proyecto,
      dependencia: proyecto.dependencia,
      monto: proyecto.monto
    }));
    let datosActualizados = {
      aprobado: this.cheked,
      q_existente: this.cheked2,
      mas_proyectos: this.cheked3,
      num_circular: this.form.value.numero_circular,
      fecha: this.form.value.fecha,
      asunto: this.form.value.asunto,
      aten_circular: this.form.value.oficio_atencion,
      proyecto: this.form.value.proyecto,
      dep: this.dep,
      monto: this.resultadoFinal,
      justificacion: this.form.value.justificacion,
      sap: this.form.value.solicitud_afectacion_presupuestal,
      fam: this.form.value.formato_adecuacion_metas,
      copias: this.copia,
      proyectos: this.form.value.proyectos,
      destinatario: this.form.value.destinatario,
      cargo: this.cargo,
      tipo_oficio: "ampliacion",
      doe: this.Doe_aux
    }
    try {
      const respuesta = await this.pocketBaseService.updateRecord('ampliaciones', 'ampliaciones_proy', 'ampliaciones_id', id, datosActualizados, proyectosTransformados);
      let data = JSON.stringify(datosActualizados);
      this.isDisabled = true;
      this.adecuacionesService.GenerarOficio(data).subscribe(
        (response) => {
          this.idRegistroSeleccionado = ""
          this.obtenerAmpliaciones()
          this.GetFiles();
          this.isDisabled = false;
          this.form.reset();
          this.form.reset({
            fecha: new Date() // Restaura el campo de fecha al día actual
          });
          this.dep = ''
          this.resultadoFinal = ''
          this.copia = ''
          this.cargo = ''
          if (response.success != true) {
            this.isDisabled = false;
            this.idRegistroSeleccionado = ""
            this.notificationService.add({ key: 'center', severity: 'warn', detail: "Algo Salio mal", life: 2500 });
          }
          else {
            this.idRegistroSeleccionado = ""
            this.isDisabled = false;
            this.notificationService.add({ key: 'center', severity: 'success', detail: "La Circular se Genero con Exito", life: 2500 });
          }
        },
        (error) => {
          console.log(error)
        }
      );
    } catch (error) {
      console.error('Error al actualizar el registro:', error);
    }
  }

  ////////////////////////////////////////////////////////////////////////////////
  ///////// ACTUALIZAR AMPLIACIONES A POCKETBASE Y ACTUALIZAR OFICIO  ////////////
  ///////////////////////////////////////////////////////////////////////////////
  async actualizarReducciones(id: string) {
    let proyectosFormArray = (this.form_r.get('proyectos_r') as FormArray).value;
    let proyectosTransformados = proyectosFormArray.map((proyecto: any) => ({
      nombre_proyecto: proyecto.nombre_proyecto_r,
      dependencia: proyecto.dependencia_r,
      monto: proyecto.monto_r
    }));
    let datosActualizados = {
      aprobado: this.auth_r,
      q_existente: this.exits,
      mas_proyectos: this.plus,
      num_circular: this.form_r.value.numero_circular_r,
      fecha: this.form_r.value.fecha_r,
      asunto: this.form_r.value.asunto_r,
      aten_circular: this.form_r.value.oficio_atencion_r,
      proyecto: this.form_r.value.proyecto_r,
      dep: this.dep_r,
      monto: this.resultadoFinal_r,
      justificacion: this.form_r.value.justificacion_r,
      sap: this.form_r.value.solicitud_afectacion_presupuestal_r,
      fam: this.form_r.value.formato_adecuacion_metas_r,
      copias: this.copia_r,
      proyectos: this.form_r.value.proyectos_r,
      destinatario: this.form_r.value.destinatario_r,
      cargo: this.cargo_r,
      tipo_oficio: "reduccion",
      doe: this.Doe_aux_r
    }

    try {
      const respuesta = await this.pocketBaseService.updateRecord('reducciones', 'reducciones_proy', 'reducciones_id', id, datosActualizados, proyectosTransformados);
      let data = JSON.stringify(datosActualizados);
      this.isDisabled = true;
      this.adecuacionesService.GenerarOficioReduccion(data).subscribe(
        (response) => {
          this.idRegistroSeleccionado_r = ""
          this.obtenerReducciones()
          this.GetFiles_R();
          this.isDisabled = false;
          this.form_r.reset();
          this.form_r.reset({
            fecha_r: new Date() // Restaura el campo de fecha al día actual
          });
          this.dep_r = ''
          this.resultadoFinal_r = ''
          this.resultadoFinal_r_input = ''
          this.copia_r = ''
          this.cargo_r = ''
          if (response.success != true) {
            this.isDisabled = false;
            this.idRegistroSeleccionado_r = ""
            this.notificationService.add({ key: 'center', severity: 'warn', detail: "Algo Salio mal", life: 2500 });
          }
          else {
            this.idRegistroSeleccionado_r = ""
            this.isDisabled = false;
            this.notificationService.add({ key: 'center', severity: 'success', detail: "La Circular se Genero con Exito", life: 2500 });
          }
        },
        (error) => {
          console.log(error)
        }
      );
    } catch (error) {
      console.error('Error al actualizar el registro:', error);
    }
  }

  //METODO QUE VALIDA EL ID QUE SE ACTUALIZARA E INVOCA SU ACTUALIZACION
  public guardarCambios(): void {
    if (!this.idRegistroSeleccionado) {
      console.error("No hay un ID de registro seleccionado");
      return;
    }

    this.actualizarAmpliaciones(this.idRegistroSeleccionado);
  }
  public guardarCambiosReducciones(): void {
    if (!this.idRegistroSeleccionado_r) {
      return;
    }
    this.actualizarReducciones(this.idRegistroSeleccionado_r);
  }

  //METODO QUE INVALIDA EL ID Y CANCELA LA ACTUALIZACION
  public cancelarCambios(): void {
    this.idRegistroSeleccionado = ""
    this.obtenerAmpliaciones()
    this.GetFiles();
    this.isDisabled = false;
    this.form.reset();
    this.form.reset({
      fecha: new Date() // Restaura el campo de fecha al día actual
    });
    this.dep = ''
    this.resultadoFinal = ''
    this.copia = ''
    this.cargo = ''
  }
  public cancelarCambiosReducciones(): void {
    this.idRegistroSeleccionado_r = ""
    this.obtenerReducciones()
    this.GetFiles_R();
    this.isDisabled = false;
    this.form_r.reset();
    this.form_r.reset({
      fecha_r: new Date() // Restaura el campo de fecha al día actual
    });
    this.dep_r = ''
    this.resultadoFinal_r = ''
    this.resultadoFinal_r_input = ''
    this.copia_r = ''
    this.cargo_r = ''
  }

  ////////////////////////////////////////////////////////////////////////////////
  ///////// GENERA OFICIOS DE AMPLIACIONES  ////////////
  ///////////////////////////////////////////////////////////////////////////////
  public GenerarAmpliacion() {
    let body_json = {
      aprobado: this.cheked,
      q_existente: this.cheked2,
      mas_proyectos: this.cheked3,
      num_circular: this.form.value.numero_circular,
      fecha: this.form.value.fecha,
      asunto: this.form.value.asunto,
      aten_circular: this.form.value.oficio_atencion,
      proyecto: this.form.value.proyecto,
      dep: this.dep,
      monto: this.resultadoFinal,
      justificacion: this.form.value.justificacion,
      sap: this.form.value.solicitud_afectacion_presupuestal,
      fam: this.form.value.formato_adecuacion_metas,
      copias: this.copia,
      proyectos: this.form.value.proyectos.map((proyecto: any) => ({
        ...proyecto,
        monto: String(proyecto.monto).replace(/,/g, '')
      })),
      destinatario: this.form.value.destinatario,
      cargo: this.cargo,
      tipo_oficio: "ampliacion",
      doe: this.Doe_aux
    }
    let data = JSON.stringify(body_json);
    console.log('PROYECTOS EN EL FORMULARIO:', this.form.value.proyectos);
    console.log('MONTO EN EL FORMULARIO:', this.form.value.monto);
    console.log(
  'MONTO DE CADA PROYECTO:',
  this.form.value.proyectos.map((p: any) => p.monto)
);
    this.isDisabled = true;
    this.agregarAmpliacion() //AGREGAMOS A POCKET BASE
    this.adecuacionesService.GenerarOficio(data).subscribe(
      (response) => {
        this.obtenerAmpliaciones()
        this.GetFiles();
        this.resultadoFinal_input = ""
        this.isDisabled = false;
        this.form.reset()
        this.dep = ''
        this.resultadoFinal = ''
        this.form.reset({
          fecha: new Date() // Restaura el campo de fecha al día actual
        });
        this.copia = ''
        this.cargo = ''
        console.log(response)
        if (response.success != true) {
          this.isDisabled = false;
          this.notificationService.add({ key: 'center', severity: 'warn', detail: "Algo Salio mal", life: 2500 });
        }
        else {
          this.isDisabled = false;
          this.notificationService.add({ key: 'center', severity: 'success', detail: "La Circular se Genero con Exito", life: 2500 });
        }
      },
      (error) => {
        console.log(error)
        console.error('ERROR AL GENERAR EL OFICIO:', error);
        console.error('STATUS:', error.status);
        console.error('MESSAGE:', error.message);
        console.error('ERROR BODY:', error.error);
        this.isDisabled = false;
        this.notificationService.add({ key: 'center', severity: 'error', detail: "Existe un error", life: 2500 });
      }
    );
  }

  ////////////////////////////////////////////////////////////////////////////////
  ///////// GENERA OFICIOS DE REDUCCIONES  ////////////
  ///////////////////////////////////////////////////////////////////////////////
  public GenerarReduccion() {
    let body_json = {
      aprobado: this.auth_r,
      q_existente: this.exits,
      mas_proyectos: this.plus,
      num_circular: this.form_r.value.numero_circular_r,
      fecha: this.form_r.value.fecha_r,
      asunto: this.form_r.value.asunto_r,
      aten_circular: this.form_r.value.oficio_atencion_r,
      proyecto: this.form_r.value.proyecto_r,
      dep: this.dep_r,
      monto: this.resultadoFinal_r,
      justificacion: this.form_r.value.justificacion_r,
      sap: this.form_r.value.solicitud_afectacion_presupuestal_r,
      fam: this.form_r.value.formato_adecuacion_metas_r,
      copias: this.copia_r,
      proyectos: this.form_r.value.proyectos_r,
      destinatario: this.form_r.value.destinatario_r,
      cargo: this.cargo_r,
      tipo_oficio: "reduccion",
      doe: this.Doe_aux_r
    }
    console.log("reduccion_data", body_json)
    let data = JSON.stringify(body_json);
    this.isDisabled = true;
    this.agregarReducciones() //AGREGAMOS A POCKET BASE
    this.adecuacionesService.GenerarOficioReduccion(data).subscribe(
      (response) => {
        this.obtenerReducciones()
        this.GetFiles_R();
        this.resultadoFinal_r_input = ''
        this.isDisabled = false;
        this.form_r.reset()
        this.dep_r = ''
        this.resultadoFinal_r = ''
        this.form_r.reset({
          fecha_r: new Date() // Restaura el campo de fecha al día actual
        });
        this.copia_r = ''
        this.cargo_r = ''
        console.log(response)
        if (response.success != true) {
          this.isDisabled = false;
          this.notificationService.add({ key: 'center', severity: 'warn', detail: "Algo Salio mal", life: 2500 });
        }
        else {
          this.isDisabled = false;
          this.notificationService.add({ key: 'center', severity: 'success', detail: "La Circular se Genero con Exito", life: 2500 });
        }
      },
      (error) => {
        console.log(error)
        this.isDisabled = false;
        this.notificationService.add({ key: 'center', severity: 'error', detail: "Existe un error", life: 2500 });
      }
    );

  }

  //ACCION QUE SE EJECUTA AL BUSCAR  Y ASIGNA VALORES(DEP Y DOE) DEPENDIENDO DE LA SELECCION DE PROYECTO EXISTENTE
  public valueChangeProyecto(proy: string): void {
    if (proy === "") {
      this.dep = ""
      this.DestinatarioFiltrado = [];
      return;
    }
    const contactData = this.Proyecto.find((c) =>
      c.Proyecto.toLowerCase().includes(proy.toLocaleLowerCase())
    );
    if (contactData) {
      this.dep = contactData.dependencia;
      this.siglas = contactData.siglas;
       // Buscar el DoE correspondiente
      const contactData2 = this.Doe.find((c) =>
        c.siglas.toLowerCase().includes(this.siglas.toLocaleLowerCase())
      );
      if (contactData2) {
        this.Doe_aux = contactData2.DoE;
      }
      // 🔹 Filtrar los destinatarios que pertenecen a la dependencia
    this.DestinatarioFiltrado = this.Destinatario.filter(
      d => d.Doe?.toLowerCase() === this.siglas?.toLowerCase()).map(d=> d.destinatario);
      console.log("siglas",this.siglas)
    console.log("des",this.DestinatarioFiltrado)
    
      if (this.dep_dir !== "") {
        if (this.dep_dir === this.siglas) {
          console.log("Coincide");
          this.notificationService.add({ key: 'right', severity: 'success', detail: "El destinario pertenece a la dependencia ", life: 2500 });
        }
        else {
          console.log("No Coinciden");
          this.notificationService.add({ key: 'right', severity: 'error', detail: "El destinario NO pertenece a la dependencia ", life: 2500 });
        }
      }
      else {
        console.log("data", contactData.dependencia);
      }
    } else {
      console.warn("No se encontró un contacto con las siglas proporcionadas.");
      this.dep = "";
    }
  }


  public valueChangeProyecto_R(proy: string): void {
    if (proy === "") {
      this.dep_r = ""
      this.DestinatarioFiltrado_r = [];
      return;
    }
    const contactData = this.Proyecto_r.find((c) =>
      c.Proyecto.toLowerCase().includes(proy.toLocaleLowerCase())
    );
    console.log("proyectoselecionado",contactData)
    if (contactData) {
      this.dep_r = contactData.dependencia;
      this.siglas_r = contactData.siglas;
      const contactData2 = this.Doe.find((c) =>
        c.siglas.toLowerCase().includes(this.siglas_r.toLocaleLowerCase())
      );
      console.log("doe seleccioando",contactData2)
      if (contactData2) {
        this.Doe_aux_r = contactData2.DoE;
      }
      console.log("destia",this.Destinatario_r)
        // 🔹 Filtrar los destinatarios que pertenecen a la dependencia
    this.DestinatarioFiltrado_r = this.Destinatario_r.filter(
      d => d.Doe?.toLowerCase() === this.siglas_r.toLowerCase()).map(d=> d.destinatario);
      console.log("siglas",this.siglas_r)
    console.log("des_r",this.DestinatarioFiltrado_r)

      if (this.dep_dir_r !== "") {
        if (this.dep_dir_r === this.siglas_r) {
          console.log("Coincide");
          this.notificationService.add({ key: 'right', severity: 'success', detail: "El destinario pertenece a la dependencia ", life: 2500 });
        }
        else {
          console.log("No Coinciden");
          this.notificationService.add({ key: 'right', severity: 'error', detail: "El destinario NO pertenece a la dependencia ", life: 2500 });
        }
      }
      else {
        console.log("data", contactData.dependencia);
      }
    }
    else {
      console.warn("No se encontró un contacto con las siglas proporcionadas.");
      this.dep = ""; // O asigna un valor predeterminado.
    }
  }

  //ACCION QUE SE EJECUTA AL BUSCAR  Y ASIGNA VALORES(DOE) DEPENDIENDO DE LA SELECCION DE DEPENDENCIA, CASO DONDE ES UN Q NUEVO
  public valueChangeDoE(dep: string): void {
    if (dep === "") {
      return;
    }
    const contactData = this.Doe.find((c) =>
      c.nombre?.toLowerCase().includes(dep?.toLocaleLowerCase())
    );
    if (contactData) {
      this.Doe_aux = contactData.DoE;
      this.DoE_dir = contactData.siglas
      this.dep = contactData.nombre
      if (this.dep_dir !== "") {
        if (this.DoE_dir === this.dep_dir) {
          this.notificationService.add({ key: 'right', severity: 'success', detail: "El destinario pertenece a la dependencia ", life: 2500 });
        }
        else {
          this.notificationService.add({ key: 'right', severity: 'error', detail: "El destinario NO pertenece a la dependencia ", life: 2500 });
        }
      }
      else {
        console.log("cargo", this.Doe_aux);
        console.log("DoE", this.DoE_dir);
      }
    }
    else {
      console.warn("No se encontró un contacto con las siglas proporcionadas.");
      this.dep = "";
    }
  }
  public valueChangeDoE_R(dep: string): void {
    if (dep === "") {
      return;
    }
    const contactData = this.Doe.find((c) =>
      c.nombre.toLowerCase().includes(dep.toLocaleLowerCase())
    );
    if (contactData) {
      this.dep_r = contactData.nombre
      this.Doe_aux_r = contactData.DoE;
      this.DoE_dir_r = contactData.siglas;
      if (this.dep_dir_r !== "") {
        if (this.DoE_dir_r === this.dep_dir_r) {
          this.notificationService.add({ key: 'right', severity: 'success', detail: "El destinario pertenece a la dependencia ", life: 2500 });
        }
        else {
          this.notificationService.add({ key: 'right', severity: 'error', detail: "El destinario NO pertenece a la dependencia ", life: 2500 });
        }

      }
      else {
        console.log("cargo", this.Doe_aux_r);
        console.log("DoE", this.DoE_dir);
      }
    }
    else {
      console.warn("No se encontró un contacto con las siglas proporcionadas.");
      this.dep = ""; // O asigna un valor predeterminado.
    }
  }

  //ACCION QUE SE EJECUTA AL BUSCAR  Y ASIGNA VALORES(DOE) DEPENDIENDO DE LA SELECCION DE DESTINATARIOS, CASO DONDE NO ES PROCEDENTE
  public valueChangeDestinatarios(proy: string): void {
    if (proy === "") {
      this.cargo = ""
      this.dep_dir = "";
      return;
    }
    const contactData = this.Destinatario.find((c) =>
      c.destinatario?.toLowerCase().includes(proy.toLocaleLowerCase())
    );
    if (contactData) {
      this.cargo = contactData.cargo;
      this.dep_dir = contactData.Doe
      if (this.dep !== "") {
        if (this.dep_dir === this.siglas || this.DoE_dir === this.dep_dir) {
          this.notificationService.add({ key: 'right', severity: 'success', detail: "El destinario pertenece a la dependencia ", life: 2500 });
        }
        else {
          this.notificationService.add({ key: 'right', severity: 'error', detail: "El destinario NO pertenece a la dependencia ", life: 2500 });
        }
      }
      else {
        console.log("cargo", this.cargo);
        console.log("DoE", this.dep_dir);
      }
    }
    else {
      console.warn("No se encontró un contacto con las siglas proporcionadas.");
      this.dep = ""; // O asigna un valor predeterminado.
    }
  }

  public valueChangeDestinatarios_R(proy: string): void {
    if (proy === "") {
      this.cargo_r = ""
       this.dep_dir_r = "";
      return;
    }
    const contactData = this.Destinatario_r.find((c) =>
      c.destinatario?.toLowerCase().includes(proy.toLocaleLowerCase())
    );
    if (contactData) {
      this.cargo_r = contactData.cargo;
      this.dep_dir_r = contactData.Doe
      if (this.dep_r !== "") {
        if (this.dep_dir_r === this.siglas_r || this.DoE_dir_r === this.dep_dir_r) {
          this.notificationService.add({ key: 'right', severity: 'success', detail: "El destinario pertenece a la dependencia ", life: 2500 });
        }
        else {
          this.notificationService.add({ key: 'right', severity: 'error', detail: "El destinario NO pertenece a la dependencia ", life: 2500 });
        }
      }
      else {
        console.log("cargo", this.cargo_r);
        console.log("DoE", this.dep_dir_r);
      }
    }
    else {
      console.warn("No se encontró un contacto con las siglas proporcionadas.");
      this.dep = "";
    }
  }

  // METODO QUE COMPRUEBA QUE LAS DEPENDENCIAS COINCIDAN ENTRE PROYECTOS NO ES LIMITATIVA PARA ENVIAR 
  public Comprobacion() {
    const formArray = this.form.get('proyectos') as FormArray;
    formArray.controls.forEach(control => {
      control.get("dependencia")?.updateValueAndValidity();
    });
    const dependencias = formArray.controls.map(control => control.get("dependencia")?.value);
    const dependenciasValidas = dependencias.filter(dep => dep !== "" && dep !== null && dep !== undefined);
    if (dependenciasValidas.length < 2) {
      console.warn("No hay suficientes valores válidos para comparar.");
    }
    else {
      const todasIguales = dependenciasValidas.every(dep => dep === dependenciasValidas[0]);
      if (!todasIguales) {
        console.error("Error: Todas las dependencias deben ser iguales.");
        alert("Error: las dependencias deben ser iguales.");
      }
      else {
        this.dep = dependenciasValidas[0];
        this.notificationService.add({ key: 'center', severity: 'success', detail: "Correcto: las dependencias coinciden", life: 2500 });
        console.log("Dependencia seleccionada:", this.dep);
      }
    }
  }
  public Comprobacion_R() {
    const formArray = this.form_r.get('proyectos_r') as FormArray;
    formArray.controls.forEach(control => {
      control.get("dependencia_r")?.updateValueAndValidity();
    });
    const dependencias = formArray.controls.map(control => control.get("dependencia_r")?.value);
    const dependenciasValidas = dependencias.filter(dep => dep !== "" && dep !== null && dep !== undefined);
    if (dependenciasValidas.length < 2) {
      console.warn("No hay suficientes valores válidos para comparar.");
    }
    else {
      const todasIguales = dependenciasValidas.every(dep => dep === dependenciasValidas[0]);
      if (!todasIguales) {
        alert("Error: las dependencias deben ser iguales.");
      }
      else {
        this.dep_r = dependenciasValidas[0];
        this.notificationService.add({ key: 'center', severity: 'success', detail: "Correcto: las dependencias coinciden", life: 2500 });
        console.log("Dependencia seleccionada:", this.dep_r);
      }
    }
  }

  //ACCION QUE SE EJECUTA AL BUSCAR  Y ASIGNA VALORES(DOE) DEPENDIENDO DE LA SELECCION DE PROEYCTOS, CASO DONDE SON MAS Q
  public valueChangeProyectos(index: number, proy: any): void {
    if (proy === "") {
      this.dep = ""
      return;
    }
    const contactData = this.Proyecto.find((c) =>
      c.Proyecto.toLowerCase().includes(proy.toLocaleLowerCase())
    );
    if (contactData) {
      this.proyectos.at(index).patchValue({
        dependencia: contactData.dependencia
      });
      this.dep = contactData.dependencia
      this.siglas = contactData.siglas;
      const contactData2 = this.Doe.find((c) =>
        c.siglas.toLowerCase().includes(this.siglas.toLocaleLowerCase())
      );
      if (contactData2) {
        this.Doe_aux = contactData2.DoE;
      }
      if (this.dep_dir !== "") {
        if (this.dep_dir === this.siglas || this.DoE_dir === this.dep_dir) {
          this.notificationService.add({ key: 'right', severity: 'success', detail: "El destinario pertenece a la dependencia ", life: 2500 });
        }
        else {
          console.log("No Coinciden");
          this.notificationService.add({ key: 'right', severity: 'error', detail: "El destinario NO pertenece a la dependencia ", life: 2500 });
        }
      }
      else {
        console.log("data3", this.dep);
      }

    }
    else {
      console.warn("No se encontró un contacto con las siglas proporcionadas.");
      this.dep = ""; // O asigna un valor predeterminado.
    }
  }
  public valueChangeProyectos_R(index: number, proy: any): void {
    if (proy === "") {
      this.dep_r = ""
      return;
    }
    const contactData = this.Proyecto.find((c) =>
      c.Proyecto.toLowerCase().includes(proy.toLocaleLowerCase())
    );
    if (contactData) {
      this.proyectos_R.at(index).patchValue({
        dependencia_r: contactData.dependencia
      });
      this.siglas_r = contactData.siglas;
      const contactData2 = this.Doe.find((c) =>
        c.siglas.toLowerCase().includes(this.siglas_r.toLocaleLowerCase())
      );
      if (contactData2) {
        this.Doe_aux_r = contactData2.DoE;
      }
      if (this.dep_dir_r !== "") {
        if (this.dep_dir_r === this.siglas_r) {
          this.notificationService.add({ key: 'right', severity: 'success', detail: "El destinario pertenece a la dependencia ", life: 2500 });
        }
        else {
          this.notificationService.add({ key: 'right', severity: 'error', detail: "El destinario NO pertenece a la dependencia ", life: 2500 });
        }
      }
      else {
        console.log("data2", this.proyectos_R.value.dependencia);
      }
    }
    else {
      console.warn("No se encontró un contacto con las siglas proporcionadas.");
      this.dep = ""; // O asigna un valor predeterminado.
    }
  }

  //ACCION QUE SE EJECUTA AL BUSCAR  Y ASIGNA VALORES(FIRMANTES) DEPENDIENDO DE LA SELECCION DE FIRMANTES
  public valueChangeCopias(copia: string): void {
    if (copia === "") {
      return;
    }
    const contactData = this.copias.find((c) =>
      c.siglas.toLowerCase().includes(copia.toLowerCase())
    );
    if (contactData) {
      if (!this.copia.split("/").includes(contactData.siglas)) {
        this.copia = this.copia ? `${this.copia}/${contactData.siglas}` : contactData.siglas;
      }
      this.form.controls["copias"].setValue("");
    }
    else {
      console.warn("No se encontró un contacto con las siglas proporcionadas.");
    }
  }
  public valueChangeCopias_R(copia: string): void {
    if (copia === "") {
      return;
    }
    const contactData = this.copias.find((c) =>
      c.siglas.toLowerCase().includes(copia.toLowerCase())
    );
    if (contactData) {
      // Si ya existe, evitamos agregar duplicados
      if (!this.copia_r.split("/").includes(contactData.siglas)) {
        this.copia_r = this.copia_r ? `${this.copia_r}/${contactData.siglas}` : contactData.siglas;
      }
      this.form_r.controls["copias_r"].setValue("");
    } else {
      console.warn("No se encontró un contacto con las siglas proporcionadas.");
    }
  }

  //FUNCION PARA ELIMINAR  FIRMANTES UNO POR UNO
  public removeElementFromCopia(elemento: string): void {
    if (!this.copia) return;
    let elementos = this.copia.split("/").filter(el => el !== elemento);
    this.copia = elementos.join("/") || "";
  }
  public removeElementFromCopia_R(elemento: string): void {
    if (!this.copia_r) return;
    let elementos = this.copia_r.split("/").filter(el => el !== elemento);
    this.copia_r = elementos.join("/") || "";
  }

  //FUNCION PARA ELIMINAR TODOS LOS FIMANTES
  public clearCopia(): void {
    this.copia = "";
    this.form.reset()
    this.form.controls["copias"].setValue("");;
  }
  public clearCopia_R(): void {
    this.copia_r = "";
    this.form_r.reset()
    this.form_r.controls["copias_r"].setValue("");
    console.log("Variable copia limpiada.");
  }

  // CARGAR LAS DEPENDENCIAS DE POCKETBASE
  public loadDependencias() {
    this.pocketBaseService.getDependencias().then(
      (data) => {
        this.dependencias = data.map((item: any) => ({
          nombre: item.nombre,
          siglas: item.siglas
        }));
        this.Doe = data.map((item: any) => ({
          nombre: item.nombre,
          siglas: item.siglas,
          DoE: item.doe
        }))
      },
      (error) => {
        console.error('Error al cargar las tareas:', error);
      }
    );
  }
  // CARGAR LAS FIRMANTES DE POCKETBASE
  public loadCopias() {
    this.pocketBaseService.getCopias().then(
      (data) => {
        this.copias = data.map((item: any) => ({
          siglas: item.siglas,
          nombre: item.nombre
        }));

      },
      (error) => {
        console.error('Error al cargar las tareas:', error);
      }
    );
  }
}
