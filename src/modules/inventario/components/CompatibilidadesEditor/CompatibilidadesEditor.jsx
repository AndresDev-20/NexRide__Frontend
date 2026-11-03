import { useFieldArray } from 'react-hook-form';
import Button from '../../../../components/Button/Button';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import FilaCompatibilidad from './FilaCompatibilidad';
import './CompatibilidadesEditor.css';

/**
 * Lista editable de motos compatibles (marca, modelo, años) para el formulario de producto.
 * Usa useFieldArray de react-hook-form sobre el campo `compatibilidades`.
 */
function CompatibilidadesEditor({ control, register, errors }) {
  const { fields, append, remove } = useFieldArray({ control, name: 'compatibilidades' });

  return (
    <div className="compat-editor">
      {fields.length === 0 ? (
        <EmptyState
          compacto
          icono="motorcycle"
          titulo="Sin motos compatibles"
          descripcion="Agrega las motos con las que sirve este repuesto: así lo encuentran buscando el modelo"
        />
      ) : (
        <ul className="compat-editor__lista">
          {fields.map((campo, indice) => (
            <FilaCompatibilidad
              key={campo.id}
              control={control}
              register={register}
              indice={indice}
              errores={errors?.compatibilidades?.[indice]}
              onQuitar={() => remove(indice)}
            />
          ))}
        </ul>
      )}
      <Button
        variante="secondary"
        icono="plus"
        onClick={() => append({ marcaMoto: '', modelo: '', anioDesde: '', anioHasta: '' })}
        className="compat-editor__agregar"
      >
        Agregar moto
      </Button>
    </div>
  );
}

export default CompatibilidadesEditor;
