/* Archivo de configuración de rutas: no necesita recarga en caliente (fast refresh),
   así que se permite declarar aquí las páginas cargadas con lazy(). */
/* eslint-disable react-refresh/only-export-components */
import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout/DashboardLayout';
import PlataformaLayout from '../layouts/PlataformaLayout/PlataformaLayout';
import ProtectedRoute from '../routes/ProtectedRoute';
import PermissionRoute from '../routes/PermissionRoute';
import GuestRoute from '../routes/GuestRoute';
import LoginPage from '../modules/auth/pages/LoginPage';
import InicioPage from '../modules/dashboard/pages/InicioPage';
import NoEncontradoPage from '../modules/sistema/pages/NoEncontradoPage';
import { PERMISOS, PERMISOS_INFORMES } from '../utils/permisos';

/**
 * Todas las rutas de la app.
 * - GuestRoute: solo sin sesión (login).
 * - ProtectedRoute: exige sesión; envuelve todo el panel.
 * - PermissionRoute: exige un permiso; sin él muestra "Sin permiso".
 * Los módulos se cargan con lazy() para que la primera carga sea liviana.
 */

const PerfilPage = lazy(() => import('../modules/auth/pages/PerfilPage'));
const UsuariosPage = lazy(() => import('../modules/administracion/pages/UsuariosPage'));
const RolesPage = lazy(() => import('../modules/administracion/pages/RolesPage'));
const RolFormPage = lazy(() => import('../modules/administracion/pages/RolFormPage'));
const AuditoriaPage = lazy(() => import('../modules/administracion/pages/AuditoriaPage'));
const ConfiguracionPage = lazy(() => import('../modules/configuracion/pages/ConfiguracionPage'));
const ProductosPage = lazy(() => import('../modules/inventario/pages/ProductosPage'));
const ProductoFormPage = lazy(() => import('../modules/inventario/pages/ProductoFormPage'));
const ProductoDetallePage = lazy(() => import('../modules/inventario/pages/ProductoDetallePage'));
const MovimientosPage = lazy(() => import('../modules/inventario/pages/MovimientosPage'));
const EtiquetasPage = lazy(() => import('../modules/inventario/pages/EtiquetasPage'));
const ImportarPage = lazy(() => import('../modules/inventario/pages/ImportarPage'));
const CategoriasPage = lazy(() => import('../modules/inventario/pages/CategoriasPage'));
const MarcasPage = lazy(() => import('../modules/inventario/pages/MarcasPage'));
const ConteosPage = lazy(() => import('../modules/inventario/pages/ConteosPage'));
const ConteoPage = lazy(() => import('../modules/inventario/pages/ConteoPage'));
const ComprasPage = lazy(() => import('../modules/compras/pages/ComprasPage'));
const NuevaCompraPage = lazy(() => import('../modules/compras/pages/NuevaCompraPage'));
const CompraDetallePage = lazy(() => import('../modules/compras/pages/CompraDetallePage'));
const ProveedoresPage = lazy(() => import('../modules/compras/pages/ProveedoresPage'));
const ProveedorDetallePage = lazy(() => import('../modules/compras/pages/ProveedorDetallePage'));
const CuentasPagarPage = lazy(() => import('../modules/compras/pages/CuentasPagarPage'));
const CuentaPagarDetallePage = lazy(() => import('../modules/compras/pages/CuentaPagarDetallePage'));
const CajaPage = lazy(() => import('../modules/caja/pages/CajaPage'));
const HistorialCajaPage = lazy(() => import('../modules/caja/pages/HistorialCajaPage'));
const TurnoDetallePage = lazy(() => import('../modules/caja/pages/TurnoDetallePage'));
const ClientesPage = lazy(() => import('../modules/ventas/pages/ClientesPage'));
const ClienteDetallePage = lazy(() => import('../modules/ventas/pages/ClienteDetallePage'));
const PosPage = lazy(() => import('../modules/ventas/pages/PosPage'));
const VentasPage = lazy(() => import('../modules/ventas/pages/VentasPage'));
const VentaDetallePage = lazy(() => import('../modules/ventas/pages/VentaDetallePage'));
const CarteraPage = lazy(() => import('../modules/cartera/pages/CarteraPage'));
const EstadoCuentaPage = lazy(() => import('../modules/cartera/pages/EstadoCuentaPage'));
const CuentaCobrarPage = lazy(() => import('../modules/cartera/pages/CuentaCobrarPage'));
const RecibosPage = lazy(() => import('../modules/cartera/pages/RecibosPage'));
const FinancierasPage = lazy(() => import('../modules/financieras/pages/FinancierasPage'));
const CobrosFinancierasPage = lazy(() => import('../modules/financieras/pages/CobrosFinancierasPage'));
const PedidosPage = lazy(() => import('../modules/pedidos/pages/PedidosPage'));
const NuevoPedidoPage = lazy(() => import('../modules/pedidos/pages/NuevoPedidoPage'));
const CobrarPedidosPage = lazy(() => import('../modules/pedidos/pages/CobrarPedidosPage'));
const GastosPage = lazy(() => import('../modules/gastos/pages/GastosPage'));
const GastoDetallePage = lazy(() => import('../modules/gastos/pages/GastoDetallePage'));
const CategoriasGastoPage = lazy(() => import('../modules/gastos/pages/CategoriasGastoPage'));
const InformesPage = lazy(() => import('../modules/informes/pages/InformesPage'));
const InformePage = lazy(() => import('../modules/informes/pages/InformePage'));
const TableroPage = lazy(() => import('../modules/plataforma/pages/TableroPage'));
const EmpresasPage = lazy(() => import('../modules/plataforma/pages/EmpresasPage'));
const EmpresaDetallePage = lazy(() => import('../modules/plataforma/pages/EmpresaDetallePage'));
const SoportePage = lazy(() => import('../modules/plataforma/pages/SoportePage'));
const ServidorPage = lazy(() => import('../modules/plataforma/pages/ServidorPage'));
const PlanesPage = lazy(() => import('../modules/plataforma/pages/PlanesPage'));

