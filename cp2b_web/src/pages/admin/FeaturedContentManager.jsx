import { useState, useEffect } from 'react';
import { Form, Button, Alert, Spinner, Card, Row, Col } from 'react-bootstrap';
import { fetchNews, fetchProjects, fetchMicroscopia, fetchOpportunities, fetchBoletins, fetchPodcastEpisodes, fetchEvents, fetchFeaturedContent, updateFeaturedContent } from '../../services/api';
import { featuredBadgeProps } from '../../utils/featuredBadge';

// Boletim e podcast não têm slug — a listagem do admin e a gravação usam o id.
const identifierOf = (item) => (item.slug ?? String(item.id));

// Badge que /api/featured sintetiza para as tabelas sem badge
// (backend/src/routes/featured.js). Repetido aqui só para o preview.
const SYNTHETIC_BADGES = {
  event: { label: 'Evento', color: '#00573A' },
  boletim: { label: 'Boletim', color: '#1E3E4C' },
  podcast: { label: 'Podcast', color: '#5CA032' },
};

// Evento não tem date_display: mostra o dia do start_date, como a home.
const formatEventDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
};

const optionLabel = (item) => {
  const date = item.date_display || formatEventDate(item.start_date);
  return date ? `${item.title_pt} (${date})` : item.title_pt;
};

