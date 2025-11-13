import api from "./api";

/**
 * Servicio para gestión de productos (GERENTE / CAJERO / COCINA)
 * Usa axios instance `api` con header Authorization y baseURL desde VITE_API_URL.
 */
export const productoService = {
  /**
   * Obtener lista de productos con filtros opcionales
   * @param {Object} filters { search, tipo, activo }
   */
  async getAll(filters = {}) {
    const params = new URLSearchParams();
    
    if (filters.search) params.append("search", filters.search);
    if (filters.tipo) params.append("tipo", filters.tipo);
    if (filters.activo !== "" && filters.activo !== undefined){
      params.append("activo", Number(filters.activo));

    } 
    const { data } = await api.get(`/productos?${params.toString()}`);
    return  data ;
  },

  /**
   * Obtener un producto por ID
   * @param {number} id
   */
  async getById(id) {
    const { data } = await api.get(`/productos/${id}`);
    return data;
  },

  /**
   * Crear un nuevo producto con imagen
   * Usa multipart/form-data
   * @param {Object} formData
   * @param {File} file
   */
  async create(formData, file) {
    const form = new FormData();
    form.append("nombre", formData.nombre);
    form.append("tipo", formData.tipo);
    form.append("precio", formData.precio);
    form.append("file", file); // archivo que se sube a cloudinary

    form.append("activo", String(Number(formData.activo)));

    const { data } = await api.post("/productos", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
    
  },

  /**
   * Actualizar un producto existente 
   * @param {number} id
   * @param {Object} formData
   */
  async update(id, formData, file) {
  const form = new FormData();
  form.append("nombre", formData.nombre);
  form.append("tipo", formData.tipo);
  form.append("precio", formData.precio);
  form.append("activo", String(Number(formData.activo)));

  if (file) form.append("file", file); // imagen opcional

  const { data } = await api.patch(`/productos/${id}`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
},

  /**
   * Desactivar (eliminar lógicamente) un producto
   * @param {number} id
   */
  async delete(id) {
    const { data } = await api.delete(`/productos/${id}`);
    return data;
  },

  /**
   * Activar nuevamente un producto
   * @param {number} id
   */
  async activar(id) {
    const { data } = await api.patch(`/productos/${id}/activar`);
    return data;
  },
  async listarPorTipo(tipo) {
        // Llama al nuevo endpoint /productos/tipo/:tipo
        const { data } = await api.get(`/productos/tipo/${tipo}`);
        return data;
    },
};
