import { useForm, useWatch } from 'react-hook-form';
import Input from '../../../../components/Input/Input';
import Textarea from '../../../../components/Textarea/Textarea';
import OptionCard from '../../../../components/OptionCard/OptionCard';
import Icon from '../../../../components/Icon/Icon';
import TabFormulario from '../TabFormulario/TabFormulario';
import { actualizarConfiguracion } from '../../services/configuracion.service';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import './ComprobantesTab.css';

const CAMPOS = ['prefijoComprobante', 'consecutivoComprobante', 'prefijoRecibo', 'consecutivoRecibo', 'mensajeComprobante', 'leyendasComprobante', 'formatoComprobante', 'ivaPorDefecto', 'stockMinimoPorDefecto'];
const MAX_MENSAJE = 500;
const MAX_LEYENDAS = 600;

const valoresDe = (config) => ({
  prefijoComprobante: config.prefijoComprobante,
  consecutivoComprobante: String(config.consecutivoComprobante),
  prefijoRecibo: config.prefijoRecibo ?? 'RC',
  consecutivoRecibo: String(config.consecutivoRecibo ?? 1),
  mensajeComprobante: config.mensajeComprobante ?? '',
  leyendasComprobante: config.leyendasComprobante ?? '',
  formatoComprobante: config.formatoComprobante,
  ivaPorDefecto: String(config.ivaPorDefecto),
  stockMinimoPorDefecto: String(config.stockMinimoPorDefecto)
});

/**
 * Pestaña Comprobantes: numeración, pie y leyendas legales del comprobante de venta, formato de impresión,
 * y los valores por defecto de ventas e inventario (IVA y stock mínimo).
 */
