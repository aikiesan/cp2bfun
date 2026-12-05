// Contas de TRL compartilhadas entre /solucoes (régua, ficha, TrlMatcher) e
// /eixos (AxisExplorer). Ficam fora de LabInfrastructure.jsx para que /eixos
// não carregue o componente, o CSS e o catálogo de serviços só por elas.

// Um nível está na faixa quando cai entre o mínimo e o máximo; a extensão
// (ex.: CP2b Lab tangenciando 5, PPBIOEN condicional até 6) é à parte.
export const inTrlRange = (n, trl) => Boolean(trl) && n >= trl.min && n <= trl.max;
export const inTrlExtension = (n, trl) => Boolean(trl?.extension && trl.extension.level === n);

const EXTENSION_CAPTION = {
  pt: (ext) => (ext.kind === 'tangent' ? `tangencia ${ext.level}` : `${ext.level} condicional`),
  en: (ext) => (ext.kind === 'tangent' ? `touches ${ext.level}` : `${ext.level} conditional`),
};

export const extensionCaption = (ext, language = 'pt') => (EXTENSION_CAPTION[language] || EXTENSION_CAPTION.pt)(ext);

// "TRL 3–4 (tangencia 5)" — rótulo curto usado nas linhas e cartões.
export const formatTrlTag = (trl, language = 'pt') => {
  if (!trl) return null;
  const base = `TRL ${trl.min}–${trl.max}`;
  return trl.extension ? `${base} (${extensionCaption(trl.extension, language)})` : base;
};
