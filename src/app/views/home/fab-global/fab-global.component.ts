import { Component } from '@angular/core';
import { CommonModule } from "@angular/common";

import { ButtonModule } from 'primeng/button';
import { DialogService, DynamicDialogModule } from 'primeng/dynamicdialog';
import { ClaudeComponent } from '../../claude/claude.component';
import { KENDO_LAYOUT } from "@progress/kendo-angular-layout";



@Component({
    selector: 'app-fab-global',
    imports: [CommonModule, ButtonModule, DynamicDialogModule, KENDO_LAYOUT],
     providers: [DialogService],
    templateUrl: './fab-global.component.html',
    styleUrl: './fab-global.component.scss'
})
export class FabGlobalComponent {
public image = "https://github.com/cabarronc/RecursosMultimedia/blob/main/inversiones.png?raw=true";
  //  public image = "assets/inversiones.png";
 constructor(
    private dialogService: DialogService
  ) {}

  abrirInterfaz(): void {

    this.dialogService.open(ClaudeComponent, {
      header: 'Centro de Datos',
      width: '900px',
      height: '700px',
      modal: false,
      closable: true,
      maximizable: true,
      dismissableMask: false,
       autoZIndex: true,
      baseZIndex: 100000,
      styleClass: 'dialogo-centro-datos',
      contentStyle: {
    background: 'transparent',
    padding: '1.5rem'
  }
    });

  }
}
