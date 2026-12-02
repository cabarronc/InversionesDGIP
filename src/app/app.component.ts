import { Component,inject,OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { DialogService, WindowModule } from "@progress/kendo-angular-dialog";
import { TooltipModule } from '@progress/kendo-angular-tooltip';
import { AuthService } from './services/auth.service';
import { DialogModule} from '@progress/kendo-angular-dialog';
import { ClaudeComponent } from './views/claude/claude.component';
import { KENDO_LAYOUT } from '@progress/kendo-angular-layout';
import { FabGlobalComponent } from "./views/home/fab-global/fab-global.component";
import { DisclaimerComponent } from "./views/simulador/disclaimer/disclaimer.component";
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { PocketbaseService } from './services/pocketbase.service';



@Component({
    selector: 'app-root',
    imports: [RouterOutlet, WindowModule, TooltipModule, DialogModule, KENDO_LAYOUT, FabGlobalComponent, DisclaimerComponent, ToastModule],
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  protected  readonly pocketbase_navidad = inject(PocketbaseService);
  // public image = "https://github.com/cabarronc/RecursosMultimedia/blob/main/inversiones.png?raw=true";
   public image:string = "assets/inversiones.png";
  title = 'dgip-front';
    navidadActiva = false;
  constructor(
    private router: Router,
    private authService: AuthService,
    private dialogService: DialogService,
  ) {}
    ngOnInit(): void {
      void this.pocketbase_navidad.cargarApariencia();
    // Opcional: Configurar interceptores o inicializaciones globales
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        // Lógica adicional para navegación
        console.log('Navegación completada:', event.url);
      }
    });
  }


toggleNavidad(estado: boolean) {
  this.navidadActiva = estado;

  if (estado) {
    document.body.classList.add('modo-navidad');
  } else {
    document.body.classList.remove('modo-navidad');
  }
}
 
    abrirInterfaz() {
      this.dialogService.open({
        title: 'Centro de Datos',
        content: ClaudeComponent,   // Cargas tu componente aquí
        width: 800,
        height: 600
      });
    }

      public onCookiesAccepted(){

  }
  onCookiesRejected(){}

  openCookieSettings(){}
}
