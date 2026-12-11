import { useEffect, useState } from 'react';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import Badge from '../../../components/Badge/Badge';
import Switch from '../../../components/Switch/Switch';
import Table from '../../../components/Table/Table';
import SearchBar from '../../../components/SearchBar/SearchBar';
import CategoriaGastoModal from '../components/CategoriaGastoModal/CategoriaGastoModal';
import { listarCategoriasGasto, cambiarEstadoCategoriaGasto } from '../services/gastos.service';
import { usePermiso } from '../../../hooks/usePermiso';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { formatoNumero } from '../../../utils/formatoMoneda';
import './CategoriasGastoPage.css';

/**
 * Categorías de gastos con cuántos gastos tiene cada una. Crear, editar y activar o
 * desactivar (no se borran, para no perder el historial). Una inactiva no aparece al
 * registrar un gasto nuevo.
 */
function CategoriasGastoPage() {
  const toast = useToast();
  const puedeEditar = usePermiso(PERMISOS.GASTOS_EDITAR);
  const [q, setQ] = useState('');
  const [version, setVersion] = useState(0);
  const [carga, setCarga] = useState({ clave: null, lista: [], error: null });
  const [modal, setModal] = useState({ abierto: false, categoria: null, apertura: 0 });
  const clave = `${q}-${version}`;

  useEffect(() => {
    let vigente = true;
    listarCategoriasGasto({ q })
      .then((lista) => vigente && setCarga({ clave, lista, error: null }))
      .catch((error) => vigente && setCarga({ clave, lista: [], error }));
    return () => {
      vigente = false;
    };
  }, [q, clave]);

  const recargar = () => setVersion((v) => v + 1);
  const abrir = (categoria = null) => setModal((m) => ({ abierto: true, categoria, apertura: m.apertura + 1 }));

  const alternar = async (categoria, activa) => {
    try {
      const { categoria: actualizada, mensaje } = await cambiarEstadoCategoriaGasto(categoria.id, activa);
      setCarga((c) => ({ ...c, lista: c.lista.map((x) => (x.id === actualizada.id ? { ...x, ...actualizada } : x)) }));
      toast.exito(actualizada.nombre, { titulo: mensaje });
    } catch (error) {
      toast.error(error.message);
    }
  };

  const columnas = [
    {
      clave: 'nombre',
      titulo: 'Categoría',
      principal: true,
      render: (c) => (
        <span className="categorias-gasto__nombre">
          <strong>{c.nombre}</strong>
          {c.descripcion && <small>{c.descripcion}</small>}
        </span>
      )
    },
    { clave: 'gastos', titulo: 'Gastos', alinear: 'centro', render: (c) => formatoNumero(c.totalGastos) },
    {
      clave: 'estado',
      titulo: 'Estado',
      render: (c) => (puedeEditar
        ? <Switch etiqueta={c.activa ? 'Activa' : 'Inactiva'} checked={c.activa} onChange={(e) => alternar(c, e.target.checked)} />
        : <Badge variante={c.activa ? 'success' : 'neutral'} punto>{c.activa ? 'Activa' : 'Inactiva'}</Badge>)
    },
    ...(puedeEditar ? [{
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: (c) => <Button variante="ghost" tamano="sm" icono="edit" onClick={() => abrir(c)}>Editar</Button>
    }] : [])
  ];

  return (
    <div className="categorias-gasto">
      <PageHeader
        titulo="Categorías de gastos"
        descripcion="Para agrupar los gastos y ver en qué se va el dinero"
        volverA="/gastos"
        acciones={puedeEditar && <Button icono="plus" onClick={() => abrir()}>Nueva categoría</Button>}
      />
      <SearchBar placeholder="Buscar categoría" onBuscar={setQ} />
      <Table
        columnas={columnas}
        datos={carga.lista}
        cargando={carga.clave !== clave}
        error={carga.error}
        onReintentar={recargar}
        vacio={q ? { icono: 'search', titulo: 'Sin resultados' } : { icono: 'folder', titulo: 'No hay categorías', descripcion: 'Crea la primera para empezar a registrar gastos' }}
      />

      <CategoriaGastoModal
        key={modal.apertura}
        abierto={modal.abierto}
        categoria={modal.categoria}
        onClose={() => setModal((m) => ({ ...m, abierto: false }))}
        onGuardado={(categoria, mensaje) => {
          setModal((m) => ({ ...m, abierto: false }));
          toast.exito(categoria.nombre, { titulo: mensaje });
          recargar();
        }}
      />
    </div>
  );
}

export default CategoriasGastoPage;
