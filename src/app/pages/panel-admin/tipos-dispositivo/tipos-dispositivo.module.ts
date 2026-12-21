import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { TiposDispositivoPageRoutingModule } from './tipos-dispositivo-routing.module';

import { TiposDispositivoPage } from './tipos-dispositivo.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    TiposDispositivoPageRoutingModule
  ],
  declarations: [TiposDispositivoPage]
})
export class TiposDispositivoPageModule {}
