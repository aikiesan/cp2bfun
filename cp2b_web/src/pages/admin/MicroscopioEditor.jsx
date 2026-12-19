import { useState, useEffect } from 'react';
import { Container, Form, Button, Row, Col, Alert, Spinner, Card } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { RichTextEditor } from '../../components/admin';
import ImageUploadField from '../../components/ImageUploadField';

const MicroscopioEditor = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(slug);

  const [formData, setFormData] = useState({
    slug: '',
    title_pt: '',
    title_en: '',
    description_pt: '',
    description_en: '',
    content_pt: '',
    content_en: '',
    image: '',
    image_position: '50% 50%',
    badge: '',
    badge_color: 'primary',
    date_display: '',
    published_at: '',
    author: '',
    image_caption_pt: '',
    image_caption_en: '',
    tags: '',
    edition_number: '',
    author_photo: '',
    author_bio_pt: '',
    author_bio_en: '',
    author_lattes: '',
  });
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (isEditing) {
      fetchItem();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const fetchItem = async () => {
    try {
      const response = await api.get(`/microscopio/${slug}`);
      const data = response.data;
      setFormData({
        ...data,
        // Colunas novas vêm null nos artigos antigos; '' mantém os campos controlados.
        edition_number: data.edition_number ?? '',
        author_photo: data.author_photo || '',
        author_bio_pt: data.author_bio_pt || '',
        author_bio_en: data.author_bio_en || '',
        author_lattes: data.author_lattes || '',
        tags: Array.isArray(data.tags) ? data.tags.join(',') : (data.tags || ''),
        published_at: data.published_at ? data.published_at.split('T')[0] : '',
      });
    } catch (err) {
      setError('Erro ao carregar artigo do Microscópio');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === 'title_pt' && !isEditing) {
      const generatedSlug = value
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .substring(0, 50);
      setFormData((prev) => ({ ...prev, slug: generatedSlug }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const payload = {
        ...formData,
        published_at: formData.published_at || null,
      };

      if (isEditing) {
        await api.put(`/microscopio/${slug}`, payload);
      } else {
        await api.post('/microscopio', payload);
      }

      setSuccess(true);
      setTimeout(() => navigate('/admin/microscopio'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao salvar artigo');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" />
      </Container>
    );
  }

  const badgeColors = [
    { value: 'primary', label: 'Azul' },
    { value: 'success', label: 'Verde' },
    { value: 'info', label: 'Ciano' },
    { value: 'warning', label: 'Amarelo' },
    { value: 'danger', label: 'Vermelho' },
    { value: 'secondary', label: 'Cinza' },
  ];

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>{isEditing ? 'Editar Artigo do Microscópio' : 'Novo Artigo do Microscópio'}</h2>
        <Button variant="outline-secondary" onClick={() => navigate('/admin/microscopio')}>
          <i className="bi bi-arrow-left me-2"></i>Voltar
        </Button>
      </div>

      {error && <Alert variant="danger" dismissible onClose={() => setError(null)}>{error}</Alert>}
      {success && <Alert variant="success">Artigo salvo com sucesso!</Alert>}

      <Form onSubmit={handleSubmit}>
        <Row>
          <Col md={8}>
            <Card className="mb-4">
              <Card.Header className="bg-white">
                <h5 className="mb-0">Conteudo em Portugues</h5>
              </Card.Header>
              <Card.Body>
                <Form.Group className="mb-3">
                  <Form.Label>Titulo (PT) *</Form.Label>
                  <Form.Control
                    type="text"
                    name="title_pt"
                    value={formData.title_pt}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Descricao (PT)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="description_pt"
                    value={formData.description_pt}
                    onChange={handleChange}
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Conteudo Completo (PT)</Form.Label>
                  <RichTextEditor
                    value={formData.content_pt}
                    onChange={(value) => setFormData(prev => ({ ...prev, content_pt: value }))}
                    placeholder="Conteudo completo do artigo em portugues..."
                    height="500px"
                  />
                </Form.Group>
              </Card.Body>
            </Card>

            <Card className="mb-4">
              <Card.Header className="bg-white">
                <h5 className="mb-0">Conteudo em Ingles</h5>
              </Card.Header>
              <Card.Body>
                <Form.Group className="mb-3">
                  <Form.Label>Titulo (EN)</Form.Label>
                  <Form.Control
                    type="text"
                    name="title_en"
                    value={formData.title_en}
                    onChange={handleChange}
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Descricao (EN)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="description_en"
                    value={formData.description_en}
                    onChange={handleChange}
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Conteudo Completo (EN)</Form.Label>
                  <RichTextEditor
                    value={formData.content_en}
                    onChange={(value) => setFormData(prev => ({ ...prev, content_en: value }))}
                    placeholder="Full article content in English..."
                    height="500px"
                  />
                </Form.Group>
              </Card.Body>
            </Card>
          </Col>

          <Col md={4}>
            <Card className="mb-4">
              <Card.Header className="bg-white">
                <h5 className="mb-0">Configuracoes</h5>
              </Card.Header>
              <Card.Body>
                <Form.Group className="mb-3">
                  <Form.Label>Slug (URL) *</Form.Label>
                  <Form.Control
                    type="text"
                    name="slug"
                    value={formData.slug}
                    onChange={handleChange}
                    required
                    disabled={isEditing}
                  />
                  <Form.Text className="text-muted">
                    Ex: /microscopio/{formData.slug || 'meu-artigo'}
                  </Form.Text>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Data de Exibicao</Form.Label>
                  <Form.Control
                    type="text"
                    name="date_display"
                    value={formData.date_display}
                    onChange={handleChange}
                    placeholder="Ex: 18 DEZ 2025"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Data de Publicacao</Form.Label>
                  <Form.Control
                    type="date"
                    name="published_at"
                    value={formData.published_at}
                    onChange={handleChange}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Etiqueta de tipo</Form.Label>
                  <Form.Control
                    type="text"
                    name="badge"
                    value={formData.badge}
                    onChange={handleChange}
                    placeholder="Ex: Artigo de Opinião"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Etiqueta de edição</Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    name="edition_number"
                    value={formData.edition_number}
                    onChange={handleChange}
                    placeholder="Ex: 2"
                  />
                  <Form.Text className="text-muted">
                    Só o número: o site mostra “Edição 2” (e “Issue 2” em inglês). Deixe vazio para não mostrar.
                  </Form.Text>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Cor do Badge</Form.Label>
                  <Form.Select
                    name="badge_color"
                    value={formData.badge_color}
                    onChange={handleChange}
                  >
                    {badgeColors.map((color) => (
                      <option key={color.value} value={color.value}>
                        {color.label}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Tags</Form.Label>
                  <Form.Control
                    type="text"
                    name="tags"
                    value={formData.tags}
                    onChange={handleChange}
                    placeholder="Ex: biogás,energia,pesquisa"
                  />
                  <Form.Text className="text-muted">Separe as tags por virgula</Form.Text>
                </Form.Group>
              </Card.Body>
            </Card>

            <Card className="mb-4">
              <Card.Header className="bg-white">
                <h5 className="mb-0">Imagem</h5>
              </Card.Header>
              <Card.Body>
                <ImageUploadField
                  label="Imagem de Capa"
                  value={formData.image}
                  onChange={(url) => setFormData(prev => ({ ...prev, image: url }))}
                  helperText="JPEG, PNG ou WebP · max. 5MB"
                  positionValue={formData.image_position}
                  onPositionChange={(pos) => setFormData(prev => ({ ...prev, image_position: pos }))}
                />

                <Form.Group className="mt-3 mb-2">
                  <Form.Label>Legenda da imagem (PT)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    name="image_caption_pt"
                    value={formData.image_caption_pt}
                    onChange={handleChange}
                    placeholder="Credito / Fonte da imagem em portugues"
                  />
                </Form.Group>

                <Form.Group className="mb-0">
                  <Form.Label>Legenda da imagem (EN)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    name="image_caption_en"
                    value={formData.image_caption_en}
                    onChange={handleChange}
                    placeholder="Image credit / source in English"
                  />
                </Form.Group>
              </Card.Body>
            </Card>

            <Card className="mb-4">
              <Card.Header className="bg-white">
                <h5 className="mb-0">Sobre o autor</h5>
              </Card.Header>
              <Card.Body>
                <Form.Text className="text-muted d-block mb-3">
                  Aparece num box no fim do artigo, fora do texto. Se foto, minibio e Lattes ficarem todos vazios, o box não aparece.
                </Form.Text>

                <Form.Group className="mb-3">
                  <Form.Label>Nome do autor</Form.Label>
                  <Form.Control
                    type="text"
                    name="author"
                    value={formData.author}
                    onChange={handleChange}
                    placeholder="Ex: Joao Silva"
                  />
                </Form.Group>

                <ImageUploadField
                  label="Foto do autor"
                  value={formData.author_photo}
                  onChange={(url) => setFormData(prev => ({ ...prev, author_photo: url }))}
                  helperText="Foto de rosto, quadrada de preferência · JPEG, PNG ou WebP · max. 5MB"
                />

                <Form.Group className="mt-3 mb-3">
                  <Form.Label>Minibio (PT)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="author_bio_pt"
                    value={formData.author_bio_pt}
                    onChange={handleChange}
                    placeholder="Duas ou três linhas sobre o autor"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Minibio (EN)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="author_bio_en"
                    value={formData.author_bio_en}
                    onChange={handleChange}
                    placeholder="Short bio in English (optional; falls back to PT)"
                  />
                </Form.Group>

                <Form.Group className="mb-0">
                  <Form.Label>Link do Lattes</Form.Label>
                  <Form.Control
                    type="url"
                    name="author_lattes"
                    value={formData.author_lattes}
                    onChange={handleChange}
                    placeholder="http://lattes.cnpq.br/0000000000000000"
                  />
                </Form.Group>
              </Card.Body>
            </Card>

            <div className="d-grid">
              {/* Desabilitado também depois do sucesso: durante a espera do
                  redirecionamento um segundo clique criava uma duplicata. */}
              <Button type="submit" variant="primary" size="lg" disabled={saving || success}>
                {saving ? (
                  <>
                    <Spinner size="sm" className="me-2" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-circle me-2"></i>
                    {isEditing ? 'Atualizar Artigo' : 'Criar Artigo'}
                  </>
                )}
              </Button>
            </div>
          </Col>
        </Row>
      </Form>
    </Container>
  );
};

export default MicroscopioEditor;