function ComprobantesTab({ configuracion, soloLectura, onGuardado, onPendiente }) {
  const toast = useToast();
  const { register, handleSubmit, reset, setError, control, formState: { errors, isDirty, isSubmitting } } = useForm({
    defaultValues: valoresDe(configuracion)
  });

  const [prefijo, consecutivo, mensaje, prefijoRec, consecutivoRec, leyendas] = useWatch({
    control,
    name: ['prefijoComprobante', 'consecutivoComprobante', 'mensajeComprobante', 'prefijoRecibo', 'consecutivoRecibo', 'leyendasComprobante']
  });
  const ejemplo = (p, n, porDefecto) => `${(p || porDefecto).toUpperCase()}-${String(Number(n) || 1).padStart(6, '0')}`;
  const numeroEjemplo = ejemplo(prefijo, consecutivo, 'CV');
  const reciboEjemplo = ejemplo(prefijoRec, consecutivoRec, 'RC');

  const guardar = async (valores) => {
    try {
      const nueva = await actualizarConfiguracion({
        ...valores,
        consecutivoComprobante: Number(valores.consecutivoComprobante),
        consecutivoRecibo: Number(valores.consecutivoRecibo),
        ivaPorDefecto: Number(valores.ivaPorDefecto),
        stockMinimoPorDefecto: Number(valores.stockMinimoPorDefecto)
      });
      reset(valoresDe(nueva));
      onGuardado(nueva);
      toast.exito('Configuración de comprobantes guardada');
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
      <p className="config-seccion__note">
        <Icon nombre="info" tamano={18} />
        <span>El comprobante de venta <strong>no es factura electrónica DIAN</strong> y así lo dice al final. Lleva los datos del negocio, el detalle del IVA y las leyendas de abajo. La numeración queda lista para integrar la DIAN en el futuro.</span>
      </p>

      <section className="config-seccion config-seccion--2">
        <h3 className="config-seccion__title config-seccion__full">Numeración</h3>
        <Input
          etiqueta="Prefijo"
          requerido
          maxLength={10}
          error={errors.prefijoComprobante?.message}
          {...register('prefijoComprobante', {
            required: 'El prefijo es obligatorio',
            pattern: { value: /^[A-Za-z0-9-]{1,10}$/, message: 'De 1 a 10 letras, números o guion (sin espacios)' }
          })}
        />
        <Input
          etiqueta="Siguiente número"
          requerido
          type="number"
          min={1}
          ayuda="El próximo comprobante usará este número"
          error={errors.consecutivoComprobante?.message}
          {...register('consecutivoComprobante', {
            required: 'El consecutivo es obligatorio',
            min: { value: 1, message: 'Debe ser 1 o más' },
            validate: (v) => Number.isInteger(Number(v)) || 'Debe ser un número entero'
          })}
        />
        <div className="comprobantes-tab__numero config-seccion__full" aria-live="polite">
          <span>Así se verá el próximo comprobante</span>
          <strong className="tabular">{numeroEjemplo}</strong>
        </div>
      </section>

      <section className="config-seccion config-seccion--2">
        <h3 className="config-seccion__title config-seccion__full">Recibos de abono (cartera)</h3>
        <Input
          etiqueta="Prefijo del recibo"
          requerido
          maxLength={10}
          error={errors.prefijoRecibo?.message}
          {...register('prefijoRecibo', {
            required: 'El prefijo es obligatorio',
            pattern: { value: /^[A-Za-z0-9-]{1,10}$/, message: 'De 1 a 10 letras, números o guion (sin espacios)' }
          })}
        />
        <Input
          etiqueta="Siguiente número de recibo"
          requerido
          type="number"
          min={1}
          ayuda="El próximo abono de un cliente usará este número"
          error={errors.consecutivoRecibo?.message}
          {...register('consecutivoRecibo', {
            required: 'El consecutivo es obligatorio',
            min: { value: 1, message: 'Debe ser 1 o más' },
            validate: (v) => Number.isInteger(Number(v)) || 'Debe ser un número entero'
          })}
        />
        <div className="comprobantes-tab__numero config-seccion__full" aria-live="polite">
          <span>Así se verá el próximo recibo</span>
          <strong className="tabular">{reciboEjemplo}</strong>
        </div>
      </section>

      <section className="config-seccion">
        <h3 className="config-seccion__title">Pie del comprobante</h3>
        <Textarea
          etiqueta="Mensaje"
          filas={3}
          maxLength={MAX_MENSAJE}
          ayuda={`${(mensaje || '').length} de ${MAX_MENSAJE} caracteres`}
          error={errors.mensajeComprobante?.message}
          {...register('mensajeComprobante', { maxLength: { value: MAX_MENSAJE, message: `Máximo ${MAX_MENSAJE} caracteres` } })}
        />
        <Textarea
          etiqueta="Leyendas legales"
          filas={4}
          maxLength={MAX_LEYENDAS}
          placeholder="No somos agentes retenedores de IVA."
          ayuda={`Una por renglón; salen en letra pequeña al final. ${(leyendas || '').length} de ${MAX_LEYENDAS} caracteres`}
          error={errors.leyendasComprobante?.message}
          {...register('leyendasComprobante', { maxLength: { value: MAX_LEYENDAS, message: `Máximo ${MAX_LEYENDAS} caracteres` } })}
        />
      </section>

      <section className="config-seccion">
        <h3 className="config-seccion__title">Formato de impresión por defecto</h3>
        <div className="comprobantes-tab__formatos">
          <OptionCard value="tirilla" titulo="Tirilla 80 mm" descripcion="Impresora POS de mostrador" {...register('formatoComprobante')}>
            <span className="comprobantes-tab__dibujo comprobantes-tab__dibujo--tirilla" aria-hidden="true">
              <span /><span /><span /><span />
            </span>
          </OptionCard>
          <OptionCard value="carta" titulo="Carta" descripcion="Impresora normal u hoja PDF" {...register('formatoComprobante')}>
            <span className="comprobantes-tab__dibujo comprobantes-tab__dibujo--carta" aria-hidden="true">
              <span /><span /><span /><span />
            </span>
          </OptionCard>
        </div>
      </section>

      <section className="config-seccion config-seccion--2">
        <h3 className="config-seccion__title config-seccion__full">Ventas e inventario</h3>
        <Input
          etiqueta="IVA por defecto"
          type="number"
          step="0.01"
          sufijo="%"
          ayuda="Se propone al crear productos. En Colombia suele ser 0 % o 19 %"
          error={errors.ivaPorDefecto?.message}
          {...register('ivaPorDefecto', {
            required: 'El IVA es obligatorio (puede ser 0)',
            min: { value: 0, message: 'Debe estar entre 0 y 100' },
            max: { value: 100, message: 'Debe estar entre 0 y 100' }
          })}
        />
        <Input
          etiqueta="Stock mínimo por defecto"
          type="number"
          sufijo="und"
          ayuda="Por debajo de esto el producto se marca con stock bajo"
          error={errors.stockMinimoPorDefecto?.message}
          {...register('stockMinimoPorDefecto', {
            required: 'El stock mínimo es obligatorio (puede ser 0)',
            min: { value: 0, message: 'Debe ser 0 o más' },
            validate: (v) => Number.isInteger(Number(v)) || 'Debe ser un número entero'
          })}
        />
      </section>
    </TabFormulario>
  );
}

export default ComprobantesTab;
