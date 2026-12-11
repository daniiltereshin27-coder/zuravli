import {createRoot, hydrateRoot} from 'react-dom/client';
import {App, applyPage} from './App';

applyPage();
document.documentElement.classList.add('arc-page', 'interactive');
history.scrollRestoration = 'manual';
const root = document.getElementById('root')!;
if (root.hasChildNodes()) hydrateRoot(root, <App/>);
else createRoot(root).render(<App/>);
