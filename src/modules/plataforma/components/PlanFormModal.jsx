import { useForm } from 'react-hook-form';
import Modal from '../../../components/Modal/Modal';
import Button from '../../../components/Button/Button';
import Input from '../../../components/Input/Input';
import Checkbox from '../../../components/Checkbox/Checkbox';
import Switch from '../../../components/Switch/Switch';
import { crearPlan, editarPlan } from '../services/plataforma.service';
import { useToast } from '../../../hooks/useToast';
import { aplicarErroresApi } from '../../../utils/erroresFormulario';
import './PlanFormModal.css';

const CAMPOS = ['codigo', 'nombre', 'descripcion', 'limites.usuarios', 'limites.cajas', 'limites.productos', 'modulos'];
const REGLA_LIMITE = {
  validate: (v) => v === '' || (Number.isInteger(Number(v)) && Number(v) >= 0) || 'Escribe un número entero o déjalo vacío'
};

/**
 * Crear o editar un plan. Los límites vacíos son "sin límite". Los módulos base (inicio,
 * inventario, caja, ventas, administración y configuración) siempre van; aquí se escogen los demás.
 * Editar un plan cambia al instante a todos los almacenes que lo tienen.
 */
function PlanFormModal({ abierto, plan = null, modulos = [], onClose, onGuardado }) {
  const toast = useToast();
  const editando = Boolean(plan);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      codigo: plan?.codigo ?? '',
      nombre: plan?.nombre ?? '',
      descripcion: plan?.descripcion ?? '',
      limites: {
        usuarios: plan?.limites.usuarios ?? '',
        cajas: plan?.limites.cajas ?? '',
        productos: plan?.limites.productos ?? ''
      },
      // null en el plan = todos los módulos
      modulos: plan?.modulos ?? modulos.map((m) => m.codigo),
      destacado: plan?.destacado ?? false,
      activo: plan?.activo ?? true
    }
  });

  const guardar = async (valores) => {
    const elegidos = valores.modulos || [];
    const datos = {
      nombre: valores.nombre,
      descripcion: valores.descripcion,
      limites: valores.limites,
      modulos: elegidos.length === modulos.length ? null : elegidos,
      destacado: valores.destacado
    };
    try {
      const guardado = editando
        ? await editarPlan(plan.codigo, { ...datos, activo: valores.activo })
        : await crearPlan({ ...datos, codigo: valores.codigo });
      toast.exito(editando ? 'Plan actualizado: los almacenes con este plan ya ven el cambio' : 'Plan creado');
      onGuardado?.(guardado);
    } catch (error) {
      if (!aplicarErroresApi(error, setError, CAMPOS)) toast.error(error.message);
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo={editando ? `Plan ${plan.nombre}` : 'Nuevo plan'}
      descripcion={editando && plan.empresas ? `Lo tienen ${plan.empresas} almacén(es): el cambio les llega de inmediato` : 'Un plan solo limita: no cobra nada'}
      tamano="md"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="plan-form" icono="check" cargando={isSubmitting}>{editando ? 'Guardar' : 'Crear plan'}</Button>
        </>
      )}
    >
      <form id="plan-form" className="plan-form" onSubmit={handleSubmit(guardar)} noValidate>
        <Input
          etiqueta="Nombre"
          requerido
          autoFocus
          error={errors.nombre?.message}
          {...register('nombre', { required: 'Escribe el nombre del plan', maxLength: { value: 80, message: 'Máximo 80 caracteres' } })}
        />
        {!editando && (
          <Input
            etiqueta="Código"
            requerido
            ayuda="Corto y sin espacios, por ejemplo: basico. No se puede cambiar después"
            error={errors.codigo?.message}
            {...register('codigo', {
              required: 'Escribe el código',
              pattern: { value: /^[a-z0-9-]{2,40}$/i, message: 'Solo letras, números y guion (2 a 40)' }
            })}
          />
        )}
        <Input
          etiqueta="Descripción"
          className="plan-form__completo"
          error={errors.descripcion?.message}
          {...register('descripcion', { maxLength: { value: 255, message: 'Máximo 255 caracteres' } })}
        />

        <h3 className="plan-form__titulo">Límites <small>(vacío = sin límite)</small></h3>
        <div className="plan-form__limites">
          <Input etiqueta="Usuarios" type="number" min="0" inputMode="numeric" error={errors.limites?.usuarios?.message} {...register('limites.usuarios', REGLA_LIMITE)} />
          <Input etiqueta="Cajas" type="number" min="0" inputMode="numeric" error={errors.limites?.cajas?.message} {...register('limites.cajas', REGLA_LIMITE)} />
          <Input etiqueta="Productos" type="number" min="0" inputMode="numeric" error={errors.limites?.productos?.message} {...register('limites.productos', REGLA_LIMITE)} />
        </div>

        <h3 className="plan-form__titulo">Módulos</h3>
        <p className="plan-form__nota">Inicio, Inventario, Caja, Ventas, Administración y Configuración van en todos los planes.</p>
        <div className="plan-form__modulos">
          {modulos.map((m) => (
            <Checkbox key={m.codigo} etiqueta={m.nombre} value={m.codigo} {...register('modulos')} />
          ))}
        </div>

        <div className="plan-form__interruptores">
          <Switch etiqueta="Destacado" descripcion="Se resalta en la lista de planes" {...register('destacado')} />
          {editando && <Switch etiqueta="Activo" descripcion="Un plan inactivo no se puede escoger para almacenes nuevos" {...register('activo')} />}
        </div>
      </form>
    </Modal>
  );
}

export default PlanFormModal;
