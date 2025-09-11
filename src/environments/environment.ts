// const baseUrl = window.location.origin + window.location.pathname.split('/angular')[0];
const baseUrl = "http://localhost/docgen";

export const environment = {
  production: false,
  apiUrl: `${baseUrl}/api`,
  exportarUrl: `${baseUrl}/exportar-pdf`
};