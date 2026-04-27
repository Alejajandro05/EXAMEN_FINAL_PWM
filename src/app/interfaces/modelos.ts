export interface Autor {
  id?: string;
  nombre: string;
  nacionalidad: string;
}

export interface Categoria {
  id?: string;
  nombre: string;
  descripcion: string;
}

export interface Libro {
  id?: string;
  titulo: string;
  autorId: string;
  categoriaId: string;
}
