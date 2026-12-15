import { Component, inject, ViewEncapsulation } from '@angular/core';

import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { MenuItem } from 'primeng/api';
import { DrawerModule } from 'primeng/drawer';
import { FormsModule } from '@angular/forms';
import { ToggleSwitchModule } from 'primeng/toggleswitch';


import { UserManagementComponent } from './user-management/user-management.component';
import { PocketbaseService } from '../../services/pocketbase.service';

@Component({
  selector: 'app-administracion',
  imports: [ButtonModule, MenuModule, DrawerModule, UserManagementComponent,ToggleSwitchModule,FormsModule],
  templateUrl: './administracion.component.html',
  encapsulation: ViewEncapsulation.None,
  styleUrl: './administracion.component.scss'
})
export class AdministracionComponent {
readonly pocketbase_navidad = inject(PocketbaseService);

  drawerVisible = true;
  public selected: string | undefined = undefined;
  data: any;
  public isDisabled = false;


  items: MenuItem[] = [

    {
      label: 'Gestion de Usuarios',
      icon: 'pi pi-user',
      command: () => {
        this.selected = 'Gestion de Usuarios';
        this.drawerVisible = false
      }
    },
    { separator: true },
    {
      label: 'Gestion de Roles',
      icon: 'pi pi-users',
      command: () => {
        this.selected = 'Gestion de Roles';
        this.drawerVisible = false
      }
    },
    { separator: true },

    {
      label: 'Gestion de Permisos',
      icon: 'pi pi-gauge',
      command: () => {
        this.selected = 'Gestion de Permisos';
        this.drawerVisible = false
      }
    },


  ]

  constructor() {
    this.selected = 'Gestion de Usuarios';

  }

 
}
