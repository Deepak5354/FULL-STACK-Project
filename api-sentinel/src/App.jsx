import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from './hooks/useAppContext';
import AppRoutes from './routes/AppRoutes';
import ToastContainer from './components/common/Toast';

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
        <ToastContainer />
      </AppProvider>
    </BrowserRouter>
  );
}
