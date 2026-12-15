import { Component, ViewEncapsulation } from '@angular/core';
import { CosaincegComponent } from "../cosainceg.component";
import { AuthService } from '../../../services/auth.service';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { MenuItem } from 'primeng/api';
import { DrawerModule } from 'primeng/drawer';

@Component({
    selector: 'app-reportes',
    imports: [ CosaincegComponent, ButtonModule, MenuModule, DrawerModule],

    templateUrl: './reportes.component.html',
    styleUrl: './reportes.component.scss'
})
export class ReportesComponent {

     drawerVisible = true;
    public selected: string | undefined = undefined;


  items: MenuItem[] = [

    {
      label: 'Cosainceg',
      icon: 'pi pi-book',
      command: () => {
        this.selected = 'Cosainceg';
      }
    },
    { separator: true },
    {
      label: 'Deuda',
      icon: 'pi pi-dollar',
      command: () => {
        this.selected = 'Deuda';
      }
    },
    { separator: true },

        {
          label: 'Inversion',
          icon: 'pi pi-gauge',
          command: () => {
            this.selected = 'Inversion';
          }
        },
         { separator: true },
        {
          label: 'PPI',
          icon: 'pi pi-file-check',
          command: () => {
            this.selected = 'PPI';
          }
        },
        { separator: true },
        {
          label: 'AvanceFinanciero',
          icon: 'pi pi-percentage',
          command: () => {
            this.selected = 'AvanceFinanciero';
          }
        },

  ]
    constructor(private permissions: AuthService) {    
       this.configurarMenu();
        this.selected = 'Cosainceg';
    }
 private configurarMenu(): void {
  const reportes = [
    { label: 'Cosainceg', permiso: 'cosainceg', icon: 'pi pi-book' },
    { label: 'Deuda', permiso: 'deuda', icon: 'pi pi-dollar' },
    { label: 'Inversion', permiso: 'inversion', icon: 'pi pi-gauge' },
    { label: 'PPI', permiso: 'ppi', icon: 'pi pi-file-check' },
    { label: 'AvanceFinanciero', permiso: 'avancefinanciero', icon: 'pi pi-percentage' }
  ];

  this.items = reportes.map(reporte => {
    const permitido = this.permissions.hasPermission(reporte.permiso, 'manage');

    return {
      label: reporte.label,
      icon: permitido ? reporte.icon : 'pi pi-lock',
      disabled: !permitido,
      styleClass: permitido ? '' : 'reporte-bloqueado',
      command: () => {
        this.selected = reporte.label;
        this.drawerVisible =false
      }
    };
  });

  this.selected = this.items.find(item => !item.disabled)?.label;
}
}

