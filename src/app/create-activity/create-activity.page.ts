import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ToastController, AlertController, ActionSheetController } from '@ionic/angular';
import { StorageService } from '../services/storage.service';
import { Atividade } from '../models/atividade.model';

@Component({
  selector: 'app-create-activity',
  templateUrl: './create-activity.page.html',
  styleUrls: ['./create-activity.page.scss'],
  standalone: false,
})
export class CreateActivityPage implements OnInit {
  atividade: Partial<Atividade> = {
    tipoDesporto: 'Corrida',
    data: new Date().toISOString().split('T')[0],
    duracao: 30,
    local: '',
    intensidade: 'moderada',
    observacoes: '',
    favorita: false
  };
  editando = false;
  atividadeId: string | null = null;
  fotoPerfil: string = '';
  horas: number = 0;
  minutos: number = 30;

  tiposDesporto = ['Corrida', 'Ciclismo', 'Ginásio', 'Futebol', 'Caminhada', 'Natação', 'Outro'];
  intensidades = ['baixa', 'moderada', 'alta'];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private storageService: StorageService,
    private toastController: ToastController,
    private alertController: AlertController,
    private actionSheetController: ActionSheetController
  ) {}

  ngOnInit() {
    this.carregarFotoPerfil();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.editando = true;
      this.atividadeId = id;
      const atividadeExistente = this.storageService.getAtividadeById(id);
      if (atividadeExistente) {
        this.atividade = { ...atividadeExistente };
        this.horas = Math.floor(atividadeExistente.duracao / 60);
        this.minutos = atividadeExistente.duracao % 60;
      }
    }
    const tipo = this.route.snapshot.queryParamMap.get('tipo');
    if (tipo) {
      this.atividade.tipoDesporto = tipo;
    }
  }

  ionViewWillEnter() {
    this.carregarFotoPerfil();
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

  async salvar() {
    const valido = await this.validarFormulario();
    if (!valido) {
      return;
    }

    this.atividade.duracao = this.horas * 60 + this.minutos;

    try {
      if (this.editando && this.atividadeId) {
        const atividadeAtualizada: Atividade = {
          id: this.atividadeId,
          tipoDesporto: this.atividade.tipoDesporto!,
          data: this.atividade.data!,
          duracao: this.atividade.duracao!,
          local: this.atividade.local!,
          intensidade: this.atividade.intensidade!,
          observacoes: this.atividade.observacoes || '',
          favorita: this.atividade.favorita || false,
          createdAt: (this.atividade as Atividade).createdAt || new Date().toISOString()
        };
        this.storageService.updateAtividade(this.atividadeId, atividadeAtualizada);
        await this.mostrarSucesso('Atividade atualizada com sucesso');
      } else {
        const novaAtividade: Atividade = {
          id: Date.now().toString(),
          tipoDesporto: this.atividade.tipoDesporto!,
          data: this.atividade.data!,
          duracao: this.atividade.duracao!,
          local: this.atividade.local!,
          intensidade: this.atividade.intensidade!,
          observacoes: this.atividade.observacoes || '',
          favorita: false,
          createdAt: new Date().toISOString()
        };
        this.storageService.addAtividade(novaAtividade);
        await this.mostrarSucesso('Atividade criada com sucesso');
      }
      this.router.navigate(['/home']);
    } catch (error) {
      await this.mostrarErro('Erro ao salvar atividade');
    }
  }

  async validarFormulario(): Promise<boolean> {
    if (!this.atividade.tipoDesporto) {
      await this.mostrarErro('Por favor, selecione o tipo de desporto');
      return false;
    }
    if (!this.atividade.data) {
      await this.mostrarErro('Por favor, selecione a data da atividade');
      return false;
    }
    if (!this.atividade.local || this.atividade.local.trim() === '') {
      await this.mostrarErro('Por favor, preencha o local da atividade');
      return false;
    }
    if (this.horas < 0 || this.minutos < 0 || (this.horas === 0 && this.minutos === 0)) {
      await this.mostrarErro('Por favor, insira uma duração válida');
      return false;
    }
    return true;
  }

  async mostrarErro(mensagem: string) {
    const toast = await this.toastController.create({
      message: mensagem,
      duration: 2000,
      color: 'danger',
      position: 'top',
      cssClass: 'custom-toast'
    });
    await toast.present();
  }

  async mostrarSucesso(mensagem: string) {
    const toast = await this.toastController.create({
      message: mensagem,
      duration: 2000,
      color: 'success',
      position: 'top',
      cssClass: 'custom-toast'
    });
    await toast.present();
  }

  voltar() {
    this.router.navigate(['/home']);
  }
}