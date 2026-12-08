import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { createElement, StrictMode } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import ReactCoursesApp from '../react/src/App';

@Component({
  selector: 'app-react-catalog',
  standalone: true,
  template: '<div #reactRoot class="react-catalog-root"></div>',
  styles: [':host { display: block; min-height: 60vh; }', '.react-catalog-root { width: 100%; }']
})
export class ReactCatalogComponent implements AfterViewInit, OnDestroy {
  @ViewChild('reactRoot', { static: true }) reactRoot!: ElementRef<HTMLDivElement>;
  private root?: Root;

  ngAfterViewInit(): void {
    this.root = createRoot(this.reactRoot.nativeElement);
    this.root.render(createElement(StrictMode, null,
      createElement(BrowserRouter, null, createElement(ReactCoursesApp))
    ));
  }

  ngOnDestroy(): void {
    this.root?.unmount();
  }
}
