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
// Azul Petróleo da marca.
const axisColor = (axisId) => (axisId === '0' ? 'var(--cp2b-azul-petroleo)' : axisTheme(axisId).color);

// Uma linha da programação, como na folha impressa: horário em mono numa
// coluna, o eixo (um ponto na cor dele e o nome) noutra, e o conteúdo.
// Pausas ficam em tom secundário; a Oficina de Cursos ganha um fundo cinza
// suave e as suas três etapas, alinhadas pelo horário.
const ScheduleItem = ({ item, t }) => (
  <li
    className={`ws-item ws-item--${item.kind}`}
    style={item.kind === 'axis' ? { '--ws-axis': axisColor(item.axisId) } : undefined}
  >
    <span className="ws-item__time">{item.time}</span>
    <span className="ws-item__axis">
      {item.kind === 'axis' && (
        <>
          <span className="ws-item__dot" aria-hidden="true" />
          {t.axisLabel} {item.axisId}
        </>
      )}
    </span>
    <div className="ws-item__body">
      <p className="ws-item__title">
        {item.title}
        {item.tag && <span className="ws-item__tag">{item.tag}</span>}
      </p>
      {item.detail && <p className="ws-item__detail">{item.detail}</p>}
      {item.highlight && (
        <p className="ws-item__highlight">
          <i className="bi bi-star" aria-hidden="true" />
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

const FILE_ICONS = {
  slides: 'bi-file-earmark-slides',
  course: 'bi-file-earmark-word',
  program: 'bi-file-earmark-pdf',
};

const Workshop2026 = () => {
  const { language } = useLanguage();
  const { pathname } = useLocation();
  const t = workshop2026Content[language] || workshop2026Content.pt;
  const seo = pageSeo.workshop2026[language] || pageSeo.workshop2026.pt;
  const a = t.aside;

  const now = new Date();
  const isUpcoming = new Date(workshop2026.endDate) >= now;
  const countdown = getEventCountdown(workshop2026.startDate, workshop2026.endDate, now);
  const registerHref = isUpcoming ? safeHref(workshop2026.registrationUrl) : undefined;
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
        image: [`${SITE}${workshop2026.ogImage}`, `${SITE}${workshop2026.coverImage}`],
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

  const files = [
    { key: 'slides', file: workshop2026.downloads.slides },
    { key: 'course', file: workshop2026.downloads.course },
    { key: 'program', file: workshop2026.downloads.program },
  ];

  return (
    <>
      <SeoHead
        title={seo.title}
        description={seo.description}
        path={pathname}
        image={workshop2026.ogImage}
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
        <p className="ws-meta">
          <span className="ws-tag">
            <i className="bi bi-lock" aria-hidden="true" />
            {t.hero.internalTag}
          </span>
          {t.hero.meta.map((m) => (
            <span key={m} className="ws-meta__item">{m}</span>
          ))}
        </p>
        <div className="ws-hero__links">
          <a className="ws-link" href="#programacao">
            {t.hero.scheduleCta} <i className="bi bi-arrow-down" aria-hidden="true" />
          </a>
          <a className="ws-link" href="#materiais">
            {t.hero.templatesCta} <i className="bi bi-arrow-down" aria-hidden="true" />
          </a>
        </div>
      </PageHero>

      <Container className="ws">
        <Row className="g-4 g-lg-5">
          {/* O resumo leva a única ação principal (a inscrição). No celular
              ele vem logo após a abertura; no desktop fica à direita e
              acompanha a rolagem. */}
          <Col lg={4} className="order-first order-lg-last">
            <aside className="ws-aside" aria-labelledby="ws-aside-title">
              <h2 id="ws-aside-title" className="ws-aside__title">{a.title}</h2>
              <dl className="ws-facts">
                <div>
                  <dt>{a.dateLabel}</dt>
                  <dd>
                    {a.date}
                    {countdown && <EventCountdown countdown={countdown} labels={COUNTDOWN_LABELS[language]} />}
                  </dd>
                </div>
                <div>
                  <dt>{a.timeLabel}</dt>
                  <dd className="ws-mono">{a.time}</dd>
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
                      <span className="ws-facts__sub">
                        {workshop2026.venue.street}, {workshop2026.venue.city}
                      </span>
                    </address>
                    <a className="ws-link ws-link--small" href={safeHref(workshop2026.mapsUrl)} target="_blank" rel="noopener noreferrer">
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
              {registerHref && (
                <div className="ws-aside__actions">
                  <a className="ws-btn" href={registerHref} target="_blank" rel="noopener noreferrer">
                    {a.register}
                    <i className="bi bi-box-arrow-up-right" aria-hidden="true" />
                    <span className="visually-hidden"> {a.newTab}</span>
                  </a>
                  <a
                    className="ws-link ws-link--small"
                    href={safeHref(workshop2026.googleCalendarUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i className="bi bi-calendar-plus" aria-hidden="true" />
                    {a.calendar}
                    <span className="visually-hidden"> {a.newTab}</span>
                  </a>
                </div>
              )}
            </aside>
          </Col>

          <Col lg={8}>
            {/* A foto do encontro de 2025: a única imagem da página. */}
            <figure className="ws-photo">
              <img
                src={workshop2026.coverImage}
                width={workshop2026.coverSize.width}
                height={workshop2026.coverSize.height}
                alt={t.photo.alt}
                fetchPriority="high"
              />
              <figcaption>{t.photo.caption}</figcaption>
            </figure>

            {/* Para quem é e por que se inscrever: nota com filete, não um alerta. */}
            <section className="ws-note" aria-labelledby="ws-note-title">
              <h2 id="ws-note-title" className="ws-note__title">{t.notice.title}</h2>
              <p>{t.notice.text}</p>
              <p className="ws-note__inperson">
                <i className="bi bi-camera-video-off" aria-hidden="true" />
                {t.notice.inPerson}
              </p>
              {registerHref && (
                <a className="ws-link" href={registerHref} target="_blank" rel="noopener noreferrer">
                  {t.notice.button}
                  <i className="bi bi-arrow-up-right" aria-hidden="true" />
                  <span className="visually-hidden"> {a.newTab}</span>
                </a>
              )}
            </section>

            <section id="objetivo" className="ws-section" aria-labelledby="ws-objective-title">
              <h2 id="ws-objective-title" className="ws-h2">{t.objective.title}</h2>
              {t.objective.paragraphs.map((p) => <p key={p} className="ws-prose">{p}</p>)}
            </section>

            <section id="programacao" className="ws-section" aria-labelledby="ws-schedule-title">
              <h2 id="ws-schedule-title" className="ws-h2">{t.schedule.title}</h2>
              <p className="ws-lead ws-mono">{t.schedule.lead}</p>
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

            <section id="materiais" className="ws-section" aria-labelledby="ws-materials-title">
              <h2 id="ws-materials-title" className="ws-h2">{t.materials.title}</h2>
              <p className="ws-lead">{t.materials.lead}</p>
              <ul className="ws-files">
                {files.map(({ key, file }) => {
                  const m = t.materials.items[key];
                  return (
                    <li key={key} className="ws-file">
                      <i className={`bi ${FILE_ICONS[key]} ws-file__icon`} aria-hidden="true" />
                      <div className="ws-file__body">
                        <h3 className="ws-file__title">{m.title}</h3>
                        <p className="ws-file__use">{m.use}</p>
                        <p id={`ws-file-${key}-meta`} className="ws-file__meta">{m.meta.join(' · ')}</p>
                        {m.guideLink && (
                          <Link to="/capacitacao" className="ws-link ws-link--small">
                            {m.guideLink} <i className="bi bi-arrow-right" aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                      <a
                        className="ws-file__download"
                        href={file.href}
                        download={file.fileName}
                        aria-describedby={`ws-file-${key}-meta`}
                      >
                        <i className="bi bi-download" aria-hidden="true" />
                        {m.button}
                      </a>
                    </li>
                  );
                })}
              </ul>
              {t.materials.languageNote && <p className="ws-small">{t.materials.languageNote}</p>}
              <p className="ws-small">
                {t.materials.questions}{' '}
                <a href={mailto} className="ws-email">{workshop2026.contactEmail}</a>
              </p>
            </section>

            <section id="slides" className="ws-section" aria-labelledby="ws-slides-title">
              <h2 id="ws-slides-title" className="ws-h2">{t.slides.title}</h2>
              <p className="ws-lead">{t.slides.lead}</p>
              <ol className="ws-slides">
                {t.slides.items.map((s, i) => (
                  <li key={s.label} className={s.extra ? 'ws-slide ws-slide--extra' : 'ws-slide'}>
                    <span className="ws-slide__num" aria-hidden="true">
                      {s.extra ? s.label : String(i + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h3 className="ws-slide__title">
                        <span className="visually-hidden">{s.label}: </span>
                        {s.title}
                      </h3>
                      <p className="ws-slide__text">{s.text}</p>
                    </div>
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
