import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Button from '../../../components/Button/Button';
import Input from '../../../components/Input/Input';
import Select from '../../../components/Select/Select';
import Textarea from '../../../components/Textarea/Textarea';
import Checkbox from '../../../components/Checkbox/Checkbox';
import Switch from '../../../components/Switch/Switch';
import Badge from '../../../components/Badge/Badge';
import StatCard from '../../../components/StatCard/StatCard';
import Table from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import SearchBar from '../../../components/SearchBar/SearchBar';
import Modal from '../../../components/Modal/Modal';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import Loader from '../../../components/Loader/Loader';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import ThemeToggle from '../../../components/ThemeToggle/ThemeToggle';
import { useToast } from '../../../hooks/useToast';
import { useTheme } from '../../../hooks/useTheme';
import { TAMANOS_LETRA } from '../../../utils/tema';
import { formatoMoneda } from '../../../utils/formatoMoneda';
import './ComponentesPage.css';

// Datos de ejemplo para la tabla
const PRODUCTOS = [
  { id: 1, nombre: 'Pastillas de freno delanteras', referencia: 'PF-125-AKT', stock: 24, minimo: 5, precio: 38000 },
  { id: 2, nombre: 'Kit de arrastre 428H', referencia: 'KA-428-NKD', stock: 3, minimo: 4, precio: 145000 },
  { id: 3, nombre: 'Llanta trasera 90/90-18', referencia: 'LL-9090-18', stock: 0, minimo: 2, precio: 210000 },
  { id: 4, nombre: 'Bujía NGK CR7HSA', referencia: 'BJ-CR7HSA', stock: 60, minimo: 10, precio: 15000 },
  { id: 5, nombre: 'Aceite 20W-50 semisintético 1L', referencia: 'AC-2050-1L', stock: 18, minimo: 12, precio: 32000 }
];

const estadoStock = (p) => {
  if (p.stock === 0) return <Badge variante="danger">Agotado</Badge>;
  if (p.stock <= p.minimo) return <Badge variante="warning" pulso>Stock bajo</Badge>;
  return <Badge variante="success" punto>Disponible</Badge>;
};

/**
 * Catálogo de componentes (solo en desarrollo, /dev/componentes).
 * Sirve para ver cómo se ve cada componente en ambos temas y en todos los tamaños.
 */
