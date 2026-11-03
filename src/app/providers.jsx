import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import { AuthProvider } from '../context/AuthContext';
import { NegocioProvider } from '../context/NegocioContext';

// Proveedores globales de la app. AuthProvider va dentro de ToastProvider porque avisa con toasts.
function Providers({ children }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <NegocioProvider>
          <AuthProvider>{children}</AuthProvider>
        </NegocioProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default Providers;
