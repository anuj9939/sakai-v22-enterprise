import { Injectable, signal, effect } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LayoutService {
  private readonly _desktopMenuInactive = signal(false);
  private readonly _mobileMenuActive = signal(false);
  private readonly _darkMode = signal(false);

  readonly desktopMenuInactive = this._desktopMenuInactive.asReadonly();
  readonly mobileMenuActive = this._mobileMenuActive.asReadonly();
  readonly darkMode = this._darkMode.asReadonly();

  constructor() {
    effect(() => {
      const htmlEl = document.documentElement;
      if (this._darkMode()) {
        htmlEl.classList.add('app-dark');
      } else {
        htmlEl.classList.remove('app-dark');
      }
    });
  }

  toggleMenu(): void {
    if (window.innerWidth > 991) {
      this._desktopMenuInactive.update((v) => !v);
    } else {
      this._mobileMenuActive.update((v) => !v);
    }
  }

  closeMobileMenu(): void {
    this._mobileMenuActive.set(false);
  }

  toggleDarkMode(): void {
    this._darkMode.update((v) => !v);
  }
}
