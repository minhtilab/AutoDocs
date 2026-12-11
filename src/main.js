import './styles/tokens.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/tables-code.css';
import { createStudioShell } from './core/shell.js';

const root = document.getElementById('app');
if (root) {
  createStudioShell(root);
}
