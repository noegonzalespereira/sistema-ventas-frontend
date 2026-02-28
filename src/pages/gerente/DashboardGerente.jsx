import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Table, Card, Spinner, Button, Badge } from 'react-bootstrap';
import Swal from 'sweetalert2';

import { pedidoService } from '../../services/pedidosService';
import { cajaService } from '../../services/cajaService';
import { stockService } from '../../services/stockService';
import { gastoService } from '../../services/gastosService';

import '../../styles/DashboardPage.css';

import {
  BsBoxSeam,
  BsCashStack,
  BsWallet2,
  BsCashCoin,
  BsLockFill,
  BsUnlockFill,
  BsCalendar
} from 'react-icons/bs';

// --- Funciones de utilidad para fechas en Bolivia ---
function ymdLaPaz(d) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/La_Paz',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return fmt.format(d).replace(/\//g, '-');
}

function hoyBolivia() {
  return ymdLaPaz(new Date());
}

function formatFechaVisual(ymd) {
  if (!ymd) return 'N/A';
  const [Y, M, D] = ymd.split('-');
  return `${D}/${M}/${Y}`;
}

const DashboardGerente = () => {
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    fechaRef: hoyBolivia(),
    cajaAbierta: null,
    cajeroActual: 'N/A',
    montoApertura: '0.00',
    montoCierre: 'N/A',
    totalVendido: '0.00',
    totalGastos: '0.00',
    stockDetalle: { platos: [], bebidas: [] },
    platosVendidos: 0,
  });

  // 1. ESTABILIZAR FUNCIÓN DE REFERENCIA (Evita el parpadeo/bugs)
  const obtenerFechaReferencia = useCallback(async () => {
    try {
      const caja = await cajaService.getCajaAbierta().catch(() => null);
      
      if (caja && caja.id_caja) {
        return {
          fechaRef: hoyBolivia(),
          cajaAbierta: caja,
          cajero: caja.usuario_nombre || 'N/A',
          montoApertura: Number(caja.monto_apertura || 0).toFixed(2),
          montoCierre: 'Operando...',
        };
      }

      const historial = await cajaService.getHistorial({ cajeroId: '', desde: '', hasta: '' }).catch(() => []);
      const cerradas = (historial || []).filter((h) => h.estado === 'CERRADA');
      
      if (cerradas.length === 0) {
        return { fechaRef: hoyBolivia(), cajaAbierta: null, cajero: 'N/A', montoApertura: '0.00', montoCierre: '0.00' };
      }

      cerradas.sort((a, b) => new Date(b.fecha_cierre) - new Date(a.fecha_cierre));
      const ultima = cerradas[0];
      const fechaRef = ymdLaPaz(new Date(ultima.fecha_apertura));

      return {
        fechaRef,
        cajaAbierta: null,
        cajero: ultima.cajero || 'N/A',
        montoApertura: Number(ultima.monto_apertura || 0).toFixed(2),
        montoCierre: Number(ultima.monto_cierre || 0).toFixed(2),
      };
    } catch (e) {
      console.error('Error en fecha referencia:', e);
      return { fechaRef: hoyBolivia(), cajaAbierta: null, cajero: 'N/A', montoApertura: '0.00', montoCierre: '0.00' };
    }
  }, []);

  const buscarUltimoIdCajaCerrada = async () => {
    const historial = await cajaService.getHistorial({ cajeroId: '', desde: '', hasta: '' }).catch(() => []);
    const cerradas = historial.filter(h => h.estado === 'CERRADA');
    if (cerradas.length > 0) {
      cerradas.sort((a, b) => new Date(b.fecha_cierre) - new Date(a.fecha_cierre));
      return cerradas[0].id_caja;
    }
    return null;
  };

  // 2. CARGA DE DATOS SINCRONIZADA
  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const cajaInfo = await obtenerFechaReferencia();
      const fechaRef = cajaInfo.fechaRef;
      
      let totalVendido = 0;
      let totalGastos = 0;

      // Determinamos qué caja consultar para las métricas financieras
      const idCajaParaMetricas = cajaInfo.cajaAbierta?.id_caja || (await buscarUltimoIdCajaCerrada());

      if (idCajaParaMetricas) {
        try {
          // LLAMADA AL RESUMEN UNIFICADO (Ventas y Gastos en un solo viaje)
          const resumenCaja = await cajaService.getResumen(idCajaParaMetricas);
          
          totalVendido = Number(resumenCaja?.ventas?.total_vendido || 0);
          totalGastos = Number(resumenCaja?.gastos?.total_gastos || 0);
        } catch (err) {
          console.error("Error al obtener resumen oficial:", err);
        }
      } else {
        // Fallback por fecha si no hay cajas registradas
        const gastosDia = await gastoService.getResumen({ desde: fechaRef, hasta: fechaRef });
        totalGastos = Number(gastosDia?.total_gastos || 0);
      }

      // Carga de Stock
      const stockResp = await stockService.getDisponible(fechaRef).catch(() => ({ platos: [], bebidas: [] }));
      const platos = stockResp?.platos || [];
      const platosVendidos = platos.reduce((acc, p) => acc + Number(p.vendido || 0), 0);

      setStats({
        fechaRef,
        cajaAbierta: cajaInfo.cajaAbierta,
        cajeroActual: cajaInfo.cajero,
        montoApertura: cajaInfo.montoApertura,
        montoCierre: cajaInfo.montoCierre,
        totalVendido: totalVendido.toFixed(2),
        totalGastos: totalGastos.toFixed(2),
        stockDetalle: stockResp,
        platosVendidos,
      });
    } catch (error) {
      console.error('Error general Dashboard:', error);
      Swal.fire('Error', 'No se pudieron cargar las métricas principales.', 'error');
    } finally {
      setLoading(false);
    }
  }, [obtenerFechaReferencia]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // 3. RENDERIZADO DE TABLA DE STOCK
  const renderStockTable = () => {
    const platos = stats.stockDetalle?.platos || [];
    return (
      <Table responsive hover size="sm" className="tabla-stock-dashboard">
        <thead>
          <tr>
            <th>Plato</th>
            <th className="text-center">Stock Inicial</th>
            <th className="text-center">Vendidos</th>
            <th className="text-center">Disponible</th>
          </tr>
        </thead>
        <tbody>
          {platos.length > 0 ? (
            platos.map((p) => {
              const stockDia = (p.stock ?? 0) + (p.vendido ?? 0) + (p.merma ?? 0);
              return (
                <tr key={p.id_producto}>
                  <td className="fw-bold">{p.nombre}</td>
                  <td className="text-center text-marron">{stockDia}</td>
                  <td className="text-center text-primary">{p.vendido ?? 0}</td>
                  <td className="text-center fw-bold">{p.stock ?? 0}</td>
                </tr>
              );
            })
          ) : (
            <tr><td colSpan="4" className="text-center text-muted">Sin datos de inventario para hoy.</td></tr>
          )}
        </tbody>
      </Table>
    );
  };

  if (loading) {
    return (
      <Container fluid className="text-center p-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Sincronizando con "El Punto Picante"...</p>
      </Container>
    );
  }

  return (
    <div className="dashboard-page">
      {/* HEADER DINÁMICO CON ESTADO DE CAJA */}
      <div className="modulo-header-dashboard mb-4">
        <div className="header-content container-fluid px-3">
          <div className="d-flex justify-content-between align-items-center flex-wrap">
            <div>
              <h1 className="page-title-dashboard">Dashboard Gerencial</h1>
              <p className="page-subtitle-dashboard text-white-50">
                Métricas de Operación: {formatFechaVisual(stats.fechaRef)}
              </p>
            </div>
            <div className="text-end">
              <Badge bg={stats.cajaAbierta ? "success" : "danger"} className="fs-6 p-2 mb-1 shadow-sm">
                {stats.cajaAbierta ? <><BsUnlockFill className="me-1"/> ABIERTA</> : <><BsLockFill className="me-1"/> CERRADA</>}
              </Badge>
              <div className="text-white small">Cajero: <strong>{stats.cajeroActual}</strong></div>
            </div>
          </div>
        </div>
      </div>

      <Container fluid className="px-3">
        <Row className="g-4 mb-5">
          {/* TARJETA 1: VENTAS */}
          <Col lg={3} md={6}>
            <Card className="kpi-card kpi-amarillo h-100 border-0 shadow-sm">
              <Card.Body>
                <BsWallet2 size={35} className="text-warning mb-2" />
                <span className="kpi-label d-block text-muted small fw-bold">TOTAL VENTAS (PAGADOS)</span>
                <div className="kpi-value text-dark fw-bold h3">Bs {stats.totalVendido}</div>
              </Card.Body>
            </Card>
          </Col>

          {/* TARJETA 2: MONTO APERTURA */}
          <Col lg={3} md={6}>
            <Card className="kpi-card kpi-verde-claro h-100 border-0 shadow-sm">
              <Card.Body>
                <BsCashStack size={35} className="text-success mb-2" />
                <span className="kpi-label d-block text-muted small fw-bold">EFECTIVO APERTURA</span>
                <div className="kpi-value text-success fw-bold h3">Bs {stats.montoApertura}</div>
              </Card.Body>
            </Card>
          </Col>

          {/* TARJETA 3: MONTO CIERRE */}
          <Col lg={3} md={6}>
            <Card className="kpi-card kpi-marron h-100 border-0 shadow-sm">
              <Card.Body>
                <BsLockFill size={35} className="text-secondary mb-2" />
                <span className="kpi-label d-block text-muted small fw-bold">CONTEO CIERRE (FÍSICO)</span>
                <div className="kpi-value text-secondary fw-bold h3">
                    {stats.montoCierre === 'Operando...' ? 
                        <span className="fs-6 italic text-muted">En proceso...</span> : 
                        `Bs ${stats.montoCierre}`
                    }
                </div>
              </Card.Body>
            </Card>
          </Col>

          {/* TARJETA 4: GASTOS */}
          <Col lg={3} md={6}>
            <Card className="kpi-card kpi-rojo-claro h-100 border-0 shadow-sm">
              <Card.Body>
                <BsCashCoin size={35} className="text-danger mb-2" />
                <span className="kpi-label d-block text-muted small fw-bold">GASTOS DEL TURNO</span>
                <div className="kpi-value text-danger fw-bold h3">Bs {stats.totalGastos}</div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* SECCIÓN DE INVENTARIO */}
        <Row className="g-4">
          <Col lg={12}>
            <Card className="card-informe-resumen p-4 h-100 border-0 shadow-sm">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="text-marron fw-bold mb-0">
                  <BsBoxSeam className="me-2" /> 
                  Rendimiento de Inventario — {formatFechaVisual(stats.fechaRef)}
                </h5>
                <Badge bg="info" className="p-2">
                  Total Platos: {stats.platosVendidos} uds.
                </Badge>
              </div>
              {renderStockTable()}
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default DashboardGerente;