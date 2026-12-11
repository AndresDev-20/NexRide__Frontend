# Cómo agregar un módulo (frontend)

Ejemplo: el módulo `marcas` dentro de inventario. Se supone que el backend ya tiene `GET/POST/PUT /api/v1/marcas`.

## 1. Endpoints — `src/api/endpoints.js`
```js
export const ENDPOINTS = {
  salud: '/salud',
  marcas: '/marcas',
  marca: (id) => `/marcas/${id}`
};
```

## 2. Service — `src/modules/inventario/services/marcas.service.js`
```js
import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

export const listarMarcas = async (params) => {
  const { data } = await axiosClient.get(ENDPOINTS.marcas, { params });
  return { datos: data.data, meta: data.meta };
};

export const crearMarca = async (marca) => {
  const { data } = await axiosClient.post(ENDPOINTS.marcas, marca);
  return data.data;
};
```

## 3. Página — `src/modules/inventario/pages/MarcasPage.jsx`
Todo listado debe tener **carga, vacío, error, búsqueda, filtros y paginación**. Con los componentes base se arma así:

```jsx
function MarcasPage() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [estado, setEstado] = useState({ cargando: true, datos: [], meta: null, error: null });

  useEffect(() => {
    let vigente = true;
    listarMarcas({ q, page })
      .then(({ datos, meta }) => vigente && setEstado({ cargando: false, datos, meta, error: null }))
      .catch((error) => vigente && setEstado((e) => ({ ...e, cargando: false, error })));
    return () => { vigente = false; };
  }, [q, page]);

  const buscar = useCallback((texto) => { setQ(texto); setPage(1); }, []);

  return (
    <>
      <PageHeader titulo="Marcas" acciones={<Button icono="plus">Nueva marca</Button>} />
      <SearchBar placeholder="Buscar marca…" onBuscar={buscar} />
      <Table columnas={columnas} datos={estado.datos} cargando={estado.cargando}
             error={estado.error} vacio={{ titulo: 'No hay marcas' }} />
      <Pagination meta={estado.meta} onCambiar={setPage} />
    </>
  );
}
```

- **Formularios:** react-hook-form con `Input`, `Select`, etc., y mensajes en español:
  ```jsx
  <Input etiqueta="Nombre" requerido error={errors.nombre?.message}
         {...register('nombre', { required: 'El nombre es obligatorio' })} />
  ```
- **Errores del backend en el formulario:** recorre `error.errors` y usa `setError(campo, { message: mensaje })`.
- **Acciones peligrosas** (eliminar, anular): siempre con `ConfirmDialog`.
- **Al guardar:** `toast.exito('Marca creada')`.

## 4. Ruta — `src/app/router.jsx`
```jsx
const MarcasPage = lazy(() => import('../modules/inventario/pages/MarcasPage'));
// dentro de rutasPanel:
{ path: 'inventario/marcas', element: <MarcasPage /> }
```
Envuélvela en `<PermissionRoute permiso={PERMISOS.MARCAS_VER}>` (agrega el código en `utils/permisos.js`).

## 5. Menú — `src/layouts/DashboardLayout/menu.js`
Agrega el ítem en el grupo que le corresponda (`items` de ese grupo, o quítale `pronto: true` si ya existía) con su `permiso`: así solo lo ve quien puede usarlo. Si no encaja en ningún grupo, crea uno nuevo `{ id, titulo, icono, items }`. Un grupo con un solo ítem se muestra como enlace directo, y un grupo sin ítems visibles para el rol desaparece.

## 6. Estilos
- Si la página necesita CSS propio, crea `MarcasPage.css` junto a ella con el bloque BEM `.marcas-page`.
- Si un componente solo lo usa este módulo, va en `modules/inventario/components/` y no en `src/components/`.

## 7. Documentación
- Crea `docs/frontend/marcas.md` con las pantallas, los componentes y el flujo.
- Actualiza `docs/PROGRESO.md`.
