import { Container, Row, Col } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { pageSeo } from '../data/content';
import { workshop2026, workshop2026Content, workshop2026EventSummary } from '../data/workshop2026';
import { axisTheme } from '../utils/axisTheme';
import { safeHref } from '../utils/safeUrl';
import { getEventCountdown, COUNTDOWN_LABELS } from '../utils/eventCountdown';
import SeoHead from '../components/SeoHead';
import PageHero from '../components/PageHero';
import EventCountdown from '../components/EventCountdown';
import './Workshop2026.css';

const SITE = 'https://cp2b.unicamp.br';

// Eixo 0 (Planejamento e Gestão) não tem tema em utils/axisTheme: usa o
// Azul Petróleo da marca com a bússola.
const themeFor = (axisId) =>
  axisId === '0' ? { color: 'var(--cp2b-azul-petroleo)', icon: 'bi-compass' } : axisTheme(axisId);

const KIND_ICONS = {
  break: 'bi-cup-hot',
  lunch: 'bi-egg-fried',
  session: 'bi-people',
  workshop: 'bi-pencil-square',
  closing: 'bi-flag',
};

// Uma linha da programação: horário à esquerda; à direita o selo (eixo ou
// tipo de atividade), o título e os detalhes. A Oficina de Cursos ganha
// destaque e as suas subetapas.
const ScheduleItem = ({ item, t }) => {
  const isAxis = item.kind === 'axis';
  const theme = isAxis ? themeFor(item.axisId) : null;
  return (
    <li
      className={`ws-item ws-item--${item.kind}`}
      style={theme ? { '--ws-accent': theme.color } : undefined}
    >
      <span className="ws-item__time">{item.time}</span>
      <div className="ws-item__body">
        <div className="ws-item__head">
          {isAxis ? (
            <span className="ws-chip ws-chip--axis">
              <i className={`bi ${theme.icon}`} aria-hidden="true" />
              {t.axisLabel} {item.axisId}
            </span>
          ) : (
            <span className={`ws-chip ws-chip--${item.kind}`}>
              <i className={`bi ${KIND_ICONS[item.kind]}`} aria-hidden="true" />
              {item.tag || t.kindLabels[item.kind]}
            </span>
          )}
          <span className="ws-item__title">{item.title}</span>
        </div>
        {item.detail && <p className="ws-item__detail">{item.detail}</p>}
        {item.highlight && (
          <p className="ws-item__highlight">
            <i className="bi bi-star-fill" aria-hidden="true" />
            {item.highlight}
          </p>
        )}
        {item.bullets && (
          <ul className="ws-item__bullets">
            {item.bullets.map((b) => <li key={b}>{b}</li>)}
          </ul>
        )}
        {item.steps && (
          <ol className="ws-item__steps">
            {item.steps.map((s) => (
              <li key={s.time}>
                <span className="ws-item__step-time">{s.time}</span>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </li>
  );
};

// Cartão de um arquivo para download (o mesmo desenho de /capacitacao).
const DownloadCard = ({ id, icon, iconClass, copy, file, children }) => (
  <article className="ws-download" aria-labelledby={`${id}-title`}>
    <span className={`ws-download__file ${iconClass}`} aria-hidden="true">
      <i className={`bi ${icon}`} />
    </span>
    <span className="ws-download__kicker">{copy.kicker}</span>
    <h3 id={`${id}-title`} className="ws-download__title">{copy.title}</h3>
    <ul id={`${id}-meta`} className="ws-download__meta">
      {copy.meta.map((m) => <li key={m}>{m}</li>)}
    </ul>
    {copy.languageNote && <p className="ws-download__note">{copy.languageNote}</p>}
    <a
      className="ws-btn ws-btn--primary ws-download__button"
      href={file.href}
      download={file.fileName}
      aria-describedby={`${id}-meta`}
    >
      <i className="bi bi-download" aria-hidden="true" />
      {copy.button}
    </a>
    {children}
  </article>
);

const Workshop2026 = () => {
  const { language } = useLanguage();
  const { pathname } = useLocation();
  const t = workshop2026Content[language] || workshop2026Content.pt;
  const seo = pageSeo.workshop2026[language] || pageSeo.workshop2026.pt;

  const now = new Date();
  const isUpcoming = new Date(workshop2026.endDate) >= now;
  const countdown = getEventCountdown(workshop2026.startDate, workshop2026.endDate, now);
  const registerHref = safeHref(workshop2026.registrationUrl);
  const mailto = `mailto:${workshop2026.contactEmail}?subject=${encodeURIComponent(workshop2026Content.pt.seoName)}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Event',
        name: workshop2026Content.pt.seoName,
        description: seo.description,
        startDate: workshop2026.startDate,
        endDate: workshop2026.endDate,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        image: `${SITE}${workshop2026.coverImage}`,
        url: `${SITE}${workshop2026.route}`,
        location: {
          '@type': 'Place',
          name: workshop2026.venue.name,
          address: {
            '@type': 'PostalAddress',
            streetAddress: workshop2026EventSummary.street_address,
            addressLocality: 'Campinas',
            addressRegion: 'SP',
            postalCode: workshop2026.venue.postalCode,
            addressCountry: 'BR',
          },
        },
        organizer: {
          '@type': 'Organization',
          name: 'CP2b - Centro Paulista de Estudos em Biogás e Bioprodutos',
          url: SITE,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Eventos', item: `${SITE}/eventos` },
          { '@type': 'ListItem', position: 3, name: workshop2026Content.pt.seoName, item: `${SITE}${workshop2026.route}` },
        ],
      },
    ],
  };

  const a = t.aside;

  return (
    <>
      <SeoHead
        title={seo.title}
        description={seo.description}
        path={pathname}
        image={workshop2026.coverImage}
        language={language}
        jsonLd={jsonLd}
      />

      <PageHero
        eyebrow={
          <Link to="/eventos" className="ws-crumb">
            <i className="bi bi-arrow-left" aria-hidden="true" /> {t.hero.back}
          </Link>
        }
        title={t.hero.title}
        subtitle={t.hero.subtitle}
      >
        <ul className="ws-badges">
          {t.hero.badges.map((b, i) => (
            <li key={b} className={i === 0 ? 'ws-badge ws-badge--internal' : 'ws-badge'}>
              {i === 0 && <i className="bi bi-lock" aria-hidden="true" />}
              {b}
            </li>
          ))}
        </ul>
        <div className="ws-hero__actions">
          {isUpcoming && registerHref && (
            <a className="ws-btn ws-btn--primary" href={registerHref} target="_blank" rel="noopener noreferrer">
              <i className="bi bi-pencil-square" aria-hidden="true" />
              {t.hero.registerCta}
              <span className="visually-hidden"> {a.newTab}</span>
            </a>
          )}
          <a className="ws-hero__link" href="#programacao">
            {t.hero.scheduleCta} <i className="bi bi-arrow-down" aria-hidden="true" />
          </a>
          <a className="ws-hero__link" href="#templates">
            {t.hero.templatesCta} <i className="bi bi-arrow-down" aria-hidden="true" />
          </a>
        </div>
      </PageHero>

      <Container className="ws py-4 py-md-5">
        <Row className="g-4 g-lg-5">
          {/* No celular o resumo vem primeiro, com a inscrição à mão; a partir
              do desktop ele vai para a coluna da direita e acompanha a rolagem. */}
          <Col lg={4} className="order-first order-lg-last">
            <aside className="ws-aside" aria-labelledby="ws-aside-title">
              <h2 id="ws-aside-title" className="ws-aside__title">{a.title}</h2>
              <dl className="ws-aside__facts">
                <div>
                  <dt>{a.dateLabel}</dt>
                  <dd>
                    {a.date}
                    {countdown && <EventCountdown countdown={countdown} labels={COUNTDOWN_LABELS[language]} />}
                  </dd>
                </div>
                <div>
                  <dt>{a.timeLabel}</dt>
                  <dd>{a.time}</dd>
                </div>
                <div>
                  <dt>{a.formatLabel}</dt>
                  <dd>{a.format}</dd>
                </div>
                <div>
                  <dt>{a.audienceLabel}</dt>
                  <dd>{a.audience}</dd>
                </div>
                <div>
                  <dt>{a.venueLabel}</dt>
                  <dd>
                    <address className="mb-0">
                      {workshop2026.venue.name}
                      <span className="ws-aside__street">
                        {workshop2026.venue.street}, {workshop2026.venue.city}
                      </span>
                    </address>
                    <a className="ws-aside__map" href={safeHref(workshop2026.mapsUrl)} target="_blank" rel="noopener noreferrer">
                      <i className="bi bi-geo-alt" aria-hidden="true" />
                      {a.map}
                      <span className="visually-hidden"> {a.newTab}</span>
                    </a>
                  </dd>
                </div>
                <div>
                  <dt>{a.organizerLabel}</dt>
                  <dd>{a.organizer}</dd>
                </div>
              </dl>
              {isUpcoming && registerHref && (
                <a className="ws-btn ws-btn--primary w-100" href={registerHref} target="_blank" rel="noopener noreferrer">
                  <i className="bi bi-pencil-square" aria-hidden="true" />
                  {a.register}
                  <span className="visually-hidden"> {a.newTab}</span>
                </a>
              )}
              {isUpcoming && (
                <a
                  className="ws-btn ws-btn--ghost w-100 mt-2"
                  href={safeHref(workshop2026.googleCalendarUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="bi bi-calendar-plus" aria-hidden="true" />
                  {a.calendar}
                  <span className="visually-hidden"> {a.newTab}</span>
                </a>
              )}
            </aside>
          </Col>

          <Col lg={8}>
            {/* Aviso de evento interno e da inscrição obrigatória. */}
            <section className="ws-notice" aria-labelledby="ws-notice-title">
              <span className="ws-notice__icon" aria-hidden="true">
                <i className="bi bi-people-fill" />
              </span>
              <div>
                <h2 id="ws-notice-title" className="ws-notice__title">{t.notice.title}</h2>
                <p className="ws-notice__text">{t.notice.text}</p>
                <p className="ws-notice__inperson">
                  <i className="bi bi-camera-video-off" aria-hidden="true" />
                  {t.notice.inPerson}
                </p>
                {isUpcoming && registerHref && (
                  <a className="ws-btn ws-btn--lime" href={registerHref} target="_blank" rel="noopener noreferrer">
                    {t.notice.button}
                    <i className="bi bi-box-arrow-up-right" aria-hidden="true" />
                    <span className="visually-hidden"> {a.newTab}</span>
                  </a>
                )}
              </div>
            </section>

            <section id="objetivo" className="ws-section" aria-labelledby="ws-objective-title">
              <h2 id="ws-objective-title" className="ws-h2">{t.objective.title}</h2>
              {t.objective.paragraphs.map((p) => <p key={p} className="ws-lead">{p}</p>)}
            </section>

            <section id="programacao" className="ws-section" aria-labelledby="ws-schedule-title">
              <div className="ws-section__head">
                <div>
                  <h2 id="ws-schedule-title" className="ws-h2">{t.schedule.title}</h2>
                  <p className="ws-muted mb-0">{t.schedule.lead}</p>
                </div>
                <a
                  className="ws-file-link"
                  href={workshop2026.downloads.program.href}
                  download={workshop2026.downloads.program.fileName}
                >
                  <i className="bi bi-file-earmark-pdf" aria-hidden="true" />
                  {t.schedule.download}
                </a>
              </div>
              {t.schedule.blocks.map((block) => (
                <div key={block.title} className="ws-block">
                  <h3 className="ws-block__title">{block.title}</h3>
                  <ol className="ws-schedule">
                    {block.items.map((item) => (
                      <ScheduleItem key={item.time} item={item} t={t.schedule} />
                    ))}
                  </ol>
                </div>
              ))}
            </section>

            <section id="templates" className="ws-section" aria-labelledby="ws-templates-title">
              <h2 id="ws-templates-title" className="ws-h2">{t.templates.title}</h2>
              <p className="ws-muted">{t.templates.lead}</p>
              <div className="ws-downloads">
                <DownloadCard
                  id="ws-dl-slides"
                  icon="bi-file-earmark-slides"
                  iconClass="ws-download__file--pptx"
                  copy={t.templates.slides}
                  file={workshop2026.downloads.slides}
                />
                <DownloadCard
                  id="ws-dl-course"
                  icon="bi-file-earmark-word"
                  iconClass="ws-download__file--docx"
                  copy={t.templates.course}
                  file={workshop2026.downloads.course}
                >
                  <Link to="/capacitacao" className="ws-download__guide">
                    {t.templates.course.guideLink} <i className="bi bi-arrow-right" aria-hidden="true" />
                  </Link>
                </DownloadCard>
              </div>
              <p className="ws-muted ws-questions">
                {t.templates.questions}{' '}
                <a href={mailto} className="ws-email">{workshop2026.contactEmail}</a>
              </p>
            </section>

            <section id="slides" className="ws-section" aria-labelledby="ws-slides-title">
              <h2 id="ws-slides-title" className="ws-h2">{t.slides.title}</h2>
              <p className="ws-muted">{t.slides.lead}</p>
              <ol className="ws-slides">
                {t.slides.items.map((s) => (
                  <li key={s.label} className={s.extra ? 'ws-slide ws-slide--extra' : 'ws-slide'}>
                    <span className="ws-slide__label">{s.label}</span>
                    <h3 className="ws-slide__title">{s.title}</h3>
                    <p className="ws-slide__text">{s.text}</p>
                  </li>
                ))}
              </ol>
            </section>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default Workshop2026;
