import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { TiposDispositivoPage } from './tipos-dispositivo.page';

const routes: Routes = [
  {
    path: '',
    component: TiposDispositivoPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TiposDispositivoPageRoutingModule {}
