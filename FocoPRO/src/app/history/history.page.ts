import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertController, ToastController, ActionSheetController } from '@ionic/angular';
import { StorageService } from '../services/storage.service';
import { Atividade } from '../models/atividade.model';

@Component({
  selector: 'app-history',
  templateUrl: './history.page.html',
  styleUrls: ['./history.page.scss'],
  standalone: false,
})
export class HistoryPage implements OnInit {
  atividades: Atividade[] = [];
  tipoFiltro: string = '';
  atividadesFiltradas: Atividade[] = [];
  ordemPor: 'data' | 'intensidade' | 'duracao' = 'data';
  ordemCrescente: boolean = false;
  apenasFavoritas: boolean = false;
  todasAtividades: Atividade[] = [];
  fotoPerfil: string = '';

  tiposDesporto: string[] = [];
  indiceAtual: number = 0;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private storageService: StorageService,
    private alertController: AlertController,
    private toastController: ToastController,
    private actionSheetController: ActionSheetController
  ) {}

  ngOnInit() {
    this.tipoFiltro = this.route.snapshot.queryParamMap.get('tipo') || '';
    this.carregarFotoPerfil();
    this.carregarAtividades();
    this.carregarTiposDesporto();
  }

  ionViewWillEnter() {
    this.tipoFiltro = this.route.snapshot.queryParamMap.get('tipo') || '';
    this.carregarFotoPerfil();
    this.carregarAtividades();
  }

  carregarFotoPerfil() {
    const usuario = this.storageService.getUsuarioLogado();
    this.fotoPerfil = usuario?.fotoPerfil || '';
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

  carregarAtividades() {
    this.todasAtividades = this.storageService.getAtividades();
    this.atividades = this.storageService.getAtividades();
    this.filtrarEOrdenar();
  }

  carregarTiposDesporto() {
    const tipos = [...new Set(this.todasAtividades.map(a => a.tipoDesporto))];
    this.tiposDesporto = tipos;
  }

  temAtividadesDoTipo(tipo: string): boolean {
    return this.todasAtividades.some(a => a.tipoDesporto === tipo);
  }

  obterNumeroAtividade(atividade: Atividade, index: number): number {
    const tipo = atividade.tipoDesporto;
    const atividadesDoTipo = this.atividadesFiltradas.filter(a => a.tipoDesporto === tipo);
    const indiceNaListaDoTipo = atividadesDoTipo.findIndex(a => a.id === atividade.id);
    return indiceNaListaDoTipo >= 0 ? indiceNaListaDoTipo + 1 : index + 1;
  }

  filtrarEOrdenar() {
    let filtradas = [...this.atividades];

    if (this.tipoFiltro) {
      filtradas = filtradas.filter(a => a.tipoDesporto === this.tipoFiltro);
    }

    if (this.apenasFavoritas) {
      filtradas = filtradas.filter(a => a.favorita);
    }

    filtradas.sort((a, b) => {
      if (this.ordemPor === 'data') {
        const dataA = new Date(a.data).getTime();
        const dataB = new Date(b.data).getTime();
        return this.ordemCrescente ? dataA - dataB : dataB - dataA;
      } else if (this.ordemPor === 'intensidade') {
        const ordemIntensidade = { 'baixa': 1, 'moderada': 2, 'alta': 3 };
        const valorA = ordemIntensidade[a.intensidade] || 0;
        const valorB = ordemIntensidade[b.intensidade] || 0;
        return this.ordemCrescente ? valorA - valorB : valorB - valorA;
      } else if (this.ordemPor === 'duracao') {
        return this.ordemCrescente ? a.duracao - b.duracao : b.duracao - a.duracao;
      }
      return 0;
    });

    this.atividadesFiltradas = filtradas;
    this.indiceAtual = 0;
  }

  mudarTipo(direcao: number) {
    this.carregarTiposDesporto();
    if (this.tiposDesporto.length === 0) return;

    let indiceAtual = this.tipoFiltro ? this.tiposDesporto.indexOf(this.tipoFiltro) : -1;
    if (indiceAtual === -1) {
      indiceAtual = 0;
    }
    
    let novoIndice = indiceAtual + direcao;

    if (novoIndice < 0) {
      novoIndice = this.tiposDesporto.length - 1;
    } else if (novoIndice >= this.tiposDesporto.length) {
      novoIndice = 0;
    }

    this.tipoFiltro = this.tiposDesporto[novoIndice];
    this.filtrarEOrdenar();
  }

  toggleFavoritas() {
    this.apenasFavoritas = !this.apenasFavoritas;
    this.filtrarEOrdenar();
  }

  async toggleFavorita(atividade: Atividade) {
    this.storageService.toggleFavorita(atividade.id);
    this.carregarAtividades();
    const mensagem = atividade.favorita ? 'Removido dos favoritos' : 'Adicionado aos favoritos';
    const toast = await this.toastController.create({
      message: mensagem,
      duration: 1500,
      color: 'success',
      position: 'top',
      cssClass: 'custom-toast'
    });
    await toast.present();
  }

  async eliminarAtividade(atividade: Atividade) {
    const alert = await this.alertController.create({
      header: 'Eliminar Atividade',
      message: 'Tem a certeza que deseja eliminar esta atividade?',
      cssClass: 'custom-alert',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'alert-button-cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          cssClass: 'alert-button-destructive',
          handler: () => {
            this.storageService.deleteAtividade(atividade.id);
            this.carregarAtividades();
            this.toastController.create({
              message: 'Atividade eliminada',
              duration: 2000,
              color: 'success',
              position: 'top',
              cssClass: 'custom-toast'
            }).then(toast => toast.present());
          }
        }
      ]
    });

    await alert.present();
  }

  editarAtividade(atividade: Atividade) {
    this.router.navigate(['/create-activity', atividade.id]);
  }

  criarAtividade() {
    if (this.tipoFiltro) {
      this.router.navigate(['/create-activity'], { queryParams: { tipo: this.tipoFiltro } });
    } else {
      this.router.navigate(['/create-activity']);
    }
  }

  formatarDuracao(minutos: number): string {
    const horas = Math.floor(minutos / 60);
    const mins = minutos % 60;
    if (horas > 0 && mins > 0) {
      return `${horas}h ${mins}min`;
    } else if (horas > 0) {
      return `${horas}h`;
    } else {
      return `${mins}min`;
    }
  }

  voltar() {
    this.router.navigate(['/home']);
  }
}