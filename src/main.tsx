import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {ReleaseNotice} from './components/ReleaseNotice';

createRoot(document.getElementById('root')!).render(<><App /><ReleaseNotice /></>);
