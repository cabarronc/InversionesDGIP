import { Component } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DrawerModule } from 'primeng/drawer';
import { MenuModule } from 'primeng/menu';
import { AdecuacionesContentComponent } from '../adecuaciones-content/adecuaciones-content.component';

@Component({
  selector: 'app-adecuaciones',
  standalone: true,
  imports: [
    ButtonModule,
    DrawerModule,
    MenuModule,
    AdecuacionesContentComponent,
  ],
  templateUrl: './adecuaciones.component.html',
  styleUrl: './adecuaciones.component.scss',
})
export class AdecuacionesComponent {
  drawerVisible = true;
  selected = 'Ampliaciones';

  readonly items: MenuItem[] = [
    {
      label: 'Ampliaciones',
      icon: 'pi pi-plus',
      command: () => this.onSelect('Ampliaciones'),
    },
    { separator: true },
    {
      label: 'Reducciones',
      icon: 'pi pi-minus',
      command: () => this.onSelect('Reducciones'),
    },
    { separator: true },
    {
      label: 'Ajustes de Metas',
      icon: 'pi pi-sliders-h',
      command: () => this.onSelect('Ajustes de Metas'),
    },
    { separator: true },
    {
      label: 'Prórrogas',
      icon: 'pi pi-calendar',
      command: () => this.onSelect('Prorrogas'),
    },
    { separator: true },
    {
      label: 'Solicitudes de Afectación Presupuestal',
      icon: 'pi pi-file',
      command: () => this.onSelect('Solicitudes de Afectacion Presupuestal'),
    },
  ];

  onSelect(item: string): void {
    this.selected = item;
    this.drawerVisible = false;
  }
}