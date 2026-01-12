import { Injectable } from '@angular/core';
import { Atividade, Usuario } from '../models/atividade.model';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private readonly ATIVIDADES_KEY = 'focopro_atividades';
  private readonly USUARIOS_KEY = 'focopro_usuarios';
  private readonly USUARIO_LOGADO_KEY = 'focopro_usuario_logado';

  getAtividades(): Atividade[] {
    const atividades = localStorage.getItem(this.ATIVIDADES_KEY);
    return atividades ? JSON.parse(atividades) : [];
  }

  saveAtividades(atividades: Atividade[]): void {
    localStorage.setItem(this.ATIVIDADES_KEY, JSON.stringify(atividades));
  }

  addAtividade(atividade: Atividade): void {
    const atividades = this.getAtividades();
    atividades.push(atividade);
    this.saveAtividades(atividades);
  }

  updateAtividade(id: string, atividade: Atividade): void {
    const atividades = this.getAtividades();
    const index = atividades.findIndex(a => a.id === id);
    if (index !== -1) {
      atividades[index] = atividade;
      this.saveAtividades(atividades);
    }
  }

  deleteAtividade(id: string): void {
    const atividades = this.getAtividades();
    const filtered = atividades.filter(a => a.id !== id);
    this.saveAtividades(filtered);
  }

  getAtividadeById(id: string): Atividade | undefined {
    const atividades = this.getAtividades();
    return atividades.find(a => a.id === id);
  }

  toggleFavorita(id: string): void {
    const atividades = this.getAtividades();
    const atividade = atividades.find(a => a.id === id);
    if (atividade) {
      atividade.favorita = !atividade.favorita;
      this.saveAtividades(atividades);
    }
  }

  getUsuarios(): Usuario[] {
    const usuarios = localStorage.getItem(this.USUARIOS_KEY);
    return usuarios ? JSON.parse(usuarios) : [];
  }

  saveUsuarios(usuarios: Usuario[]): void {
    localStorage.setItem(this.USUARIOS_KEY, JSON.stringify(usuarios));
  }

  addUsuario(usuario: Usuario): void {
    const usuarios = this.getUsuarios();
    usuarios.push(usuario);
    this.saveUsuarios(usuarios);
  }

  getUsuarioByNome(nome: string): Usuario | undefined {
    const usuarios = this.getUsuarios();
    return usuarios.find(u => u.nome === nome);
  }

  setUsuarioLogado(usuario: Usuario | null): void {
    if (usuario) {
      localStorage.setItem(this.USUARIO_LOGADO_KEY, JSON.stringify(usuario));
    } else {
      localStorage.removeItem(this.USUARIO_LOGADO_KEY);
    }
  }

  getUsuarioLogado(): Usuario | null {
    const usuario = localStorage.getItem(this.USUARIO_LOGADO_KEY);
    return usuario ? JSON.parse(usuario) : null;
  }
}