// El catálogo de componentes no existe en producción: Vite elimina este import al compilar
const ComponentesPage = import.meta.env.DEV
  ? lazy(() => import('../modules/dev/pages/ComponentesPage'))
  : null;

const rutasPanel = [
  { index: true, element: <InicioPage /> },
  { path: 'perfil', element: <PerfilPage /> },
  {
    path: 'administracion',
    children: [
      {
        path: 'usuarios',
        element: <PermissionRoute permiso={PERMISOS.USUARIOS_VER}><UsuariosPage /></PermissionRoute>
      },
      {
        path: 'roles',
        element: <PermissionRoute permiso={PERMISOS.ROLES_VER} />,
        children: [
          { index: true, element: <RolesPage /> },
          { path: 'nuevo', element: <PermissionRoute permiso={PERMISOS.ROLES_CREAR}><RolFormPage /></PermissionRoute> },
          { path: ':id', element: <RolFormPage /> }
        ]
      },
      {
        path: 'auditoria',
        element: <PermissionRoute permiso={PERMISOS.AUDITORIA_VER}><AuditoriaPage /></PermissionRoute>
      }
    ]
  },
  {
    path: 'inventario',
    children: [
      {
        path: 'productos',
        element: <PermissionRoute permiso={PERMISOS.PRODUCTOS_VER} />,
        children: [
          { index: true, element: <ProductosPage /> },
          { path: 'nuevo', element: <PermissionRoute permiso={PERMISOS.PRODUCTOS_CREAR}><ProductoFormPage /></PermissionRoute> },
          { path: ':id', element: <ProductoDetallePage /> },
          { path: ':id/editar', element: <PermissionRoute permiso={PERMISOS.PRODUCTOS_EDITAR}><ProductoFormPage /></PermissionRoute> }
        ]
      },
      { path: 'movimientos', element: <PermissionRoute permiso={PERMISOS.MOVIMIENTOS_VER}><MovimientosPage /></PermissionRoute> },
      { path: 'etiquetas', element: <PermissionRoute permiso={PERMISOS.ETIQUETAS_IMPRIMIR}><EtiquetasPage /></PermissionRoute> },
      { path: 'importar', element: <PermissionRoute permiso={PERMISOS.PRODUCTOS_IMPORTAR}><ImportarPage /></PermissionRoute> },
      {
        path: 'conteos',
        element: <PermissionRoute permiso={[PERMISOS.CONTEOS_CONTAR, PERMISOS.CONTEOS_APLICAR]} />,
        children: [
          { index: true, element: <ConteosPage /> },
          { path: ':id', element: <ConteoPage /> }
        ]
      },
      { path: 'categorias', element: <PermissionRoute permiso={[PERMISOS.PRODUCTOS_VER, PERMISOS.CATEGORIAS_GESTIONAR]}><CategoriasPage /></PermissionRoute> },
      { path: 'marcas', element: <PermissionRoute permiso={[PERMISOS.PRODUCTOS_VER, PERMISOS.MARCAS_GESTIONAR]}><MarcasPage /></PermissionRoute> }
    ]
  },
  {
    path: 'compras',
    children: [
      { index: true, element: <PermissionRoute permiso={PERMISOS.COMPRAS_VER}><ComprasPage /></PermissionRoute> },
      { path: 'nueva', element: <PermissionRoute permiso={PERMISOS.COMPRAS_CREAR}><NuevaCompraPage /></PermissionRoute> },
      {
        path: 'proveedores',
        element: <PermissionRoute permiso={PERMISOS.PROVEEDORES_VER} />,
        children: [
          { index: true, element: <ProveedoresPage /> },
          { path: ':id', element: <ProveedorDetallePage /> }
        ]
      },
      {
        path: 'cuentas-por-pagar',
        element: <PermissionRoute permiso={PERMISOS.CUENTAS_PAGAR_VER} />,
        children: [
          { index: true, element: <CuentasPagarPage /> },
          { path: ':id', element: <CuentaPagarDetallePage /> }
        ]
      },
      { path: ':id', element: <PermissionRoute permiso={PERMISOS.COMPRAS_VER}><CompraDetallePage /></PermissionRoute> }
    ]
  },
  {
    path: 'caja',
    children: [
      { index: true, element: <PermissionRoute permiso={PERMISOS.CAJA_VER}><CajaPage /></PermissionRoute> },
      { path: 'historial', element: <PermissionRoute permiso={PERMISOS.CAJA_HISTORIAL}><HistorialCajaPage /></PermissionRoute> },
      { path: 'turnos/:id', element: <PermissionRoute permiso={[PERMISOS.CAJA_VER, PERMISOS.CAJA_HISTORIAL]}><TurnoDetallePage /></PermissionRoute> }
    ]
  },
  { path: 'pos', element: <PermissionRoute permiso={PERMISOS.VENTAS_CREAR}><PosPage /></PermissionRoute> },
  {
    path: 'ventas',
    element: <PermissionRoute permiso={[PERMISOS.VENTAS_VER, PERMISOS.VENTAS_VER_TODAS]} />,
    children: [
      { index: true, element: <VentasPage /> },
      { path: ':id', element: <VentaDetallePage /> }
    ]
  },
  {
    path: 'clientes',
    element: <PermissionRoute permiso={PERMISOS.CLIENTES_VER} />,
    children: [
      { index: true, element: <ClientesPage /> },
      { path: ':id', element: <ClienteDetallePage /> }
    ]
  },
  {
    path: 'cartera',
    element: <PermissionRoute permiso={PERMISOS.CARTERA_VER} />,
    children: [
      { index: true, element: <CarteraPage /> },
      { path: 'recibos', element: <RecibosPage /> },
      { path: 'clientes/:id', element: <EstadoCuentaPage /> },
      { path: 'cuentas/:id', element: <CuentaCobrarPage /> }
    ]
  },
  {
    path: 'pedidos',
    children: [
      { index: true, element: <PermissionRoute permiso={[PERMISOS.PEDIDOS_CREAR, PERMISOS.PEDIDOS_COBRAR, PERMISOS.PEDIDOS_VER_TODOS]}><PedidosPage /></PermissionRoute> },
      { path: 'nuevo', element: <PermissionRoute permiso={PERMISOS.PEDIDOS_CREAR}><NuevoPedidoPage /></PermissionRoute> },
      { path: 'cobrar', element: <PermissionRoute permiso={PERMISOS.PEDIDOS_COBRAR}><CobrarPedidosPage /></PermissionRoute> }
    ]
  },
  {
    path: 'financieras',
    children: [
      { index: true, element: <PermissionRoute permiso={[PERMISOS.FINANCIERAS_VER, PERMISOS.FINANCIERAS_GESTIONAR]}><FinancierasPage /></PermissionRoute> },
      { path: 'cobros', element: <PermissionRoute permiso={[PERMISOS.FINANCIERAS_VER, PERMISOS.FINANCIERAS_COBROS]}><CobrosFinancierasPage /></PermissionRoute> }
    ]
  },
  {
    path: 'gastos',
    element: <PermissionRoute permiso={PERMISOS.GASTOS_VER} />,
    children: [
      { index: true, element: <GastosPage /> },
      { path: 'categorias', element: <CategoriasGastoPage /> },
      { path: ':id', element: <GastoDetallePage /> }
    ]
  },
  {
    path: 'informes',
    element: <PermissionRoute permiso={PERMISOS_INFORMES} />,
    children: [
      { index: true, element: <InformesPage /> },
      { path: ':tipo', element: <InformePage /> }
    ]
  },
  {
    path: 'configuracion',
    element: <PermissionRoute permiso={PERMISOS.CONFIGURACION_VER}><ConfiguracionPage /></PermissionRoute>
  },
  ...(ComponentesPage ? [{ path: 'dev/componentes', element: <ComponentesPage /> }] : []),
  { path: '*', element: <NoEncontradoPage /> }
];

// Panel de Nexoon: solo el superadmin (ProtectedRoute lo manda aquí y saca a los demás)
const rutasPlataforma = [
  { index: true, element: <TableroPage /> },
  { path: 'empresas', element: <EmpresasPage /> },
  { path: 'empresas/:uuid', element: <EmpresaDetallePage /> },
  { path: 'servidor', element: <ServidorPage /> },
  { path: 'planes', element: <PlanesPage /> },
  { path: 'soporte', element: <SoportePage /> },
  { path: '*', element: <NoEncontradoPage /> }
];

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [{
      element: <AuthLayout />,
      children: [{ path: '/login', element: <LoginPage /> }]
    }]
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/plataforma',
        element: <PlataformaLayout />,
        children: rutasPlataforma
      },
      {
        path: '/',
        element: <DashboardLayout />,
        children: rutasPanel
      }
    ]
  }
]);
