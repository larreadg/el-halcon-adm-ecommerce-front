import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/auth/login/login.component';
import { BannersComponent } from './features/banners/banners.component';
import { CategoriasComponent } from './features/categorias/categorias.component';
import { DescuentosComponent } from './features/descuentos/descuentos.component';
import { EtiquetasComponent } from './features/etiquetas/etiquetas.component';
import { MarcasComponent } from './features/marcas/marcas.component';
import { ParametrosComponent } from './features/parametros/parametros.component';
import { ProductosComponent } from './features/productos/productos.component';
import { MainLayoutComponent } from './shared/layout/main-layout.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'marcas', component: MarcasComponent },
      { path: 'categorias', component: CategoriasComponent },
      { path: 'etiquetas', component: EtiquetasComponent },
      { path: 'descuentos', component: DescuentosComponent },
      { path: 'productos', component: ProductosComponent },
      { path: 'banners', component: BannersComponent },
      { path: 'parametros', component: ParametrosComponent },
      { path: '', redirectTo: 'productos', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: '' },
];
