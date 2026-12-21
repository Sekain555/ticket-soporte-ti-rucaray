import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SlaPageRoutingModule } from './sla-routing.module';

import { SlaPage } from './sla.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    SlaPageRoutingModule
  ],
  declarations: [SlaPage]
})
export class SlaPageModule {}
