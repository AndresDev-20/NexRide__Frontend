import { useForm } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import Textarea from '../../../../components/Textarea/Textarea';
import { crearProveedor, actualizarProveedor } from '../../services/proveedores.service';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import { REGLA_EMAIL } from '../../../../utils/validaciones';
import './ProveedorModal.css';

const CAMPOS = ['nit', 'nombre', 'contacto', 'telefono', 'email', 'direccion', 'diasCredito', 'notas'];

/**
 * Crear o editar un proveedor. Sin `proveedor` → crear.
 * El padre le cambia la `key` en cada apertura para que arranque limpio.
 */
function ProveedorModal({ abierto, proveedor, onClose, onGuardado }) {
  const toast = useToast();
  const editando = Boolean(proveedor);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      nit: proveedor?.nit ?? '',
      nombre: proveedor?.nombre ?? '',
      contacto: proveedor?.contacto ?? '',
      telefono: proveedor?.telefono ?? '',
      email: proveedor?.email ?? '',
      direccion: proveedor?.direccion ?? '',
      diasCredito: proveedor?.diasCredito ?? 0,
      notas: proveedor?.notas ?? ''
    }
  });

  const guardar = async (valores) => {
    const datos = { ...valores, diasCredito: Number(valores.diasCredito) || 0 };
    try {
      const guardado = editando ? await actualizarProveedor(proveedor.id, datos) : await crearProveedor(datos);
      toast.exito(editando ? 'Proveedor actualizado' : `Proveedor ${guardado.nombre} creado`);
      onGuardado(guardado);
    } catch (error) {
      if (!aplicarErroresApi(error, setError, CAMPOS)) toast.error(error.message);
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo={editando ? 'Editar proveedor' : 'Nuevo proveedor'}
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="proveedor-form" cargando={isSubmitting}>{editando ? 'Guardar' : 'Crear proveedor'}</Button>
        </>
      )}
    >
      <form id="proveedor-form" className="proveedor-form" onSubmit={(e) => { e.stopPropagation(); handleSubmit(guardar)(e); }} noValidate>
        <Input
          etiqueta="NIT o cédula"
          requerido
          autoFocus
          placeholder="900123456-7"
          error={errors.nit?.message}
          {...register('nit', {
            required: 'El NIT es obligatorio',
            pattern: { value: /^[0-9A-Za-z.-]{5,20}$/, message: 'De 5 a 20 números (puede llevar guion y puntos)' }
          })}
        />
        <Input
          etiqueta="Nombre o razón social"
          requerido
          placeholder="Distribuidora de Repuestos del Valle"
          error={errors.nombre?.message}
          {...register('nombre', {
            required: 'El nombre es obligatorio',
            maxLength: { value: 150, message: 'Máximo 150 caracteres' }
          })}
        />
        <Input etiqueta="Asesor o contacto" placeholder="Carlos Gómez" error={errors.contacto?.message} {...register('contacto', { maxLength: { value: 100, message: 'Máximo 100 caracteres' } })} />
        <Input etiqueta="Teléfono" type="tel" inputMode="tel" placeholder="300 123 4567" error={errors.telefono?.message} {...register('telefono', { maxLength: { value: 30, message: 'Máximo 30 caracteres' } })} />
        <Input
          etiqueta="Correo"
          type="email"
          placeholder="ventas@proveedor.com"
          error={errors.email?.message}
          {...register('email', { pattern: REGLA_EMAIL.pattern })}
        />
        <Input
          etiqueta="Días de crédito"
          type="number"
          min={0}
          max={365}
          sufijo="días"
          ayuda="Con esto se calcula el vencimiento de las compras a crédito"
          error={errors.diasCredito?.message}
          {...register('diasCredito', {
            min: { value: 0, message: 'Mínimo 0' },
            max: { value: 365, message: 'Máximo 365' },
            validate: (v) => v === '' || Number.isInteger(Number(v)) || 'Debe ser un número entero'
          })}
        />
        <Input etiqueta="Dirección" className="proveedor-form__ancho" error={errors.direccion?.message} {...register('direccion', { maxLength: { value: 200, message: 'Máximo 200 caracteres' } })} />
        <Textarea etiqueta="Notas" filas={2} className="proveedor-form__ancho" placeholder="Días de despacho, condiciones…" error={errors.notas?.message} {...register('notas', { maxLength: { value: 2000, message: 'Máximo 2000 caracteres' } })} />
      </form>
    </Modal>
  );
}

export default ProveedorModal;
