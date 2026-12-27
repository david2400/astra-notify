/**
 * Administración Email — Plantillas
 */
export * from './models/plantilla.interface';
export * from './schemas/plantilla.schema';
export { variablesDe, variablesDePlantilla, aplicarVariables } from './utils/variables';
export { PlantillaEmailManager } from './components/plantilla-manager';
export { PlantillaEmailPreview } from './components/plantilla-preview';
export { VistaHtml } from './components/vista-html';
export { VersionesPlantilla } from './components/versiones-plantilla';
export { AprobacionBadge, VersionResumen } from './components/aprobacion-badge';
