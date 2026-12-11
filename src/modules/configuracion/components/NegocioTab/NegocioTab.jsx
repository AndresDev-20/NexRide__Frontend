import { useForm } from 'react-hook-form';
import Input from '../../../../components/Input/Input';
import Select from '../../../../components/Select/Select';
import ImageUpload from '../../../../components/ImageUpload/ImageUpload';
import TabFormulario from '../TabFormulario/TabFormulario';
import { actualizarConfiguracion, subirLogo, quitarLogo } from '../../services/configuracion.service';
import { useNegocio } from '../../../../hooks/useNegocio';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import { urlArchivo } from '../../../../utils/archivos';

const CAMPOS = ['nombreNegocio', 'razonSocial', 'nit', 'regimenIva', 'direccion', 'ciudad', 'telefono', 'email', 'sitioWeb'];

const REGIMENES = [
  { valor: 'no_responsable', etiqueta: 'No responsable de IVA' },
  { valor: 'responsable', etiqueta: 'Responsable de IVA' }
];

const valoresDe = (config) => ({
  ...Object.fromEntries(CAMPOS.map((campo) => [campo, config[campo] ?? ''])),
  regimenIva: config.regimenIva || 'no_responsable'
});

/**
 * Pestaña Negocio: datos que salen en el comprobante (quién vende: nombre, propietario o razón
 * social, NIT, régimen de IVA y contacto) y el logo.
 * El logo se guarda al instante (tiene su propio endpoint); los datos, con el botón Guardar.
 */
function NegocioTab({ configuracion, soloLectura, onGuardado, onPendiente }) {
  const toast = useToast();
  const { actualizarNegocio } = useNegocio();
  const { register, handleSubmit, reset, setError, formState: { errors, isDirty, isSubmitting } } = useForm({
    defaultValues: valoresDe(configuracion)
  });

  const guardar = async (valores) => {
    try {
      const nueva = await actualizarConfiguracion(valores);
      reset(valoresDe(nueva));
      onGuardado(nueva);
      actualizarNegocio({ nombreNegocio: nueva.nombreNegocio });
      toast.exito('Datos del negocio guardados');
    } catch (error) {
      if (!aplicarErroresApi(error, setError, CAMPOS)) toast.error(error.message);
    }
  };

  const alCambiarLogo = async (accion) => {
    const nueva = await accion();
    onGuardado(nueva);
    actualizarNegocio({ logoUrl: nueva.logoUrl });
  };

  return (
    <TabFormulario
      onSubmit={handleSubmit(guardar)}
      soloLectura={soloLectura}
      pendiente={isDirty}
      guardando={isSubmitting}
      onPendiente={onPendiente}
      onDescartar={() => reset()}
    >
      <section className="config-seccion">
        <h3 className="config-seccion__title">Logo</h3>
        <ImageUpload
          urlActual={urlArchivo(configuracion.logoUrl)}
          disabled={soloLectura}
          ayuda="Sale en el sidebar, la pantalla de inicio y el comprobante (en el comprobante solo si es PNG o JPG). Máximo 2 MB; ideal cuadrado."
          onSubir={(archivo, alProgresar) => alCambiarLogo(async () => {
            const nueva = await subirLogo(archivo, alProgresar);
            toast.exito('Logo actualizado');
            return nueva;
          })}
          onQuitar={() => alCambiarLogo(async () => {
            const nueva = await quitarLogo();
            toast.info('Logo eliminado');
            return nueva;
          })}
        />
      </section>

      <section className="config-seccion config-seccion--2">
        <h3 className="config-seccion__title config-seccion__full">Datos del negocio</h3>
        <Input
          etiqueta="Nombre del negocio"
          requerido
          icono="store"
          className="config-seccion__full"
          error={errors.nombreNegocio?.message}
          {...register('nombreNegocio', {
            required: 'El nombre del negocio es obligatorio',
            maxLength: { value: 120, message: 'Máximo 120 caracteres' }
          })}
        />
        <Input
          etiqueta="Propietario o razón social"
          placeholder="Ej.: Carlos Pérez o Repuestos La Quinta S.A.S."
          ayuda="Quien responde por el negocio ante la DIAN. Sale debajo del nombre en el comprobante"
          className="config-seccion__full"
          error={errors.razonSocial?.message}
          {...register('razonSocial', { maxLength: { value: 150, message: 'Máximo 150 caracteres' } })}
        />
        <Input
          etiqueta="NIT"
          placeholder="900.123.456-7"
          error={errors.nit?.message}
          {...register('nit', {
            pattern: { value: /^[0-9.\- ]*$/, message: 'Solo números, puntos y guion' },
            maxLength: { value: 30, message: 'Máximo 30 caracteres' }
          })}
        />
        <Select
          etiqueta="Régimen de IVA"
          opciones={REGIMENES}
          ayuda="Como aparece en el RUT. Sale en el comprobante"
          error={errors.regimenIva?.message}
          {...register('regimenIva')}
        />
        <Input
          etiqueta="Teléfono"
          type="tel"
          error={errors.telefono?.message}
          {...register('telefono', { maxLength: { value: 30, message: 'Máximo 30 caracteres' } })}
        />
        <Input
          etiqueta="Dirección"
          error={errors.direccion?.message}
          {...register('direccion', { maxLength: { value: 200, message: 'Máximo 200 caracteres' } })}
        />
        <Input
          etiqueta="Ciudad"
          error={errors.ciudad?.message}
          {...register('ciudad', { maxLength: { value: 80, message: 'Máximo 80 caracteres' } })}
        />
        <Input
          etiqueta="Email"
          type="email"
          error={errors.email?.message}
          {...register('email', {
            pattern: { value: /^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'El email no es válido' }
          })}
        />
        <Input
          etiqueta="Página web"
          placeholder="www.minegocio.com"
          error={errors.sitioWeb?.message}
          {...register('sitioWeb', { maxLength: { value: 120, message: 'Máximo 120 caracteres' } })}
        />
      </section>
    </TabFormulario>
  );
}

export default NegocioTab;
