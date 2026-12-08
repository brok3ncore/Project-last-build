import { Routes } from '@angular/router';
import { HomeComponent } from './home.component';
import { ReactCatalogComponent } from './react-catalog.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Главная — Академия TOP Курсы' },
  { path: 'courses', component: ReactCatalogComponent, title: 'Курсы — Академия TOP' },
  { path: 'courses/add', component: ReactCatalogComponent, title: 'Добавить курс — Академия TOP' },
  { path: 'courses/:id/buy', component: ReactCatalogComponent, title: 'Оплата курса — Академия TOP' },
  { path: 'courses/:id', component: ReactCatalogComponent, title: 'Курс — Академия TOP' },
  { path: 'payment-success/:id', component: ReactCatalogComponent, title: 'Покупка оформлена — Академия TOP' },
  { path: 'admin', component: ReactCatalogComponent, title: 'Панель администратора — Академия TOP' },
  { path: '**', redirectTo: '' }
];
