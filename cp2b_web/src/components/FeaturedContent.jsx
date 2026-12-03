import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Badge, Container } from 'react-bootstrap';
import { useLanguage } from '../context/LanguageContext';
import { featuredBadgeProps } from '../utils/featuredBadge';

const FeaturedContent = ({ itemA, itemB, itemC }) => {
  const { language } = useLanguage();

  const renderHeadline = (item, size = 'large') => {
    if (!item) {
      return (
        <div className={`featured-headline featured-headline-${size} featured-headline-empty`}>
          <div className="featured-headline-content">
            <p className="text-muted">
              {language === 'pt' ? 'Nenhum conteúdo em destaque' : 'No featured content'}
            </p>
          </div>
        </div>
      );
    }

    const title = language === 'pt' ? item.title_pt : item.title_en || item.title_pt;
    const description = language === 'pt' ? item.description_pt : item.description_en || item.description_pt;

    // Destino do clique por tipo de conteúdo.
    //
    // Boletim e podcast levam à listagem, não a uma página de detalhe: o
    // conteúdo deles vive no PDF e no Spotify, e não há artigo no site para
    // onde apontar. Por isso o `slug` dessas duas carrega o id, que a rota usa
    // só para gravar a posição.
    const linkPaths = {
      project: `/entrevistas/${item.slug}`,
      microscopio: `/microscopio/${item.slug}`,
      opportunity: `/oportunidades/${item.slug}`,
      event: `/eventos/${item.slug}`,
      boletim: '/boletins',
      podcast: '/podcast',
    };
    const linkPath = linkPaths[item.content_type] || `/noticias/${item.slug}`;

    return (
      <Link to={linkPath} className="text-decoration-none d-block h-100">
        <motion.div
          className={`featured-headline featured-headline-${size}`}
          style={{ backgroundColor: item.image ? undefined : '#2d3748' }}
          transition={{ duration: 0.3 }}
        >
          {item.image && (
            <img
              src={item.image}
              alt=""
              aria-hidden="true"
              className="featured-image-bg"
              style={{ objectPosition: item.image_position || 'center' }}
              loading="eager"
            />
          )}
          {item.image && <div className="featured-headline-overlay" />}
          <div className="featured-headline-content">
            {item.badge && (
              <Badge {...featuredBadgeProps(item.badge_color)} className="mb-2">
                {item.badge}
              </Badge>
            )}
            <h2 className={size === 'large' ? 'display-4' : 'h3'}>{title}</h2>
            {item.date_display && (
              <p className="featured-headline-date text-white-50 mb-2">
                <i className="bi bi-calendar me-2" aria-hidden="true"></i>
                {item.date_display}
              </p>
            )}
            {size === 'large' && description && (
              <p className="featured-headline-excerpt">{description.substring(0, 150)}...</p>
            )}
          </div>
        </motion.div>
      </Link>
    );
  };

  return (
    <section className="featured-news-section">
      {/* Mesmo Container das seções abaixo, para as bordas baterem. */}
      <Container>
      <div className="featured-news-container">
        {/* Left: Headline A (50% width, full height) */}
        <div className="featured-news-main">
          {renderHeadline(itemA, 'large')}
        </div>

        {/* Right: Headlines B and C stacked (50% width, split height) */}
        <div className="featured-news-secondary">
          <div className="featured-news-top">
            {renderHeadline(itemB, 'small')}
          </div>
          <div className="featured-news-bottom">
            {renderHeadline(itemC, 'small')}
          </div>
        </div>
      </div>
      </Container>
    </section>
  );
};

export default FeaturedContent;
