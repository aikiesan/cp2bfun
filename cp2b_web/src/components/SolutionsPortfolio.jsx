import { Link } from 'react-router-dom';
import { solutionsPortfolio } from '../data/solutionsPortfolio';
import './SolutionsPortfolio.css';

// "Como podemos ajudar" — portfólio de serviços analíticos (S1–S5),
// consultorias (C1–C4) e projetos de P&D conjunta e escalonamento (P1–P5),
// seguido pela síntese da competência essencial da rede laboratorial do CP2b.
//
// Cada item aponta diretamente para as fichas dos laboratórios (?lab=<slug>)
// ou para o Eixo 8 em /eixos no caso de LESP e LABSOS.

const SolutionsPortfolio = ({ language }) => {
  const lang = language === 'en' ? 'en' : 'pt';
  const intro = solutionsPortfolio.intro[lang] || solutionsPortfolio.intro.pt;
  const criteria = solutionsPortfolio.networkCompetency.criteria[lang] || solutionsPortfolio.networkCompetency.criteria.pt;
  const capabilities = solutionsPortfolio.networkCompetency.capabilities[lang] || solutionsPortfolio.networkCompetency.capabilities.pt;

  return (
    <section
      className="sol-port"
      id="como-podemos-ajudar"
      aria-labelledby="sol-port-title"
    >
      <header className="lab-head lab-head--left sol-port__head">
        <span className="lab-kicker">{intro.eyebrow}</span>
        <h2 id="sol-port-title">{intro.title}</h2>
        <p className="sol-port__sub">{intro.subtitle}</p>
        <p className="sol-port__lead">{intro.lead}</p>
      </header>

      <div className="sol-port__cols">
        {solutionsPortfolio.groups.map((group) => {
          const g = group[lang] || group.pt;
          const badge = group.badge ? (group.badge[lang] || group.badge.pt) : null;
          return (
            <article
              key={group.id}
              className={`sol-port__col sol-port__col--${group.accent}`}
              aria-labelledby={`sol-port-group-${group.id}`}
            >
              <header className="sol-port__col-head">
                <div className="sol-port__col-top">
                  <span className="sol-port__letter" aria-hidden="true">
                    <i className={`bi ${group.icon}`} />
                    <span>{group.letter}</span>
                  </span>
                  {badge && <span className="sol-port__badge">{badge}</span>}
                </div>
                <h3 id={`sol-port-group-${group.id}`}>{g.title}</h3>
                <p>{g.summary}</p>
              </header>

              <ul className="sol-port__list">
                {group.items.map((item) => {
                  const text = item[lang] || item.pt;
                  const trl = item.trl ? (item.trl[lang] || item.trl.pt) : null;
                  return (
                    <li key={item.code} className="sol-port__item">
                      <div className="sol-port__item-top">
                        <span className="sol-port__code">{item.code}</span>
                        <h4>{text.title}</h4>
                      </div>
                      <p className="sol-port__desc">{text.description}</p>
                      <div className="sol-port__meta">
                        {trl && (
                          <span className="sol-port__trl" title={intro.trlLabel}>
                            {trl}
                          </span>
                        )}
                        <span className="sol-port__chips" role="group" aria-label={intro.labsLabel}>
                          {item.chips.map((chip) => {
                            const note = chip.note ? (chip.note[lang] || chip.note.pt) : null;
                            const label = note ? `${chip.label} (${note})` : chip.label;
                            const cls = `lab-chip sol-port__chip${chip.muted ? ' sol-port__chip--muted' : ''}`;
                            if (!chip.to) {
                              return <span key={label} className={`${cls} sol-port__chip--static`}>{label}</span>;
                            }
                            return (
                              <Link key={label} to={chip.to} className={cls}>
                                {label}
                              </Link>
                            );
                          })}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
      </div>

      <section className="sol-port__network" aria-labelledby="sol-port-net-title">
        <div className="sol-port__net-head">
          <span className="lab-kicker">{intro.networkEyebrow}</span>
          <h3 id="sol-port-net-title">{intro.networkTitle}</h3>
        </div>

        <ol className="lab-criteria sol-port__criteria">
          {criteria.map((c, i) => (
            <li key={c.title}>
              <span className="lab-criteria__num">{String(i + 1).padStart(2, '0')}</span>
              <h4>{c.title}</h4>
              <p>{c.text}</p>
            </li>
          ))}
        </ol>

        <div className="sol-port__caps">
          <span className="lab-kicker">{intro.capabilitiesLabel}</span>
          <ol className="sol-port__cap-list">
            {capabilities.map((cap, i) => (
              <li key={cap}>
                <span className="sol-port__cap-num">{String(i + 1).padStart(2, '0')}</span>
                <span>{cap}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </section>
  );
};

export default SolutionsPortfolio;
