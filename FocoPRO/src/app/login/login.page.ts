import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController, AlertController } from '@ionic/angular';
import { StorageService } from '../services/storage.service';
import { Usuario } from '../models/atividade.model';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage implements OnInit {
  segment: 'login' | 'signup' = 'login';
  nome: string = '';
  senha: string = '';
  confirmarSenha: string = '';
  mostrarSenha: boolean = false;
  mostrarConfirmarSenha: boolean = false;

  constructor(
    private router: Router,
    private storageService: StorageService,
    private toastController: ToastController,
    private alertController: AlertController
  ) {}

  ngOnInit() {}

  toggleMostrarSenha() {
    this.mostrarSenha = !this.mostrarSenha;
  }

  toggleMostrarConfirmarSenha() {
    this.mostrarConfirmarSenha = !this.mostrarConfirmarSenha;
  }

  async fazerLogin() {
    if (!this.nome || !this.senha) {
      await this.mostrarErro('Por favor, preencha todos os campos');
      return;
    }

    const usuario = this.storageService.getUsuarioByNome(this.nome);
    if (!usuario || usuario.senha !== this.senha) {
      await this.mostrarErro('Nome de utilizador ou senha incorretos');
      return;
    }

    this.storageService.setUsuarioLogado(usuario);
    await this.mostrarSucesso('Login realizado com sucesso');
    this.router.navigate(['/home']);
  }

  async fazerSignUp() {
    if (!this.nome || !this.senha || !this.confirmarSenha) {
      await this.mostrarErro('Por favor, preencha todos os campos');
      return;
    }

    if (this.senha !== this.confirmarSenha) {
      await this.mostrarErro('As senhas não coincidem');
      return;
    }

    if (this.storageService.getUsuarioByNome(this.nome)) {
      await this.mostrarErro('Este nome de utilizador já está registado');
      return;
    }

    const novoUsuario: Usuario = {
      id: Date.now().toString(),
      nome: this.nome,
      senha: this.senha
    };

    this.storageService.addUsuario(novoUsuario);
    this.storageService.setUsuarioLogado(novoUsuario);
    await this.mostrarSucesso('Registo realizado com sucesso');
    this.router.navigate(['/home']);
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

  segmentChanged(event: any) {
    this.segment = event.detail.value;
  }
}