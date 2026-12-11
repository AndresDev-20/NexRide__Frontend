import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Button from '../../../components/Button/Button';
import FileDrop from '../../../components/FileDrop/FileDrop';
import Icon from '../../../components/Icon/Icon';
import Table from '../../../components/Table/Table';
import StatCard from '../../../components/StatCard/StatCard';
import { descargarPlantilla, importarProductos } from '../services/productos.service';
import { useToast } from '../../../hooks/useToast';
import { cx } from '../../../utils/clases';
import './ImportarPage.css';

/**
 * Importar productos desde Excel en 3 pasos: descargar la plantilla, subir el archivo y ver el
 * resultado. Si alguna fila tiene error, la API no importa nada y aquí se muestra la tabla de
 * errores por fila para corregirlos.
 */
function ImportarPage() {
  const navegar = useNavigate();
  const toast = useToast();
  const [archivo, setArchivo] = useState(null);
  const [descargando, setDescargando] = useState(false);
  const [estado, setEstado] = useState({ tipo: 'inicio', progreso: 0, resumen: null, error: null });

  const plantilla = async () => {
    setDescargando(true);
    try {
      await descargarPlantilla();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDescargando(false);
    }
  };

  const importar = async () => {
    setEstado({ tipo: 'subiendo', progreso: 0, resumen: null, error: null });
    try {
      const resumen = await importarProductos(archivo, (progreso) => setEstado((e) => ({ ...e, progreso })));
      setEstado({ tipo: 'listo', progreso: 100, resumen, error: null });
      toast.exito(`${resumen.creados} creado(s) y ${resumen.actualizados} actualizado(s)`, { titulo: 'Importación lista' });
    } catch (error) {
      setEstado({ tipo: 'error', progreso: 0, resumen: null, error });
    }
  };

  const reiniciar = () => {
    setArchivo(null);
    setEstado({ tipo: 'inicio', progreso: 0, resumen: null, error: null });
  };

  const { tipo, resumen, error, progreso } = estado;

  return (
    <div className="importar-page">
      <PageHeader
        titulo="Importar productos"
        descripcion="Carga o actualiza muchos productos a la vez desde un archivo de Excel"
        volverA="/inventario/productos"
      />

      <ol className="importar-page__pasos">
        <li className={cx('importar-page__paso', 'cascade-item')} style={{ '--stagger-index': 0 }}>
          <Card>
            <div className="importar-page__paso-cabecera">
              <span className="importar-page__numero">1</span>
              <div>
                <h2 className="importar-page__titulo">Descarga la plantilla</h2>
                <p className="importar-page__texto">Trae instrucciones, la hoja Productos para llenar, ejemplos y listas desplegables. Si la referencia ya existe, el producto se actualiza; si no, se crea (sin referencia, NexRide le pone una).</p>
              </div>
            </div>
            <Button variante="secondary" icono="download" onClick={plantilla} cargando={descargando}>Descargar plantilla</Button>
          </Card>
        </li>

        <li className={cx('importar-page__paso', 'cascade-item')} style={{ '--stagger-index': 1 }}>
          <Card>
            <div className="importar-page__paso-cabecera">
              <span className="importar-page__numero">2</span>
              <div>
                <h2 className="importar-page__titulo">Sube tu archivo</h2>
                <p className="importar-page__texto">Llénalo en Excel y súbelo aquí. Primero se revisan todas las filas: si alguna tiene error, no se importa nada.</p>
              </div>
            </div>
            <FileDrop extensiones={['.xlsx']} maxMB={5} archivo={archivo} onArchivo={(f) => {
              setArchivo(f);
              if (tipo !== 'inicio') setEstado({ tipo: 'inicio', progreso: 0, resumen: null, error: null });
            }} disabled={tipo === 'subiendo'} />
            {tipo === 'subiendo' && (
              <div className="importar-page__progreso" role="status">
                <span className="importar-page__barra"><span style={{ transform: `scaleX(${progreso / 100})` }} /></span>
                {progreso < 100 ? `Subiendo… ${progreso}%` : 'Revisando y guardando los productos…'}
              </div>
            )}
            <Button icono="upload" onClick={importar} disabled={!archivo || tipo === 'listo'} cargando={tipo === 'subiendo'} className="importar-page__boton">
              Importar productos
            </Button>
          </Card>
        </li>

        {(tipo === 'listo' || tipo === 'error') && (
          <li className="importar-page__paso importar-page__resultado">
            {tipo === 'listo' ? (
              <Card>
                <div className="importar-page__paso-cabecera">
                  <span className="importar-page__numero importar-page__numero--ok"><Icon nombre="check" tamano={18} /></span>
                  <div>
                    <h2 className="importar-page__titulo">¡Importación lista!</h2>
                    <p className="importar-page__texto">
                      Los productos nuevos con stock inicial quedaron registrados en el kardex; los demás quedaron en 0.
                      {resumen.referenciasGeneradas > 0 && ` A ${resumen.referenciasGeneradas} producto(s) sin referencia NexRide les asignó una (NR-…).`}
                    </p>
                  </div>
                </div>
                <div className="importar-page__resumen">
                  <StatCard titulo="Creados" valor={resumen.creados} icono="plus" color="success" />
                  <StatCard titulo="Actualizados" valor={resumen.actualizados} icono="refresh" color="primary" />
                  <StatCard titulo="Categorías nuevas" valor={resumen.categoriasCreadas} icono="folder" color="accent" />
                  <StatCard titulo="Marcas nuevas" valor={resumen.marcasCreadas} icono="tag" color="accent" />
                </div>
                <div className="importar-page__acciones">
                  <Button icono="box" onClick={() => navegar('/inventario/productos')}>Ver productos</Button>
                  <Button variante="secondary" onClick={reiniciar}>Importar otro archivo</Button>
                </div>
              </Card>
            ) : (
              <Card className="importar-page__error-card">
                <div className="importar-page__paso-cabecera">
                  <span className="importar-page__numero importar-page__numero--error"><Icon nombre="alert-triangle" tamano={18} /></span>
                  <div>
                    <h2 className="importar-page__titulo">No se importó nada</h2>
                    <p className="importar-page__texto">{error.message}</p>
                  </div>
                </div>
                {error.errors?.length > 0 && (
                  <Table
                    columnas={[
                      { clave: 'campo', titulo: 'Dónde', principal: true },
                      { clave: 'mensaje', titulo: 'Qué corregir' }
                    ]}
                    datos={error.errors.map((e, i) => ({ ...e, id: i }))}
                  />
                )}
                <p className="importar-page__texto">
                  {error.errors?.length > 0
                    ? 'Corrige estas filas en tu Excel, guárdalo y vuelve a subirlo.'
                    : 'Revisa el archivo y vuelve a subirlo.'}
                </p>
              </Card>
            )}
          </li>
        )}
      </ol>
    </div>
  );
}

export default ImportarPage;
