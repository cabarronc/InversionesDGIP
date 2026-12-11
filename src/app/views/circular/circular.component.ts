import { Component, ViewEncapsulation } from '@angular/core';
import { CircularContentComponent } from "./circular-content/circular-content.component";
import { ButtonModule } from 'primeng/button';
import { DrawerModule } from 'primeng/drawer';
import { MenuModule } from 'primeng/menu';
import { MenuItem } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';
import { CardModule } from 'primeng/card';

@Component({
  selector: 'app-circular',
  imports: [ CircularContentComponent, ButtonModule, DrawerModule, MenuModule, AvatarModule, CardModule],
  templateUrl: './circular.component.html',
  encapsulation: ViewEncapsulation.None,
  styleUrl: './circular.component.scss'
})
export class CircularComponent {
  data: any;
  public isDisabled = false;
  // public selected = "Cicular";
  

  drawerVisible = true;

  selected: any;
  items: MenuItem[] = [

    {
      label: 'Circular',
      icon: 'pi pi-file-word',
      command: () => {
        this.selected = 'Circular';
      }
    },
    { separator: true },
    {
      label: 'Indicadores',
      icon: 'pi pi-check-square',
      command: () => {
        this.selected = 'Indicadores';
      }
    },
    { separator: true },

        {
          label: 'Actividades Vencidas',
          icon: 'pi pi-eye',
          command: () => {
            this.selected = 'Seguimiento Actividades Vencidas';
          }
        },
         { separator: true },
        {
          label: 'Fuentes',
          icon: 'pi pi-file-check',
          command: () => {
            this.selected = 'Seguimiento Fuentes';
          }
        },
        { separator: true },
        {
          label: 'Integrado',
          icon: 'pi pi-file',
          command: () => {
            this.selected = 'Seguimiento Integrado';
          }
        },
    { separator: true },
    {
      label: 'Graficos',
      icon: 'pi pi-chart-line',
      command: () => {
        this.selected = 'Graficos';
      }
    },
    { separator: true },
    {
      label: 'Puntos de Atencion',
      icon: 'pi pi-indent',
      command: () => {
        this.selected = 'Puntos de Atencion';
      }
    },
    { separator: true },
    {
      label: 'Integracion',
      icon: 'pi pi-file-plus',
      command: () => {
        this.selected = 'Integracion';
      }
    },
    { separator: true },
    {
      label: 'Comparacion',
      icon: 'pi pi-arrow-right-arrow-left',
      command: () => {
        this.selected = 'Comparacion';
      }
    }

  ]
  constructor() {
    this.selected = 'Circular';
  }


}
