import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ButtonModule } from 'primeng/button';

import { AuthService } from '../../core/services/auth.service';

interface NavigationItem {
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet, ButtonModule],
  template: `
    <div class="main-layout surface-ground">
      <aside class="sidebar surface-section border-right-1 border-200 p-4 flex flex-column gap-4">
        <div class="brand-block">
          <div class="brand-logo-shell">
            <img src="/eh.png" alt="El Halcón Ferretería" class="brand-logo" />
          </div>
          <div class="brand-title">Panel de administración</div>
          <div class="brand-subtitle">Gestión de catálogo</div>
        </div>

        <nav class="flex flex-column gap-2">
          @for (item of navigationItems; track item.route) {
            <a
              [routerLink]="item.route"
              routerLinkActive="nav-link-active"
              class="nav-link flex align-items-center gap-2 text-700 px-3 py-2 border-round"
            >
              <i [class]="item.icon"></i>
              <span>{{ item.label }}</span>
            </a>
          }
        </nav>
      </aside>

      <div class="content-shell flex flex-column">
        <header class="surface-section border-bottom-1 border-200 px-4 py-3 flex justify-content-between align-items-center gap-3">
          <div>
            <div class="text-900 font-semibold">El Halcón Admin</div>
          </div>

          <div class="flex align-items-center gap-3">
            <span class="text-700 font-medium">{{ authService.getUsuario() ?? 'Usuario' }}</span>
            <button pButton type="button" label="Cerrar sesión" icon="pi pi-sign-out" severity="secondary" (click)="logout()"></button>
          </div>
        </header>

        <main class="flex-1 p-4">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }

      .main-layout {
        min-height: 100vh;
        width: 100%;
      }

      .sidebar {
        width: 100%;
        border-top: 4px solid #d8572a;
      }

      .brand-block {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .brand-logo-shell {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0;
      }

      .brand-logo {
        display: block;
        width: 100%;
        max-width: 12rem;
        height: auto;
      }

      .brand-title {
        font-size: 1rem;
        font-weight: 700;
        color: #072ac8;
      }

      .brand-subtitle {
        color: #5f6b7a;
        line-height: 1.4;
      }

      .nav-link {
        transition: background-color 0.2s ease, color 0.2s ease;
      }

      .nav-link-active {
        background: rgba(7, 42, 200, 0.1);
        color: #072ac8 !important;
        border-left: 4px solid #d8572a;
      }

      .content-shell {
        min-width: 0;
        width: 100%;
        flex: 1 1 auto;
      }

      @media (min-width: 992px) {
        .main-layout {
          display: flex;
        }

        .sidebar {
          width: 18rem;
          min-height: 100vh;
          position: sticky;
          top: 0;
          flex-shrink: 0;
        }
      }
    `,
  ],
})
export class MainLayoutComponent {
  protected readonly authService = inject(AuthService);
  protected readonly navigationItems: NavigationItem[] = [
    { label: 'Productos', route: '/productos', icon: 'pi pi-box' },
    { label: 'Marcas', route: '/marcas', icon: 'pi pi-tags' },
    { label: 'Categorías', route: '/categorias', icon: 'pi pi-sitemap' },
    { label: 'Etiquetas', route: '/etiquetas', icon: 'pi pi-tag' },
    { label: 'Descuentos', route: '/descuentos', icon: 'pi pi-percentage' },
    { label: 'Banners', route: '/banners', icon: 'pi pi-images' },
    { label: 'Parámetros', route: '/parametros', icon: 'pi pi-sliders-h' },
  ];

  protected logout(): void {
    this.authService.logout();
  }
}
