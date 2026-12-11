import { useState } from 'react';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import FileDrop from '../../../../components/FileDrop/FileDrop';
import Table from '../../../../components/Table/Table';
import { subirExcelConteo } from '../../services/conteos.service';
import { useToast } from '../../../../hooks/useToast';
import './SubirConteoModal.css';

/**
 * Sube la hoja de conteo llena (la que se descarga con "Descargar hoja").
 * Si alguna fila tiene error no se carga nada y se muestra qué corregir.
 */
function SubirConteoModal({ conteo, onClose, onCargado }) {
  const toast = useToast();
  const [archivo, setArchivo] = useState(null);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState(null);

  const subir = async () => {
    setSubiendo(true);
    setError(null);
    try {
      const { cargados } = await subirExcelConteo(conteo.id, archivo);
      toast.exito(`${cargados} producto(s) contado(s) desde el Excel`, { titulo: 'Conteo cargado' });
      onCargado();
    } catch (err) {
      setError(err);
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <Modal
      abierto
      onClose={subiendo ? undefined : onClose}
      titulo="Subir hoja de conteo"
      tamano="md"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={subiendo}>Cerrar</Button>
          <Button icono="upload" onClick={subir} disabled={!archivo} cargando={subiendo}>Cargar cantidades</Button>
        </>
      )}
    >
      <div className="subir-conteo">
        <p className="subir-conteo__texto">
          Sube la hoja de <strong>{conteo.numero}</strong> con la columna &quot;Cantidad contada&quot; llena.
          Las filas vacías no se tocan y lo que ya estaba contado se reemplaza por lo del archivo.
        </p>
        <FileDrop extensiones={['.xlsx']} maxMB={5} archivo={archivo} disabled={subiendo} onArchivo={(f) => {
          setArchivo(f);
          setError(null);
        }} />
        {error && (
          <div className="subir-conteo__error" role="alert">
            <strong>{error.message}</strong>
            {error.errors?.length > 0 && (
              <Table
                compacta
                columnas={[
                  { clave: 'campo', titulo: 'Dónde', principal: true },
                  { clave: 'mensaje', titulo: 'Qué corregir' }
                ]}
                datos={error.errors.map((e, i) => ({ ...e, id: i }))}
              />
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}

export default SubirConteoModal;
