import { useCallback } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import Autocomplete from '../../../../components/Autocomplete/Autocomplete';
import Input from '../../../../components/Input/Input';
import Button from '../../../../components/Button/Button';
import { sugerenciasMoto } from '../../services/productos.service';

const ANIO_MAXIMO = new Date().getFullYear() + 1;

const reglaAnio = {
  validate: (v) => !v || (Number.isInteger(Number(v)) && Number(v) >= 1950 && Number(v) <= ANIO_MAXIMO) || `Entre 1950 y ${ANIO_MAXIMO}`
};

// Una fila del editor de compatibilidades: marca y modelo con autocompletar, y años
function FilaCompatibilidad({ control, register, indice, errores, onQuitar }) {
  const marca = useWatch({ control, name: `compatibilidades.${indice}.marcaMoto` }) || '';

  const buscarMarcas = useCallback(
    (texto) => sugerenciasMoto(texto).then((r) => r.marcas.map((m) => ({ valor: m }))),
    []
  );
  // Los modelos se sugieren según la marca escrita en la misma fila
  const buscarModelos = useCallback(
    (texto) => sugerenciasMoto(texto).then((r) => r.modelos
      .filter((m) => !marca || m.marcaMoto === marca.trim().toUpperCase())
      .map((m) => ({ valor: m.modelo, marca: m.marcaMoto }))),
    [marca]
  );

  return (
    <li className="compat-editor__fila cascade-item">
      <Controller
        name={`compatibilidades.${indice}.marcaMoto`}
        control={control}
        rules={{ required: 'Escribe la marca', maxLength: { value: 50, message: 'Máximo 50 caracteres' } }}
        render={({ field, fieldState }) => (
          <Autocomplete
            etiqueta="Marca de moto"
            icono="motorcycle"
            placeholder="AKT, Honda, Yamaha…"
            valor={field.value || ''}
            onCambiarTexto={field.onChange}
            buscar={buscarMarcas}
            claveOpcion={(o) => o.valor}
            renderOpcion={(o) => o.valor}
            onSeleccionar={(o) => field.onChange(o.valor)}
            error={fieldState.error?.message}
            className="compat-editor__marca"
          />
        )}
      />
      <Controller
        name={`compatibilidades.${indice}.modelo`}
        control={control}
        rules={{ required: 'Escribe el modelo', maxLength: { value: 80, message: 'Máximo 80 caracteres' } }}
        render={({ field, fieldState }) => (
          <Autocomplete
            etiqueta="Modelo"
            icono="search"
            placeholder="NKD 125, CB 190R…"
            valor={field.value || ''}
            onCambiarTexto={field.onChange}
            buscar={buscarModelos}
            claveOpcion={(o) => `${o.marca}-${o.valor}`}
            renderOpcion={(o) => <>{o.valor} <small>{o.marca}</small></>}
            onSeleccionar={(o) => field.onChange(o.valor)}
            error={fieldState.error?.message}
            className="compat-editor__modelo"
          />
        )}
      />
      <Input
        etiqueta="Desde"
        type="number"
        placeholder="2018"
        error={errores?.anioDesde?.message}
        {...register(`compatibilidades.${indice}.anioDesde`, reglaAnio)}
      />
      <Input
        etiqueta="Hasta"
        type="number"
        placeholder="Actual"
        error={errores?.anioHasta?.message}
        {...register(`compatibilidades.${indice}.anioHasta`, {
          validate: (v, valores) => {
            const base = reglaAnio.validate(v);
            if (base !== true) return base;
            const desde = Number(valores.compatibilidades[indice]?.anioDesde);
            return !v || !desde || Number(v) >= desde || 'Debe ser mayor o igual a "desde"';
          }
        })}
      />
      <Button variante="ghost" icono="trash" soloIcono aria-label="Quitar esta moto" onClick={onQuitar} className="compat-editor__quitar" />
    </li>
  );
}

export default FilaCompatibilidad;
