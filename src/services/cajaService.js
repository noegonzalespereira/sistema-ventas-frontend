import api from "./api";

/**
 * Servicio para operaciones de caja (Gerente / Cajero)
 * Usa axios instance `api` con header Authorization y baseURL desde VITE_API_URL.
 */
export const cajaService = {
  /** Abrir caja */
  async abrirCaja(monto_apertura) {
    const { data } = await api.post("/cajas/abrir", { monto_apertura });
    return data;
  },

  /** Obtener caja abierta del usuario autenticado */
  async getCajaAbierta() {
    const { data } = await api.get("/cajas/abierta");
    return data;
  },

  /** Cerrar caja */
  async cerrarCaja(id, monto_cierre) {
    const { data } = await api.patch(`/cajas/${id}/cerrar`, { monto_cierre });
    return data;
  },

  /** Obtener resumen de caja */
  async getResumen(id) {
    const { data } = await api.get(`/cajas/${id}/resumen`);
    return data;
  },
    /** Obtener historial de cajas */
  async getHistorial({ cajeroId, desde, hasta }) {
    const params = new URLSearchParams();
    if (cajeroId) params.append("cajero", cajeroId);
    if (desde) params.append("desde", desde);
    if (hasta) params.append("hasta", hasta);
    const { data } = await api.get(`/cajas/historial?${params.toString()}`);
    return data;
},
};
