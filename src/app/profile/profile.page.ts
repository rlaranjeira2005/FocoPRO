import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController, ActionSheetController, AlertController } from '@ionic/angular';
import { StorageService } from '../services/storage.service';
import { Usuario } from '../models/atividade.model';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: false,
})
export class ProfilePage implements OnInit {
  usuario: Usuario | null = null;
  nome: string = '';
  senhaAtual: string = '';
  novaSenha: string = '';
  confirmarSenha: string = '';
  fotoPerfil: string = '';

  constructor(
    private router: Router,
    private storageService: StorageService,
    private toastController: ToastController,
    private actionSheetController: ActionSheetController,
    private alertController: AlertController
  ) {}

  ngOnInit() {
    this.carregarPerfil();
  }

  ionViewWillEnter() {
    this.carregarPerfil();
  }

  carregarPerfil() {
    this.usuario = this.storageService.getUsuarioLogado();
    if (this.usuario) {
      this.nome = this.usuario.nome || '';
      this.fotoPerfil = this.usuario.fotoPerfil || '';
    }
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

  async removerFoto() {
    const alert = await this.alertController.create({
      header: 'Remover Foto',
      message: 'Tem a certeza que deseja remover a foto de perfil?',
      cssClass: 'custom-alert',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'alert-button-cancel'
        },
        {
          text: 'Remover',
          role: 'destructive',
          cssClass: 'alert-button-destructive',
          handler: () => {
            this.fotoPerfil = '';
            this.salvarPerfil();
          }
        }
      ]
    });
    await alert.present();
  }

  async salvarPerfil() {
    if (!this.usuario) return;

    if (!this.nome || this.nome.trim() === '') {
      await this.mostrarErro('O nome é obrigatório');
      return;
    }

    this.usuario.nome = this.nome.trim();
    this.usuario.fotoPerfil = this.fotoPerfil || undefined;

    const usuarios = this.storageService.getUsuarios();
    const index = usuarios.findIndex(u => u.id === this.usuario!.id);
    if (index !== -1) {
      usuarios[index] = this.usuario;
      this.storageService.saveUsuarios(usuarios);
      this.storageService.setUsuarioLogado(this.usuario);
      await this.mostrarSucesso('Perfil atualizado com sucesso');
    }
  }

  async alterarSenha() {
    if (!this.senhaAtual || !this.novaSenha || !this.confirmarSenha) {
      await this.mostrarErro('Por favor, preencha todos os campos');
      return;
    }

    if (!this.usuario || this.usuario.senha !== this.senhaAtual) {
      await this.mostrarErro('Palavra-passe atual incorreta');
      return;
    }

    if (this.novaSenha !== this.confirmarSenha) {
      await this.mostrarErro('As palavras-passe não coincidem');
      return;
    }

    this.usuario.senha = this.novaSenha;
    const usuarios = this.storageService.getUsuarios();
    const index = usuarios.findIndex(u => u.id === this.usuario!.id);
    if (index !== -1) {
      usuarios[index] = this.usuario;
      this.storageService.saveUsuarios(usuarios);
      this.storageService.setUsuarioLogado(this.usuario);
      this.senhaAtual = '';
      this.novaSenha = '';
      this.confirmarSenha = '';
      await this.mostrarSucesso('Palavra-passe alterada com sucesso');
    }
  }

  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        this.fotoPerfil = reader.result as string;
      };
      reader.onerror = (error) => {
        console.error('Erro ao ler o ficheiro:', error);
        this.mostrarErro('Erro ao carregar a imagem.');
      };
    }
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