import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
@Component({selector:'app-root',standalone:true,imports:[RouterLink,RouterLinkActive,RouterOutlet],template:`
<div class="shell"><header class="topbar"><a class="brand" routerLink="/"><span class="brand-mark">TOP</span><span>Академия <b>TOP Курсы</b></span></a><nav><a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Главная</a><a routerLink="/courses" routerLinkActive="active">Курсы</a><a routerLink="/admin" routerLinkActive="active">Администрирование</a><a routerLink="/courses/add" routerLinkActive="active" class="nav-cta">＋ Добавить курс</a></nav></header><main><router-outlet /></main><footer><span>© 2026 Академия TOP Курсы</span><span>Учись. Развивайся. Создавай.</span></footer></div>`})
export class AppComponent {}
