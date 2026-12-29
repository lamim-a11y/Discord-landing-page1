import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/global.css';
import './styles/banner-footer.css';

const container = document.getElementById('root');
createRoot(container).render(<App />);
