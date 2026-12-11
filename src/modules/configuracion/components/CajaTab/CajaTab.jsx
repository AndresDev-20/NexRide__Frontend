import { Controller, useForm, useWatch } from 'react-hook-form';
import Input from '../../../../components/Input/Input';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import Switch from '../../../../components/Switch/Switch';
import Icon from '../../../../components/Icon/Icon';
import TabFormulario from '../TabFormulario/TabFormulario';
import LineaHorarioCaja from '../LineaHorarioCaja/LineaHorarioCaja';
import { actualizarConfiguracion } from '../../services/configuracion.service';
import { useToast } from '../../../../hooks/useToast';
import { avisarCambioPedidos } from '../../../pedidos/services/pedidos.service';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import './CajaTab.css';

const CAMPOS = ['montoInicialCaja', 'aperturaAutomatica', 'horaApertura', 'cierreAutomatico', 'horaCierre', 'usarPedidosCaja'];

const valoresDe = (config) => Object.fromEntries(CAMPOS.map((campo) => [campo, config[campo]]));

/**
 * Pestaña Caja: monto con el que abre cada turno, horarios de apertura y cierre automáticos y si
 * los vendedores envían sus pedidos a la caja para que el cajero cobre.
 * Los horarios los usarán los cron jobs del módulo de caja (Fase 5).
 */
function CajaTab({ configuracion, soloLectura, onGuardado, onPendiente }) {
  const toast = useToast();
  const { register, handleSubmit, reset, setError, control, getValues, formState: { errors, isDirty, isSubmitting } } = useForm({
    defaultValues: valoresDe(configuracion)
  });

  const [horaApertura, horaCierre, aperturaAutomatica, cierreAutomatico] = useWatch({
    control,
    name: ['horaApertura', 'horaCierre', 'aperturaAutomatica', 'cierreAutomatico']
  });

  const guardar = async (valores) => {
    try {
      const nueva = await actualizarConfiguracion(valores);
      reset(valoresDe(nueva));
      onGuardado(nueva);
      avisarCambioPedidos();
      toast.exito('Configuración de caja guardada');
    } catch (error) {
      if (!aplicarErroresApi(error, setError, CAMPOS)) toast.error(error.message);
    }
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
        <h3 className="config-seccion__title">Monto inicial</h3>
        <Controller
          name="montoInicialCaja"
          control={control}
          rules={{ validate: (v) => (v !== null && v >= 0) || 'Escribe el monto inicial (puede ser 0)' }}
          render={({ field, fieldState }) => (
            <MoneyInput
              etiqueta="Dinero con el que abre cada turno"
              ayuda="Es la base para dar cambio. El administrador lo puede ajustar al abrir la caja."
              error={fieldState.error?.message}
              className="caja-tab__monto"
              {...field}
            />
          )}
        />
      </section>

      <section className="config-seccion">
        <h3 className="config-seccion__title">Horario</h3>
        <p className="config-seccion__note">
          <Icon nombre="info" tamano={18} />
          <span>La apertura y el cierre automáticos empiezan a funcionar con el módulo de caja. El administrador siempre puede abrir o cerrar a mano.</span>
        </p>

        <div className="caja-tab__horarios">
          <div className="caja-tab__horario">
            <Controller
              name="aperturaAutomatica"
              control={control}
              render={({ field }) => (
                <Switch
                  etiqueta="Apertura automática"
                  descripcion="Abre el turno a esta hora"
                  checked={field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                />
              )}
            />
            <Input
              etiqueta="Hora de apertura"
              type="time"
              error={errors.horaApertura?.message}
              {...register('horaApertura', {
                required: 'La hora es obligatoria',
                validate: (v) => v < getValues('horaCierre') || 'Debe ser antes de la hora de cierre'
              })}
            />
          </div>
          <div className="caja-tab__horario">
            <Controller
              name="cierreAutomatico"
              control={control}
              render={({ field }) => (
                <Switch
                  etiqueta="Cierre automático"
                  descripcion="Cierra el turno a esta hora"
                  checked={field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                />
              )}
            />
            <Input
              etiqueta="Hora de cierre"
              type="time"
              error={errors.horaCierre?.message}
              {...register('horaCierre', { required: 'La hora es obligatoria' })}
            />
          </div>
        </div>

        <LineaHorarioCaja
          horaApertura={horaApertura}
          horaCierre={horaCierre}
          aperturaAutomatica={aperturaAutomatica}
          cierreAutomatico={cierreAutomatico}
        />
      </section>

      <section className="config-seccion">
        <h3 className="config-seccion__title">Pedidos a caja</h3>
        <Controller
          name="usarPedidosCaja"
          control={control}
          render={({ field }) => (
            <Switch
              etiqueta="Los vendedores envían el pedido a la caja"
              descripcion="El vendedor arma el carrito y lo envía; el cajero lo abre, ajusta descuentos y cobra (contado, crédito o financiera). La venta queda a nombre del vendedor."
              checked={field.value}
              onChange={(e) => field.onChange(e.target.checked)}
            />
          )}
        />
        <p className="config-seccion__note">
          <Icon nombre="info" tamano={18} />
          <span>Quién envía y quién cobra se define con los permisos del rol: "Enviar pedidos a la caja" y "Cobrar pedidos" (Administración → Roles).</span>
        </p>
      </section>
    </TabFormulario>
  );
}

export default CajaTab;
