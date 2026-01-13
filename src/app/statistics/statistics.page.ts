import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ActionSheetController } from '@ionic/angular';
import { StorageService } from '../services/storage.service';
import { Atividade } from '../models/atividade.model';

@Component({
  selector: 'app-statistics',
  templateUrl: './statistics.page.html',
  styleUrls: ['./statistics.page.scss'],
  standalone: false,
})
export class StatisticsPage implements OnInit {
  atividades: Atividade[] = [];
  mesSelecionado: string = '';
  anoSelecionado: string = new Date().getFullYear().toString();
  tipoFiltro: string = 'todos';
  fotoPerfil: string = '';

  meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  anos: string[] = [];
  tiposDesporto: string[] = [];

  totalAtividades: number = 0;
  minutosTotais: number = 0;
  desportoMaisPraticado: string = '-';
  localMaisFrequentado: string = '-';

  constructor(
    private router: Router,
    private storageService: StorageService,
    private actionSheetController: ActionSheetController
  ) {}

  ngOnInit() {
    const dataAtual = new Date();
    this.mesSelecionado = this.meses[dataAtual.getMonth()];
    this.carregarFotoPerfil();
    this.carregarAnos();
    this.carregarTiposDesporto();
    this.calcularEstatisticas();
  }

  ionViewWillEnter() {
    this.carregarFotoPerfil();
    this.calcularEstatisticas();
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

  carregarAnos() {
    const anoAtual = new Date().getFullYear();
    for (let i = anoAtual; i >= anoAtual - 5; i--) {
      this.anos.push(i.toString());
    }
  }

  carregarTiposDesporto() {
    const todasAtividades = this.storageService.getAtividades();
    const tipos = [...new Set(todasAtividades.map(a => a.tipoDesporto))];
    this.tiposDesporto = tipos;
  }

  formatarTempo(minutos: number): string {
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

  calcularEstatisticas() {
    let atividadesFiltradas = this.storageService.getAtividades();

    const mesNumero = this.meses.indexOf(this.mesSelecionado) + 1;
    const anoNumero = parseInt(this.anoSelecionado);

    atividadesFiltradas = atividadesFiltradas.filter(a => {
      const dataAtividade = new Date(a.data);
      const mesAtividade = dataAtividade.getMonth() + 1;
      const anoAtividade = dataAtividade.getFullYear();

      if (mesAtividade !== mesNumero || anoAtividade !== anoNumero) {
        return false;
      }

      if (this.tipoFiltro !== 'todos' && a.tipoDesporto !== this.tipoFiltro) {
        return false;
      }

      return true;
    });

    this.totalAtividades = atividadesFiltradas.length;
    this.minutosTotais = atividadesFiltradas.reduce((total, a) => total + (a.duracao || 0), 0);

    if (atividadesFiltradas.length > 0) {
      const desportos = atividadesFiltradas.map(a => a.tipoDesporto);
      const contagemDesportos: { [key: string]: number } = {};
      desportos.forEach(d => {
        contagemDesportos[d] = (contagemDesportos[d] || 0) + 1;
      });
      this.desportoMaisPraticado = Object.keys(contagemDesportos).reduce((a, b) =>
        contagemDesportos[a] > contagemDesportos[b] ? a : b
      );

      const locais = atividadesFiltradas.map(a => a.local).filter(l => l);
      const contagemLocais: { [key: string]: number } = {};
      locais.forEach(l => {
        contagemLocais[l] = (contagemLocais[l] || 0) + 1;
      });
      if (Object.keys(contagemLocais).length > 0) {
        this.localMaisFrequentado = Object.keys(contagemLocais).reduce((a, b) =>
          contagemLocais[a] > contagemLocais[b] ? a : b
        );
      } else {
        this.localMaisFrequentado = '-';
      }
    } else {
      this.desportoMaisPraticado = '-';
      this.localMaisFrequentado = '-';
    }
  }

  onMesChange() {
    this.calcularEstatisticas();
  }

  onAnoChange() {
    this.calcularEstatisticas();
  }

  onTipoChange() {
    this.calcularEstatisticas();
  }

  voltar() {
    this.router.navigate(['/home']);
  }
}