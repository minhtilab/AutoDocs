import './styles/tokens.css';
import './styles/shell.css';
import './styles/components.css';
import './styles/workspace.css';
import './styles/tables.css';
import { createStudioShell } from './core/shell.js';

const root = document.getElementById('app');
if (root) {
  createStudioShell(root);
}
