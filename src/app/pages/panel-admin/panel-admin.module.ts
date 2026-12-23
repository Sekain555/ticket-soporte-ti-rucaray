import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PanelAdminPageRoutingModule } from './panel-admin-routing.module';

import { ComponentsModule } from 'src/app/components/components.module';
import { PanelAdminPage } from './panel-admin.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ComponentsModule,
    PanelAdminPageRoutingModule
  ],
  declarations: [PanelAdminPage]
})
export class PanelAdminPageModule {}
