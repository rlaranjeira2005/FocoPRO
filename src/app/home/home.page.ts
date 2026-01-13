import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ActionSheetController } from '@ionic/angular';
import { StorageService } from '../services/storage.service';
import { Atividade } from '../models/atividade.model';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  atividades: Atividade[] = [];
  tiposDesporto = [
    { nome: 'Corrida', icon: 'walk', cor: '#3880ff' },
    { nome: 'Ciclismo', icon: 'bicycle', cor: '#2dd36f' },
    { nome: 'Ginásio', icon: 'barbell', cor: '#ffc409' },
    { nome: 'Futebol', icon: 'football', cor: '#eb445a' },
    { nome: 'Caminhada', icon: 'footsteps', cor: '#92949c' },
    { nome: 'Natação', icon: 'body', cor: '#3dc2ff' }
  ];
  fotoPerfil: string = '';

  constructor(
    private router: Router,
    private storageService: StorageService,
    private actionSheetController: ActionSheetController
  ) {}

  ngOnInit() {
    this.carregarAtividades();
    this.carregarFotoPerfil();
  }

  ionViewWillEnter() {
    this.carregarAtividades();
    this.carregarFotoPerfil();
  }

  carregarAtividades() {
    this.atividades = this.storageService.getAtividades();
  }

  carregarFotoPerfil() {
    const usuario = this.storageService.getUsuarioLogado();
    this.fotoPerfil = usuario?.fotoPerfil || '';
  }

  navegarParaTipo(tipo: string) {
    this.router.navigate(['/history'], { queryParams: { tipo } });
  }

  navegarParaCriar() {
    this.router.navigate(['/create-activity']);
  }

  navegarParaEstatisticas() {
    this.router.navigate(['/statistics']);
  }

  async abrirMenuPerfil() {
    const actionSheet = await this.actionSheetController.create({
      header: 'Menu',
      cssClass: 'custom-action-sheet',
      buttons: [
        {
          text: 'Perfil',
          icon: 'person-outline',
          cssClass: 'action-sheet-button',
          handler: () => {
            this.router.navigate(['/profile']);
          }
        },
        {
          text: 'Histórico',
          icon: 'list-outline',
          cssClass: 'action-sheet-button',
          handler: () => {
            this.router.navigate(['/history']);
          }
        },
        {
          text: 'Estatísticas',
          icon: 'stats-chart-outline',
          cssClass: 'action-sheet-button',
          handler: () => {
            this.router.navigate(['/statistics']);
          }
        },
        {
          text: 'Sair',
          icon: 'log-out-outline',
          cssClass: 'action-sheet-button-destructive',
          handler: () => {
            this.fazerLogout();
          }
        },
        {
          text: 'Cancelar',
          icon: 'close',
          role: 'cancel',
          cssClass: 'action-sheet-button-cancel'
        }
      ]
    });
    await actionSheet.present();
  }

  fazerLogout() {
    this.storageService.setUsuarioLogado(null);
    this.router.navigate(['/login']);
  }
}