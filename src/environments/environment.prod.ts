const baseUrl = window.location.origin + window.location.pathname.split('/angular')[0];

export const environment = {
  production: false,
  apiUrl: `${baseUrl}/api`,
  exportarUrl: `${baseUrl}/exportar-pdf`
};