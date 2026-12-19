import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { fetchMicroscopia, fetchPageContent } from '../services/api';
import { useLocation } from 'react-router-dom';
import { pageSeo } from '../data/content';
import SeoHead from '../components/SeoHead';
import PageHero from '../components/PageHero';
import Metaninho from '../components/Metaninho';

const STATIC_DESCRIPTIONS = {
  pt: 'Um espaço para artigos de opinião e reflexões dos pesquisadores do CP2b.',
  en: 'A space for opinion articles and reflections from CP2b researchers.',
};

// O texto de apresentação vem do painel como um textarea: cada quebra de
// linha é um parágrafo novo. Sem isso ele aparecia como um bloco único.
const toParagraphs = (text) =>
  (text || '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

const Microscopio = () => {
  const { language } = useLanguage();
  const { pathname } = useLocation();
  const seo = pageSeo.microscopio[language] || pageSeo.microscopio.pt;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [description, setDescription] = useState(STATIC_DESCRIPTIONS[language]);

  const labels = {
    pt: {
      tag: 'Microscópio de Ideias',
      title: 'Microscópio de Ideias',
      empty: 'Nenhum artigo disponível no momento.',
      readMore: 'Saiba mais',
      edition: (n) => `Edição ${n}`,
    },
    en: {
      tag: 'Microscópio de Ideias',
      title: 'Microscópio de Ideias',
      empty: 'No articles available at the moment.',
      readMore: 'Read more',
      edition: (n) => `Issue ${n}`,
    },
  }[language];

  useEffect(() => {
    const loadItems = async () => {
      const data = await fetchMicroscopia();
      setItems(data || []);
      setLoading(false);
    };
    loadItems();
  }, []);

  useEffect(() => {
    fetchPageContent('microscopio').then((data) => {
      if (data) {
        const langContent = language === 'pt' ? data.content_pt : data.content_en;
        if (langContent?.page_description) {
          setDescription(langContent.page_description);
        } else {
          setDescription(STATIC_DESCRIPTIONS[language]);
        }
      }
    });
  }, [language]);

  return (
    <>
      <SeoHead title={seo.title} description={seo.description} path={pathname} language={language} />
      <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <PageHero title={labels.title}>
        {toParagraphs(description).map((paragraph, i) => (
          <p key={i} className="page-hero-sub">{paragraph}</p>
        ))}
      </PageHero>
      <Container className="py-4 py-md-5">

        {loading ? (
          <div className="text-center py-4 py-md-5">
            <Spinner animation="border" variant="success" />
          </div>
        ) : items.length === 0 ? (
          <Row className="justify-content-center text-center">
            <Col lg={6}>
              <Metaninho pose="curioso" size={140} />
              <p className="lead text-muted mt-3">{labels.empty}</p>
            </Col>
          </Row>
        ) : (
          <Row className="g-3 g-md-4">
            {items.map((item) => (
              <Col lg={4} md={6} key={item.slug}>
                <Card className="h-100 border-0 shadow-sm">
                  {item.image && (
                    <Card.Img
                      variant="top"
                      src={item.image}
                      style={{ height: '180px', objectFit: 'cover' }}
                    />
                  )}
                  <Card.Body className="d-flex flex-column">
                    {(item.badge || item.edition_number) && (
                      <div className="d-flex flex-wrap gap-2 mb-2">
                        {item.badge && (
                          <Badge bg={item.badge_color || 'success'}>
                            {item.badge}
                          </Badge>
                        )}
                        {item.edition_number && (
                          <Badge bg="light" text="dark" className="border">
                            {labels.edition(item.edition_number)}
                          </Badge>
                        )}
                      </div>
                    )}
                    <Card.Title className="fw-semibold">
                      {language === 'pt' ? item.title_pt : (item.title_en || item.title_pt)}
                    </Card.Title>
                    <Card.Text className="text-muted flex-grow-1" style={{ fontSize: '0.9rem' }}>
                      {language === 'pt' ? item.description_pt : (item.description_en || item.description_pt)}
                    </Card.Text>
                    <div className="d-flex justify-content-between align-items-center mt-3">
                      {item.date_display && (
                        <small className="text-muted">
                          {item.date_display}
                        </small>
                      )}
                      <Link
                        to={`/microscopio/${item.slug}`}
                        className="btn btn-outline-success btn-sm ms-auto"
                      >
                        {labels.readMore}
                      </Link>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </motion.div>
    </>
  );
};

export default Microscopio;
