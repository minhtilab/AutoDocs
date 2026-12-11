import './styles/tokens.css';
import './styles/shell.css';
import './styles/components.css';
import './styles/workspace.css';
import './styles/tables.css';
import './styles/landing-nav.css';
import './styles/landing-hero.css';
import './styles/landing-bento.css';
import { detectGeoIpLanguage } from './core/i18n.js';
import { createStudioShell } from './core/shell.js';

const root = document.getElementById('app');
if (root) {
  createStudioShell(root);
  detectGeoIpLanguage();
}
