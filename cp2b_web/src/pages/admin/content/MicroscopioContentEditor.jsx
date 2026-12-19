import ContentEditorBase from '../ContentEditorBase';

const MicroscopioContentEditor = () => {
  const fields = [
    {
      key: 'page_description',
      label: 'Descrição da Página',
      type: 'textarea',
      rows: 6,
      required: true,
      helpText: 'Cada quebra de linha (Enter) vira um parágrafo separado no site.',
    },
  ];

  return (
    <ContentEditorBase
      pageKey="microscopio"
      pageLabel="Coluna Microscópio"
      fields={fields}
    />
  );
};

export default MicroscopioContentEditor;
