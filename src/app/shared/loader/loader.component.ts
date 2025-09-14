import { NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { LoaderService } from './loader.service';

@Component({
  selector: 'app-loader',
  imports: [NgIf],
  templateUrl: './loader.component.html',
  styleUrl: './loader.component.css'
})
export class LoaderComponent {
 isLoading = false;
 
  constructor(private loaderervice: LoaderService) {
    this.loaderervice.loading$.subscribe(status => {
      this.isLoading = status;
    });
  }
}