const FeaturedContentManager = () => {
  const [allNews, setAllNews] = useState([]);
  const [allProjects, setAllProjects] = useState([]);
  const [allMicroscopia, setAllMicroscopia] = useState([]);
  const [allOpportunities, setAllOpportunities] = useState([]);
  const [allBoletins, setAllBoletins] = useState([]);
  const [allPodcast, setAllPodcast] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [currentFeatured, setCurrentFeatured] = useState({ A: null, B: null, C: null });

  // Each position has type and slug
  const [positionA, setPositionA] = useState({ type: '', slug: '' });
  const [positionB, setPositionB] = useState({ type: '', slug: '' });
  const [positionC, setPositionC] = useState({ type: '', slug: '' });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [newsData, projectsData, microscopiaData, opportunitiesData, boletinsData, podcastData, eventsData, featuredData] = await Promise.all([
        fetchNews(),
        fetchProjects(),
        fetchMicroscopia(),
        fetchOpportunities(),
        fetchBoletins(),
        fetchPodcastEpisodes(),
        fetchEvents(),
        fetchFeaturedContent()
      ]);

      setAllNews(newsData || []);
      setAllProjects(projectsData || []);
      setAllMicroscopia(microscopiaData || []);
      setAllOpportunities(opportunitiesData || []);
      setAllBoletins(boletinsData || []);
      setAllPodcast(podcastData || []);
      setAllEvents(eventsData || []);
      setCurrentFeatured(featuredData);

      // Set dropdown values to current selections
      if (featuredData.A) {
        setPositionA({ type: featuredData.A.content_type, slug: featuredData.A.slug });
      } else {
        setPositionA({ type: '', slug: '' });
      }

      if (featuredData.B) {
        setPositionB({ type: featuredData.B.content_type, slug: featuredData.B.slug });
      } else {
        setPositionB({ type: '', slug: '' });
      }

      if (featuredData.C) {
        setPositionC({ type: featuredData.C.content_type, slug: featuredData.C.slug });
      } else {
        setPositionC({ type: '', slug: '' });
      }
    } catch (error) {
      setMessage({ type: 'danger', text: 'Erro ao carregar conteúdo' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    // Validation: Ensure no duplicates (same type + same slug)
    const selections = [];
    if (positionA.slug) selections.push(`${positionA.type}:${positionA.slug}`);
    if (positionB.slug) selections.push(`${positionB.type}:${positionB.slug}`);
    if (positionC.slug) selections.push(`${positionC.type}:${positionC.slug}`);

    if (selections.length !== new Set(selections).size) {
      setMessage({ type: 'warning', text: 'Não é possível selecionar o mesmo conteúdo em múltiplas posições' });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      await updateFeaturedContent(
        positionA.slug ? positionA : null,
        positionB.slug ? positionB : null,
        positionC.slug ? positionC : null
      );

      setMessage({ type: 'success', text: 'Destaques atualizados com sucesso!' });
      await loadData();
    } catch (error) {
      setMessage({ type: 'danger', text: 'Erro ao salvar. Tente novamente.' });
    } finally {
      setSaving(false);
    }
  };

  // 'project' é o tipo antigo da seção que hoje se chama Entrevistas — o valor
  // continua o mesmo no banco e na rota; só o rótulo acompanha o site.
  const typeLabels = {
    news: 'Notícia',
    project: 'Entrevista',
    microscopio: 'Microscópio',
    opportunity: 'Oportunidade',
    boletim: 'Boletim',
    podcast: 'Podcast',
    event: 'Evento',
  };

  const itemsByType = {
    news: allNews,
    project: allProjects,
    microscopio: allMicroscopia,
    opportunity: allOpportunities,
    boletim: allBoletins,
    podcast: allPodcast,
    event: allEvents,
  };

  const renderPositionSelector = (position, setPosition, label, currentItem) => {
    const items = itemsByType[position.type] || [];

    return (
      <Card className="mb-3">
        <Card.Body>
          <Form.Label><strong>{label}</strong></Form.Label>

          <Row>
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>Tipo de Conteúdo</Form.Label>
                <Form.Select
                  value={position.type}
                  onChange={(e) => setPosition({ type: e.target.value, slug: '' })}
                >
                  <option value="">-- Selecione --</option>
                  {Object.entries(typeLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={8}>
              {position.type && (
                <Form.Group className="mb-3">
                  <Form.Label>Selecionar {typeLabels[position.type]}</Form.Label>
                  <Form.Select
                    value={position.slug}
                    onChange={(e) => setPosition({ ...position, slug: e.target.value })}
                  >
                    <option value="">-- Nenhum --</option>
                    {items.map((item) => (
                      <option key={identifierOf(item)} value={identifierOf(item)}>
                        {optionLabel(item)}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              )}
            </Col>
          </Row>

          {currentItem && (
            <Form.Text className="text-muted">
              <strong>Atual:</strong> {typeLabels[currentItem.content_type] || currentItem.content_type} - {currentItem.title_pt}
            </Form.Text>
          )}
        </Card.Body>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="text-center p-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <div className="container-fluid p-4">
      <h2 className="mb-4">Gerenciar Destaques na Home</h2>

      {message && (
        <Alert variant={message.type} dismissible onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      <Card className="mb-4">
        <Card.Body>
          <Card.Title>Selecione o conteúdo para cada posição</Card.Title>
          <Card.Text className="text-muted mb-4">
            Escolha o conteúdo de cada posição: notícia, entrevista, microscópio,
            oportunidade, boletim, podcast ou evento. A Posição A é a maior (lado
            esquerdo), e B/C são menores (lado direito, topo/base). Boletim e podcast
            levam à listagem, porque não têm página própria.
          </Card.Text>

          <Form onSubmit={handleSave}>
            {renderPositionSelector(
              positionA,
              setPositionA,
              'Posição A (Principal - Esquerda)',
              currentFeatured.A
            )}

            {renderPositionSelector(
              positionB,
              setPositionB,
              'Posição B (Secundária - Topo Direito)',
              currentFeatured.B
            )}

            {renderPositionSelector(
              positionC,
              setPositionC,
              'Posição C (Secundária - Base Direito)',
              currentFeatured.C
            )}

            <div className="d-flex gap-2">
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Salvando...
                  </>
                ) : (
                  'Salvar Destaques'
                )}
              </Button>
              <Button variant="outline-secondary" onClick={loadData} disabled={saving}>
                Cancelar
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>

      {/* Visual preview — mirrors FeaturedContent.jsx layout */}
      <Card>
        <Card.Body>
          <Card.Title>Pré-visualização</Card.Title>
          <Card.Text className="text-muted small mb-3">
            Representação aproximada do layout na página inicial.
          </Card.Text>
          {(() => {
            // As listas vêm das rotas de cada seção, cruas: evento, boletim e
            // podcast não têm badge nem date_display, e o boletim guarda a capa
            // em cover_image. Aqui elas ganham a mesma forma que /api/featured
            // devolve, para o preview bater com a home.
            const findItem = (pos) => {
              if (!pos.slug) return null;
              const raw = (itemsByType[pos.type] || []).find((i) => identifierOf(i) === pos.slug);
              if (!raw) return null;
              const synthetic = SYNTHETIC_BADGES[pos.type];
              return {
                ...raw,
                image: raw.image || raw.cover_image,
                badge: raw.badge ?? synthetic?.label,
                badge_color: raw.badge_color ?? synthetic?.color,
                date_display: raw.date_display ?? formatEventDate(raw.start_date),
              };
            };

            const overlayStyle = {
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.1) 60%)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              padding: '12px',
            };

            const emptyStyle = {
              background: '#dee2e6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#adb5bd',
              fontSize: '0.8rem',
              fontStyle: 'italic',
            };

            const cardBase = (item) => ({
              flex: 1,
              position: 'relative',
              borderRadius: '6px',
              overflow: 'hidden',
              backgroundImage: item?.image ? `url(${item.image})` : 'none',
              backgroundSize: 'cover',
              backgroundPosition: item?.image_position || '50% 50%',
              ...(item?.image ? {} : emptyStyle),
            });

            const renderPreviewCard = (item, letter, large = false) => {
              const badge = item ? featuredBadgeProps(item.badge_color) : null;
              return (
                <div style={cardBase(item)}>
                  {item?.image ? (
                    <div style={overlayStyle}>
                      {item.badge && (
                        <span
                          className={`badge ${badge.bg ? `bg-${badge.bg}` : ''} mb-1`}
                          style={{ alignSelf: 'flex-start', fontSize: '0.65rem', ...badge.style }}
                        >
                          {item.badge}
                        </span>
                      )}
                      <div style={{ color: '#fff', fontWeight: '600', fontSize: large ? '0.85rem' : '0.8rem', lineHeight: '1.3' }}>
                        {item.title_pt}
                      </div>
                      {item.date_display && (
                        <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: large ? '0.7rem' : '0.65rem', marginTop: large ? '4px' : '3px' }}>
                          {item.date_display}
                        </div>
                      )}
                    </div>
                  ) : (
                    <span>{item ? `${item.title_pt} (sem imagem)` : `Posição ${letter} vazia`}</span>
                  )}
                </div>
              );
            };

            return (
              <div style={{ display: 'flex', gap: '6px', height: '320px' }}>
                {/* Card A — portrait, left half */}
                {renderPreviewCard(findItem(positionA), 'A', true)}

                {/* Right half — Cards B and C stacked */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {renderPreviewCard(findItem(positionB), 'B')}
                  {renderPreviewCard(findItem(positionC), 'C')}
                </div>
              </div>
            );
          })()}
        </Card.Body>
      </Card>
    </div>
  );
};

export default FeaturedContentManager;
