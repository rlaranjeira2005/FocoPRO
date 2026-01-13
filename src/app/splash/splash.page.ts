import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { StorageService } from '../services/storage.service';

@Component({
  selector: 'app-splash',
  templateUrl: './splash.page.html',
  styleUrls: ['./splash.page.scss'],
  standalone: false,
})
export class SplashPage implements OnInit {

  constructor(
    private router: Router,
    private storageService: StorageService
  ) {}

  ngOnInit() {
    setTimeout(() => {
      const usuarioLogado = this.storageService.getUsuarioLogado();
      if (usuarioLogado) {
        this.router.navigate(['/home']);
      } else {
        this.router.navigate(['/login']);
      }
    }, 2000);
  }
}