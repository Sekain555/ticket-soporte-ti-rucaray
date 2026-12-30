import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { PanelAdminPage } from './panel-admin.page';

const routes: Routes = [
  {
    path: '',
    component: PanelAdminPage,
    children: [
      { path: '', redirectTo: 'usuarios', pathMatch: 'full' },
      {
        path: 'usuarios',
        loadChildren: () =>
          import('./usuarios/usuarios.module').then(
            (m) => m.UsuariosPageModule,
          ),
      },
      {
        path: 'sla',
        loadChildren: () =>
          import('./sla/sla.module').then((m) => m.SlaPageModule),
      },
      {
        path: 'tipos-dispositivo',
        loadChildren: () =>
          import('./tipos-dispositivo/tipos-dispositivo.module').then(
            (m) => m.TiposDispositivoPageModule,
          ),
      },
      {
        path: 'jornada',
        loadChildren: () =>
          import('./jornada/jornada.module').then((m) => m.JornadaPageModule),
      },
      {
        path: 'tokens',
        loadChildren: () =>
          import('./tokens/tokens.module').then((m) => m.TokensPageModule),
      },
      {
        path: 'auditoria',
        loadChildren: () =>
          import('./auditoria/auditoria.module').then(
            (m) => m.AuditoriaPageModule,
          ),
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PanelAdminPageRoutingModule {}