function ComponentesPage() {
  const toast = useToast();
  const { tamanoLetra, setTamanoLetra } = useTheme();
  const [modalAbierto, setModalAbierto] = useState(false);
  const [confirmarAbierto, setConfirmarAbierto] = useState(false);
  const [anulando, setAnulando] = useState(false);
  const [cargandoTabla, setCargandoTabla] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [pagina, setPagina] = useState(1);
  const [activo, setActivo] = useState(true);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { nombre: '', rol: '', notas: '', acepto: false }
  });

  // El modal tiene su propio formulario para no mezclar campos con el de la página
  const formModal = useForm({ defaultValues: { nombre: '', codigo: '' } });

  const guardarModal = async (datos) => {
    await new Promise((r) => setTimeout(r, 800));
    toast.exito(`Producto "${datos.nombre}" guardado`);
    setModalAbierto(false);
    formModal.reset();
  };

  const enviar = async (datos) => {
    await new Promise((r) => setTimeout(r, 800));
    toast.exito(`Formulario válido: ${datos.nombre}`, { titulo: 'Guardado' });
  };

  const anular = async () => {
    setAnulando(true);
    await new Promise((r) => setTimeout(r, 1000));
    setAnulando(false);
    setConfirmarAbierto(false);
    toast.exito('La venta fue anulada');
  };

  const recargarTabla = () => {
    setCargandoTabla(true);
    setTimeout(() => setCargandoTabla(false), 1200);
  };

  const buscar = useCallback((texto) => setBusqueda(texto), []);
  const filtrados = PRODUCTOS.filter((p) => p.nombre.toLowerCase().includes(busqueda.toLowerCase()));

  const columnas = [
    { clave: 'nombre', titulo: 'Producto', principal: true },
    { clave: 'referencia', titulo: 'Referencia', ocultarEnMovil: true },
    { clave: 'stock', titulo: 'Stock', alinear: 'derecha' },
    { clave: 'estado', titulo: 'Estado', render: estadoStock },
    { clave: 'precio', titulo: 'Precio', alinear: 'derecha', render: (p) => <span className="tabular">{formatoMoneda(p.precio)}</span> },
    {
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: () => (
        <Button variante="ghost" tamano="sm" icono="trash" soloIcono aria-label="Anular" onClick={() => setConfirmarAbierto(true)} />
      )
    }
  ];

  return (
    <div className="componentes-page">
      <PageHeader
        titulo="Componentes"
        descripcion="Catálogo del sistema de diseño (solo visible en desarrollo)"
      />

      <Card titulo="Apariencia" descripcion="Tamaño de letra y tema">
        <div className="componentes-page__row">
          <ThemeToggle />
          {Object.entries(TAMANOS_LETRA).map(([clave, { etiqueta }]) => (
            <Button key={clave} variante={tamanoLetra === clave ? 'primary' : 'secondary'} tamano="sm" onClick={() => setTamanoLetra(clave)}>
              {etiqueta}
            </Button>
          ))}
        </div>
      </Card>

      <Card titulo="Botones">
        <div className="componentes-page__row">
          <Button icono="plus">Primario</Button>
          <Button variante="secondary">Secundario</Button>
          <Button variante="ghost">Fantasma</Button>
          <Button variante="danger" icono="trash">Peligro</Button>
          <Button variante="success" icono="check">Éxito</Button>
          <Button cargando>Guardando</Button>
          <Button disabled>Deshabilitado</Button>
        </div>
        <div className="componentes-page__row">
          <Button tamano="sm">Pequeño</Button>
          <Button tamano="md">Mediano</Button>
          <Button tamano="lg" icono="cart">Grande (POS)</Button>
          <Button variante="secondary" icono="edit" soloIcono aria-label="Editar" />
        </div>
      </Card>

      <Card titulo="Indicadores (StatCard)">
        <div className="componentes-page__stats">
          <StatCard titulo="Ventas de hoy" valor={1250000} formato="moneda" icono="cart" tendencia={{ valor: 12.4, texto: 'vs. ayer' }} />
          <StatCard titulo="Productos" valor={1842} icono="box" color="accent" />
          <StatCard titulo="Stock bajo" valor={7} icono="alert-triangle" color="warning" tendencia={{ valor: -3, texto: 'vs. semana pasada' }} />
          <StatCard titulo="Cargando" cargando icono="chart" color="success" />
        </div>
      </Card>

      <Card titulo="Formulario" descripcion="Con react-hook-form y validación en español">
        <form className="componentes-page__form" onSubmit={handleSubmit(enviar)} noValidate>
          <Input
            etiqueta="Nombre del producto"
            placeholder="Ej: Pastillas de freno"
            requerido
            error={errors.nombre?.message}
            {...register('nombre', { required: 'El nombre es obligatorio', minLength: { value: 3, message: 'Mínimo 3 letras' } })}
          />
          <Input etiqueta="Precio de venta" type="number" sufijo="COP" icono="credit-card" ayuda="Sin puntos ni comas" />
          <Select
            etiqueta="Categoría"
            placeholder="Selecciona una categoría"
            requerido
            opciones={[{ valor: 'frenos', etiqueta: 'Frenos' }, { valor: 'motor', etiqueta: 'Motor' }, { valor: 'llantas', etiqueta: 'Llantas' }]}
            error={errors.rol?.message}
            {...register('rol', { required: 'Selecciona una categoría' })}
          />
          <Input etiqueta="Buscar" icono="search" placeholder="Con ícono" />
          <Textarea etiqueta="Observaciones" placeholder="Opcional" {...register('notas')} className="componentes-page__full" />
          <div className="componentes-page__full componentes-page__row">
            <Checkbox etiqueta="Acepto los datos" descripcion="Casilla con descripción" {...register('acepto')} />
            <Checkbox etiqueta="Indeterminado" indeterminado readOnly />
            <Switch etiqueta="Producto activo" checked={activo} onChange={(e) => setActivo(e.target.checked)} />
          </div>
          <div className="componentes-page__full componentes-page__row">
            <Button type="submit" cargando={isSubmitting}>Validar formulario</Button>
          </div>
        </form>
      </Card>

      <Card titulo="Insignias">
        <div className="componentes-page__row">
          <Badge>Neutral</Badge>
          <Badge variante="primary">Primario</Badge>
          <Badge variante="accent">Acento</Badge>
          <Badge variante="success" punto>Pagada</Badge>
          <Badge variante="warning">Por vencer</Badge>
          <Badge variante="danger" pulso>Stock bajo</Badge>
          <Badge variante="info" icono="info">Info</Badge>
        </div>
      </Card>

      <Card
        titulo="Tabla"
        descripcion="En móvil cada fila se ve como tarjeta"
        acciones={<Button variante="secondary" tamano="sm" icono="refresh" onClick={recargarTabla}>Simular carga</Button>}
      >
        <div className="componentes-page__stack">
          <SearchBar placeholder="Buscar repuesto…" onBuscar={buscar} />
          <Table
            columnas={columnas}
            datos={filtrados}
            cargando={cargandoTabla}
            vacio={{ titulo: 'Sin resultados', descripcion: `No hay productos que coincidan con "${busqueda}"` }}
          />
          <Pagination meta={{ page: pagina, limit: 20, total: 245, totalPages: 13 }} onCambiar={setPagina} />
        </div>
      </Card>

      <div className="componentes-page__grid">
        <Card titulo="Modales y notificaciones">
          <div className="componentes-page__row">
            <Button onClick={() => setModalAbierto(true)}>Abrir modal</Button>
            <Button variante="danger" onClick={() => setConfirmarAbierto(true)}>Confirmar peligro</Button>
          </div>
          <div className="componentes-page__row">
            <Button variante="secondary" onClick={() => toast.exito('Venta registrada correctamente')}>Toast éxito</Button>
            <Button variante="secondary" onClick={() => toast.error('No hay stock suficiente', { titulo: 'No se pudo vender' })}>Toast error</Button>
            <Button variante="secondary" onClick={() => toast.aviso('La caja cierra en 10 minutos')}>Toast aviso</Button>
            <Button variante="secondary" onClick={() => toast.info('Hay una nueva versión disponible')}>Toast info</Button>
          </div>
        </Card>

        <Card titulo="Carga">
          <div className="componentes-page__row">
            <Loader tamano="sm" />
            <Loader />
            <Loader tamano="lg" texto="Cargando ventas…" />
          </div>
          <div className="componentes-page__stack">
            <div className="componentes-page__row">
              <Skeleton forma="circulo" />
              <div className="componentes-page__grow"><Skeleton lineas={2} /></div>
            </div>
            <Skeleton forma="rectangulo" alto="4rem" />
          </div>
        </Card>

        <Card titulo="Estado vacío" sinPadding>
          <EmptyState titulo="Aún no hay ventas hoy" descripcion="Las ventas del día aparecerán aquí" accion={<Button icono="plus">Nueva venta</Button>} />
        </Card>

        <Card titulo="Estado de error" sinPadding>
          <EmptyState variante="error" descripcion="No se pudo conectar con el servidor" onReintentar={() => toast.info('Reintentando…')} />
        </Card>
      </div>

      <Modal
        abierto={modalAbierto}
        onClose={() => setModalAbierto(false)}
        titulo="Nuevo producto"
        descripcion="Ejemplo de modal con formulario"
        pie={(
          <>
            <Button variante="secondary" onClick={() => setModalAbierto(false)}>Cancelar</Button>
            <Button onClick={formModal.handleSubmit(guardarModal)} cargando={formModal.formState.isSubmitting}>Guardar</Button>
          </>
        )}
      >
        <div className="componentes-page__stack">
          <Input
            etiqueta="Nombre"
            requerido
            error={formModal.formState.errors.nombre?.message}
            {...formModal.register('nombre', { required: 'El nombre es obligatorio' })}
          />
          <Input etiqueta="Código de barras" icono="barcode" placeholder="Escanea o escribe" {...formModal.register('codigo')} />
        </div>
      </Modal>

      <ConfirmDialog
        abierto={confirmarAbierto}
        titulo="¿Anular esta venta?"
        mensaje="Los productos vuelven al inventario y el dinero sale de la caja. Esta acción no se puede deshacer."
        textoConfirmar="Sí, anular"
        cargando={anulando}
        onConfirm={anular}
        onCancel={() => setConfirmarAbierto(false)}
      />
    </div>
  );
}

export default ComponentesPage;
