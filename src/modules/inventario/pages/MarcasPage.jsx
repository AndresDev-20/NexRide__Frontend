import { useCallback, useState } from 'react';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import SearchBar from '../../../components/SearchBar/SearchBar';
import Table from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import Badge from '../../../components/Badge/Badge';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import MarcaModal from '../components/MarcaModal/MarcaModal';
import { listarMarcas, actualizarMarca, eliminarMarca } from '../services/catalogos.service';
import { useListado } from '../../../hooks/useListado';
import { usePermiso } from '../../../hooks/usePermiso';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import './MarcasPage.css';

/**
 * Marcas de los repuestos: listado con búsqueda, total de productos, crear y editar en modal,
 * activar o desactivar y eliminar (solo sin productos).
 */
function MarcasPage() {
  const toast = useToast();
  const puedeGestionar = usePermiso(PERMISOS.MARCAS_GESTIONAR);
  const [filtros, setFiltros] = useState({ q: '', page: 1 });
  const [modal, setModal] = useState({ abierto: false, marca: null, apertura: 0 });
  const [aEliminar, setAEliminar] = useState(null);
  const [procesando, setProcesando] = useState(false);

  const { datos, meta, cargando, error, recargar, reemplazar } = useListado(listarMarcas, filtros);
  const buscar = useCallback((q) => setFiltros({ q, page: 1 }), []);

  const cambiarEstado = async (marca) => {
    try {
      const actualizada = await actualizarMarca(marca.id, { activo: !marca.activo });
      reemplazar(actualizada);
      toast.exito(`${marca.nombre} ${actualizada.activo ? 'activada' : 'desactivada'}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const eliminar = async () => {
    setProcesando(true);
    try {
      await eliminarMarca(aEliminar.id);
      toast.exito(`Marca ${aEliminar.nombre} eliminada`);
      recargar();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcesando(false);
      setAEliminar(null);
    }
  };

  const columnas = [
    { clave: 'nombre', titulo: 'Marca', principal: true, render: (m) => <strong>{m.nombre}</strong> },
    { clave: 'totalProductos', titulo: 'Productos', alinear: 'centro', render: (m) => <span className="tabular">{m.totalProductos}</span> },
    { clave: 'activo', titulo: 'Estado', render: (m) => <Badge variante={m.activo ? 'success' : 'neutral'} punto>{m.activo ? 'Activa' : 'Inactiva'}</Badge> },
    ...(puedeGestionar ? [{
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: (m) => (
        <span className="marcas-page__acciones">
          <Button variante="ghost" tamano="sm" icono="edit" soloIcono aria-label={`Editar ${m.nombre}`} onClick={() => setModal({ abierto: true, marca: m, apertura: Date.now() })} />
          <Button variante="ghost" tamano="sm" icono={m.activo ? 'eye-off' : 'eye'} soloIcono aria-label={`${m.activo ? 'Desactivar' : 'Activar'} ${m.nombre}`} onClick={() => cambiarEstado(m)} />
          <Button
            variante="ghost"
            tamano="sm"
            icono="trash"
            soloIcono
            disabled={m.totalProductos > 0}
            title={m.totalProductos > 0 ? 'Tiene productos: desactívala en lugar de eliminarla' : 'Eliminar'}
            aria-label={`Eliminar ${m.nombre}`}
            onClick={() => setAEliminar(m)}
          />
        </span>
      )
    }] : [])
  ];

  return (
    <div className="marcas-page">
      <PageHeader
        titulo="Marcas"
        descripcion="Fabricantes de los repuestos"
        acciones={puedeGestionar && <Button icono="plus" onClick={() => setModal({ abierto: true, marca: null, apertura: Date.now() })}>Nueva marca</Button>}
      />
      <SearchBar placeholder="Buscar marca" onBuscar={buscar} />
      <Table
        columnas={columnas}
        datos={datos}
        cargando={cargando}
        error={error}
        onReintentar={recargar}
        vacio={filtros.q ? { icono: 'search', titulo: 'Sin resultados' } : { icono: 'tag', titulo: 'Aún no hay marcas', descripcion: 'Se crean aquí, desde el formulario de producto o al importar desde Excel' }}
      />
      <Pagination meta={meta} onCambiar={(page) => setFiltros((f) => ({ ...f, page }))} />

      <MarcaModal
        key={modal.apertura}
        abierto={modal.abierto}
        marca={modal.marca}
        onClose={() => setModal((m) => ({ ...m, abierto: false }))}
        onGuardada={() => {
          setModal((m) => ({ ...m, abierto: false }));
          recargar();
        }}
      />

      <ConfirmDialog
        abierto={Boolean(aEliminar)}
        titulo={`¿Eliminar la marca ${aEliminar?.nombre}?`}
        mensaje="Esta acción no se puede deshacer."
        textoConfirmar="Sí, eliminar"
        cargando={procesando}
        onConfirm={eliminar}
        onCancel={() => setAEliminar(null)}
      />
    </div>
  );
}

export default MarcasPage;
