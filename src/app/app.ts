import { Component, OnDestroy, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Autor, Categoria, Libro } from './interfaces/modelos';
import { AlimentosService } from './services/alimentos';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App implements OnInit, OnDestroy {
  pestanaActual: 'autores' | 'categorias' | 'libros' = 'autores';
  idEditando: string | null = null;

  autores: Autor[] = [];
  categorias: Categoria[] = [];
  libros: Libro[] = [];

  formAutor: Autor = {
    nombre: '',
    nacionalidad: ''
  };

  formCategoria: Categoria = {
    nombre: '',
    descripcion: ''
  };

  formLibro: Libro = {
    titulo: '',
    autorId: '',
    categoriaId: ''
  };

  private subscriptions: Subscription[] = [];

  constructor(
    private alimentosService: AlimentosService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.cargarDatos();
  }

  ngOnDestroy() {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  private cargarDatos() {
    const subAutores = this.alimentosService.getCollection('autores').subscribe({
      next: (datos) => {
        this.autores = datos as Autor[];
        this.cdr.detectChanges();
      },
      error: (error: unknown) => {
        console.error('Error cargando autores:', error);
      }
    });

    const subCategorias = this.alimentosService.getCollection('categorias').subscribe({
      next: (datos) => {
        this.categorias = datos as Categoria[];
        this.cdr.detectChanges();
      },
      error: (error: unknown) => {
        console.error('Error cargando categorías:', error);
      }
    });

    const subLibros = this.alimentosService.getCollection('libros').subscribe({
      next: (datos) => {
        this.libros = datos as Libro[];
        this.cdr.detectChanges();
      },
      error: (error: unknown) => {
        console.error('Error cargando libros:', error);
      }
    });

    this.subscriptions.push(subAutores, subCategorias, subLibros);
  }

  async guardar(
    coleccion: 'autores' | 'categorias' | 'libros',
    item: Autor | Categoria | Libro,
    formulario?: NgForm
  ) {
    if (!this.validarFormulario(coleccion, item)) {
      alert('Todos los campos son obligatorios.');
      return;
    }

    try {
      const datosLimpios = this.quitarId(item);

      if (this.idEditando) {
        await this.alimentosService.updateDoc(coleccion, this.idEditando, datosLimpios);
      } else {
        await this.alimentosService.createDoc(coleccion, datosLimpios);
      }

      this.limpiar(formulario);
      this.cdr.detectChanges();
    } catch (error: unknown) {
      console.error('Error al guardar:', error);
      alert('No se pudo guardar el registro.');
    }
  }

  editar(item: Autor | Categoria | Libro) {
    if (!item.id) return;

    this.idEditando = item.id;

    if (this.pestanaActual === 'autores') {
      const autor = item as Autor;
      this.formAutor = {
        nombre: autor.nombre,
        nacionalidad: autor.nacionalidad
      };
    }

    if (this.pestanaActual === 'categorias') {
      const categoria = item as Categoria;
      this.formCategoria = {
        nombre: categoria.nombre,
        descripcion: categoria.descripcion
      };
    }

    if (this.pestanaActual === 'libros') {
      const libro = item as Libro;
      this.formLibro = {
        titulo: libro.titulo,
        autorId: libro.autorId,
        categoriaId: libro.categoriaId
      };
    }

    this.cdr.detectChanges();
  }

  async eliminar(coleccion: 'autores' | 'categorias' | 'libros', id: string | undefined) {
    if (!id) return;

    const confirmar = confirm('¿Seguro que quieres eliminar este registro?');
    if (!confirmar) return;

    try {
      await this.alimentosService.deleteDoc(coleccion, id);

      if (this.idEditando === id) {
        this.limpiar();
      }

      this.cdr.detectChanges();
    } catch (error: unknown) {
      console.error('Error al eliminar:', error);
      alert('No se pudo eliminar el registro.');
    }
  }

  limpiar(formulario?: NgForm) {
    this.idEditando = null;

    this.formAutor = {
      nombre: '',
      nacionalidad: ''
    };

    this.formCategoria = {
      nombre: '',
      descripcion: ''
    };

    this.formLibro = {
      titulo: '',
      autorId: '',
      categoriaId: ''
    };

    if (formulario) {
      formulario.resetForm();
    }

    this.cdr.detectChanges();
  }

  cambiarPestana(pestana: 'autores' | 'categorias' | 'libros') {
    this.pestanaActual = pestana;
    this.limpiar();
  }

  getNombre(lista: Array<{ id?: string; nombre: string }>, id: string): string {
    const encontrado = lista.find((item) => item.id === id);
    return encontrado ? encontrado.nombre : 'No encontrado';
  }

  private validarFormulario(
    coleccion: 'autores' | 'categorias' | 'libros',
    item: Autor | Categoria | Libro
  ): boolean {
    if (coleccion === 'autores') {
      const autor = item as Autor;
      return !!autor.nombre?.trim() && !!autor.nacionalidad?.trim();
    }

    if (coleccion === 'categorias') {
      const categoria = item as Categoria;
      return !!categoria.nombre?.trim() && !!categoria.descripcion?.trim();
    }

    if (coleccion === 'libros') {
      const libro = item as Libro;
      return !!libro.titulo?.trim() && !!libro.autorId && !!libro.categoriaId;
    }

    return false;
  }

  private quitarId(item: Autor | Categoria | Libro): object {
    const copia = { ...item };
    delete copia.id;
    return copia;
  }
}
