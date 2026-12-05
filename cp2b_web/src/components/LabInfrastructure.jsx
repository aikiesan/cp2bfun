import { useEffect, useRef, useCallback } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { researchAxes } from '../data/content';
import { laboratories } from '../data/generated/laboratories';
import { technicalServices } from '../data/generated/services';
import useScrollReveal from '../hooks/useScrollReveal';
import { inTrlRange, inTrlExtension, extensionCaption, formatTrlTag } from '../utils/trl';
import './LabInfrastructure.css';

// Infraestrutura laboratorial do CP2b, na página Infraestrutura e Soluções.
// Todo o conteúdo dos laboratórios vem da aba 'Laboratórios' da planilha
// estratégica (src/data/generated/laboratories.js) — nada aqui é digitado à
// mão, para a página não divergir da fonte oficial.
//
// Três blocos: a régua de maturidade (TRL 1–9), o painel dos laboratórios de
// bioprocessos e "Outros laboratórios da rede" — os que ficam fora da esteira
// de TRL (LaSPE, separação e purificação; LESP e LABSOS, Eixo 8, ciências
// sociais aplicadas), em cartões compactos que levam ao site do laboratório ou
// ao detalhamento do eixo em /eixos. Os serviços técnicos não se repetem aqui:
// o painel leva ao catálogo da própria página (onShowServices), já filtrado
// pelo laboratório.
//
// Estado na URL: ?lab=<slug>&aba=<id>. Assim o detalhamento dos eixos e links
// externos abrem direto no laboratório certo.

// Contagens pequenas por extenso no texto corrido ("cinco laboratórios").
const NUMBER_WORDS = {
  pt: ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'],
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
};
const numberWord = (n, lang) => (NUMBER_WORDS[lang] || NUMBER_WORDS.pt)[n] ?? String(n);

const LABELS = {
  pt: {
    mapEyebrow: 'Da bancada ao piloto',
    mapTitle: 'Infraestrutura laboratorial',
    mapSub: 'Faixa de maturidade tecnológica (TRL) em que cada laboratório atua, seu ponto de foco e eventuais extensões condicionais (células tracejadas).',
    phases: ['Conceito e prova de conceito', 'Validação e escalonamento', 'Demonstração e mercado'],
    legendRange: 'Faixa de atuação',
    legendExtension: 'Extensão condicional',
    legendFocus: 'Foco',
    focus: 'foco',
    extensionKind: { tangent: 'tangencia', conditional: 'condicional' },
    extensionCaption: (ext) => extensionCaption(ext, 'pt'),
    extensionAria: (ext) => (ext.kind === 'tangent' ? `tangencia TRL ${ext.level}` : `condicional até ${ext.level}`),
    bioEyebrow: 'Bioprocessos',
    bioTitle: 'Laboratórios de bioprocessos',
    bioSub: (n) => `Da descoberta microbiana ao escalonamento em planta piloto: ${numberWord(n, 'pt')} laboratórios complementares para biogás e bioprodutos.`,
    labsNav: 'Laboratórios',
    networkRole: 'Papel na rede',
    lead: 'Responsável',
    cp2bContact: 'Contato no CP2b',
    axes: 'Eixos',
    axisShort: 'Eixo',
    trl: 'Maturidade (TRL)',
    infrastructure: 'Infraestrutura',
    equipment: 'Equipamentos estratégicos',
    services: (n) => (n === 1 ? 'Ver o serviço técnico' : `Ver os ${n} serviços técnicos`),
    tabs: { competencia: 'Competência', maturidade: 'Maturidade', estrategia: 'Papel estratégico' },
    criteria: 'Critérios de competência essencial',
    trlJustification: 'Justificativa por nível',
    approach: 'Como atua',
    ptNotice: null,
    otherTitle: 'Outros laboratórios da rede',
    otherSub: 'Separação e purificação, políticas públicas e sustentabilidade: laboratórios que completam a rede do CP2b fora da esteira de TRL.',
    pending: 'Dados em atualização',
    researchLines: 'Linhas de pesquisa',
    labSite: 'Site do laboratório',
    newTab: '(abre em nova aba)',
    seeAxis: (id) => `Ver no Eixo ${id}`,
  },
  en: {
    mapEyebrow: 'From bench to pilot',
    mapTitle: 'Laboratory infrastructure',
    mapSub: 'The technology readiness (TRL) range each laboratory works in, its focus level, and conditional extensions (dashed cells).',
    phases: ['Concept and proof of concept', 'Validation and scale-up', 'Demonstration and market'],
    legendRange: 'Working range',
    legendExtension: 'Conditional extension',
    legendFocus: 'Focus',
    focus: 'focus',
    extensionKind: { tangent: 'touches', conditional: 'conditional' },
    extensionCaption: (ext) => extensionCaption(ext, 'en'),
    extensionAria: (ext) => (ext.kind === 'tangent' ? `touches TRL ${ext.level}` : `conditional to ${ext.level}`),
    bioEyebrow: 'Bioprocesses',
    bioTitle: 'Bioprocess laboratories',
    bioSub: (n) => `From microbial discovery to pilot-plant scale-up: ${numberWord(n, 'en')} complementary laboratories for biogas and bioproducts.`,
    labsNav: 'Laboratories',
    networkRole: 'Role in the network',
    lead: 'Lead',
    cp2bContact: 'CP2b contact',
    axes: 'Axes',
    axisShort: 'Axis',
    trl: 'Readiness (TRL)',
    infrastructure: 'Infrastructure',
    equipment: 'Strategic equipment',
    services: (n) => (n === 1 ? 'See the technical service' : `See the ${n} technical services`),
    tabs: { competencia: 'Competency', maturidade: 'Readiness', estrategia: 'Strategic role' },
    criteria: 'Core competency criteria',
    trlJustification: 'Rationale by level',
    approach: 'How it works',
    ptNotice: 'Laboratory descriptions are shown in Portuguese, as registered in the CP2b strategic plan.',
    otherTitle: 'Other laboratories in the network',
    otherSub: 'Separation and purification, public policy and sustainability: laboratories that complete the CP2b network outside the TRL pipeline.',
    pending: 'Data being updated',
    researchLines: 'Research lines',
    labSite: 'Laboratory website',
    newTab: '(opens in a new tab)',
    seeAxis: (id) => `See in Axis ${id}`,
  },
};

const TABS = ['competencia', 'maturidade', 'estrategia'];
const bioLabs = laboratories.filter((l) => l.group === 'bioprocessos');
// Fora da esteira de TRL: sem faixa, sem régua e sem seletor de TRL.
const otherLabs = laboratories.filter((l) => l.group !== 'bioprocessos');

const shortAcronym = (acronym) => String(acronym || '').replace(/\s*\(.*?\)\s*/g, '').trim();
const axisTitle = (lang, id) => {
  const axis = (researchAxes[lang] || researchAxes.pt).find((a) => a.id === String(id));
  return axis ? axis.title.split('–')[1]?.trim() || axis.title : '';
};
const servicesOf = (lab) => technicalServices.filter((s) => s.labAcronym === lab.acronym);

// Faixas de TRL: um nível está na faixa de um laboratório quando cai entre o
// mínimo e o máximo dela; extensões condicionais (ex.: CP2b Lab tangenciando 5,
// PPBIOEN condicional até 6) são verificadas separadamente. As três fases têm
// três níveis cada (1–3, 4–6, 7–9). A régua, o medidor da ficha e o seletor
// "Qual é o seu desafio?" de /solucoes (TrlMatcher) usam estas mesmas contas.
const phasesOf = (labels) => labels.phases.map((name, i) => ({ name, from: i * 3 + 1, to: i * 3 + 3 }));
const trlPhases = (language) => phasesOf(LABELS[language] || LABELS.pt);
const labsAtTrl = (n) => [
  ...bioLabs.filter((l) => inTrlRange(n, l.trl)).map((l) => ({ ...l, conditional: false })),
  ...bioLabs.filter((l) => !inTrlRange(n, l.trl) && inTrlExtension(n, l.trl)).map((l) => ({ ...l, conditional: true })),
];

const availableTabsFor = (lab) => TABS.filter((id) => {
  if (id === 'competencia') return (lab.competencyIntro?.length > 0) || (lab.criteria?.length > 0);
  if (id === 'maturidade') return Boolean(lab.trl && (lab.trl.levels?.length > 0 || lab.trl.note));
  if (id === 'estrategia') return Boolean(lab.approach || lab.mission?.statement || lab.mission?.points?.length > 0);
  return false;
});

const scrollToEl = (el, smooth) => {
  if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' });
};

// ---------- régua de TRL ----------
const TrlRuler = ({ labels, onPick, activeSlug }) => (
  <div className="lab-trl" role="group" aria-label={labels.mapTitle}>
    <div className="lab-trl__line lab-trl__line--head" aria-hidden="true">
      <span className="lab-trl__label" />
      <span className="lab-trl__track lab-trl__track--phases">
        {/* Chave pela faixa, não pelo nome: o nome muda com o idioma, e a
            fase remontada tocaria de novo a entrada (lab-fade). */}
        {phasesOf(labels).map((p, i) => (
          <span key={p.from} className="lab-trl__phase" style={{ gridColumn: `${p.from} / ${p.to + 1}`, '--i': i }}>
            <span className="lab-trl__phase-range">TRL {p.from}–{p.to}</span>
            <span className="lab-trl__phase-name">{p.name}</span>
          </span>
        ))}
      </span>
    </div>
    <div className="lab-trl__line lab-trl__line--nums" aria-hidden="true">
      <span className="lab-trl__label" />
      <span className="lab-trl__track">
        {Array.from({ length: 9 }, (_, i) => <span key={i} className="lab-trl__num">{i + 1}</span>)}
      </span>
    </div>

    {bioLabs.map((lab, index) => {
      const { min, max, focus, extension } = lab.trl;
      const span = max - min + 1;
      const ariaParts = [`${shortAcronym(lab.acronym)}: TRL ${min}–${max}`];
      if (extension) ariaParts.push(labels.extensionAria(extension));
      if (focus != null) ariaParts.push(`${labels.focus} TRL ${focus}`);
      return (
        <button
          key={lab.slug}
          type="button"
          className={`lab-trl__line lab-trl__row${activeSlug === lab.slug ? ' is-active' : ''}`}
          style={{ '--i': index }}
          onClick={() => onPick(lab.slug)}
          aria-label={ariaParts.join(', ')}
        >
          <span className="lab-trl__label">
            <span className="lab-trl__acr">{shortAcronym(lab.acronym)}</span>
            <span className="lab-trl__inst">{lab.institution} · TRL {min}–{max}</span>
          </span>
          <span className="lab-trl__track">
            <span className="lab-trl__bar" style={{ gridColumn: `${min} / ${max + 1}` }}>
              {focus != null && (
                <span className="lab-trl__focus" style={{ left: `${((focus - min + 0.5) / span) * 100}%` }} />
              )}
            </span>
            {extension && (
              <span
                className="lab-trl__ext"
                style={{ gridColumn: `${extension.level} / ${extension.level + 1}` }}
                title={labels.extensionKind[extension.kind]}
              />
            )}
          </span>
        </button>
      );
    })}

    <div className="lab-trl__legend" aria-hidden="true">
      <span><i className="lab-trl__key lab-trl__key--range" /> {labels.legendRange}</span>
      <span><i className="lab-trl__key lab-trl__key--ext" /> {labels.legendExtension}</span>
      <span><i className="lab-trl__key lab-trl__key--focus" /> {labels.legendFocus}</span>
    </div>
  </div>
);

// ---------- medidor compacto de TRL (ficha do laboratório) ----------
const TrlMeter = ({ trl, labels }) => {
  const rangePart = trl.extension
    ? `TRL ${trl.min}–${trl.max} (${labels.extensionCaption(trl.extension)})`
    : `TRL ${trl.min}–${trl.max}`;
  const caption = trl.focus != null
    ? `${rangePart} · ${labels.focus} TRL ${trl.focus}`
    : rangePart;
  return (
    <div className="lab-meter">
      <div className="lab-meter__cells" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => {
          const n = i + 1;
          const on = inTrlRange(n, trl);
          const ext = inTrlExtension(n, trl);
          const isFocus = trl.focus != null && n === trl.focus;
          return (
            <span
              key={n}
              className={`lab-meter__cell${on ? ' is-on' : ''}${ext ? ' is-ext' : ''}${isFocus ? ' is-focus' : ''}`}
              title={ext ? labels.extensionKind[trl.extension.kind] : undefined}
            >
              {n}
            </span>
          );
        })}
      </div>
      <span className="lab-meter__caption">{caption}</span>
    </div>
  );
};

const AxisChips = ({ lab, language, labels }) => (
  <span className="lab-chips">
    {lab.axes.map((id) => (
      <Link key={id} to={`/eixos?eixo=${id}#explorar-eixos`} className="lab-chip" title={axisTitle(language, id)}>
        {labels.axisShort} {id}
      </Link>
    ))}
  </span>
);

const NumberedList = ({ items }) => (
  <ol className="lab-criteria">
    {items.map((c, i) => (
      <li key={c.title}>
        <span className="lab-criteria__num">{String(i + 1).padStart(2, '0')}</span>
        <h4>{c.title}</h4>
        <p>{c.text}</p>
      </li>
    ))}
  </ol>
);

// ---------- abas do laboratório ----------
const TabContent = ({ tab, lab, labels }) => {
  if (tab === 'competencia') {
    return (
      <div className="lab-tab">
        {lab.competencyIntro.map((p, i) => <p key={i} className={i === 0 ? 'lab-lead' : 'lab-text'}>{p}</p>)}
        {lab.criteria.length > 0 && (
          <>
            <span className="lab-kicker lab-kicker--sep">{lab.criteriaIntro || labels.criteria}</span>
            <NumberedList items={lab.criteria} />
          </>
        )}
      </div>
    );
  }
  if (tab === 'maturidade') {
    return (
      <div className="lab-tab">
        <span className="lab-kicker">{labels.trlJustification}</span>
        {lab.trl.levels.length > 0 ? (
          <ol className="lab-levels">
            {lab.trl.levels.map((lv) => {
              const isFocus = lab.trl.focus != null && lv.level === lab.trl.focus;
              const isExt = inTrlExtension(lv.level, lab.trl);
              return (
                <li key={lv.level} className={isFocus ? 'is-focus' : undefined}>
                  <span className="lab-levels__num"><span>TRL</span>{lv.level}</span>
                  <div>
                    <h4>
                      {lv.name}
                      {isFocus && <span className="lab-levels__focus">{labels.focus}</span>}
                      {isExt && <span className="lab-levels__ext">{labels.extensionKind[lab.trl.extension.kind]}</span>}
                    </h4>
                    <p>{lv.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          lab.trl.note && <p className="lab-lead">{lab.trl.note}</p>
        )}
      </div>
    );
  }
  return (
    <div className="lab-tab">
      {lab.approach && (
        <>
          <span className="lab-kicker">{labels.approach}</span>
          <p className="lab-lead">{lab.approach}</p>
        </>
      )}
      {lab.mission?.statement && <p className="lab-lead">{lab.mission.statement}</p>}
      {lab.mission?.points?.length > 0 && <NumberedList items={lab.mission.points} />}
    </div>
  );
};

// ---------- painel dos laboratórios de bioprocessos ----------
const LabDossier = ({ activeSlug, activeTab, onSelect, onShowServices, language, labels, reduceMotion }) => {
  const lab = bioLabs.find((l) => l.slug === activeSlug) || bioLabs[0];
  const tabs = availableTabsFor(lab);
  const tab = tabs.includes(activeTab) ? activeTab : tabs[0];
  const fade = reduceMotion ? false : { opacity: 0, y: 6 };
  const nameDiffers = lab.name && shortAcronym(lab.acronym).toLowerCase() !== lab.name.toLowerCase();
  const nServices = servicesOf(lab).length;
  const role = lab.networkRole && (lab.networkRole[language] || lab.networkRole.pt);
  const servicesNote = lab.servicesOffered === false && lab.servicesNote
    ? (lab.servicesNote[language] || lab.servicesNote.pt)
    : null;

  return (
    <div className="lab-dossier">
      <div className="lab-rail" role="tablist" aria-label={labels.labsNav}>
        {bioLabs.map((l) => (
          <button
            key={l.slug}
            type="button"
            role="tab"
            id={`lab-tab-${l.slug}`}
            aria-selected={l.slug === lab.slug}
            aria-controls="lab-panel"
            className={`lab-rail__tab${l.slug === lab.slug ? ' is-active' : ''}`}
            onClick={() => onSelect(l.slug, null)}
          >
            <span className="lab-rail__acr">{shortAcronym(l.acronym)}</span>
            <span className="lab-rail__meta">
              <span className="lab-rail__inst">{l.institution} · </span>TRL {l.trl.min}–{l.trl.max}
            </span>
          </button>
        ))}
      </div>

      <div className="lab-panel" id="lab-panel" role="tabpanel" aria-labelledby={`lab-tab-${lab.slug}`}>
        <motion.aside
          key={`a-${lab.slug}`}
          className="lab-aside"
          initial={fade}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
        >
          <span className="lab-kicker">{lab.institution}</span>
          <h3 className="lab-aside__acr">{shortAcronym(lab.acronym)}</h3>
          {nameDiffers && <p className="lab-aside__name">{lab.name}</p>}
          {role && (
            <div className="lab-aside__role">
              <span className="lab-kicker">{labels.networkRole}</span>
              <p><strong>{role.title}</strong> — {role.text}</p>
            </div>
          )}

          <dl className="lab-facts">
            <div><dt>{labels.lead}</dt><dd>{lab.lead}</dd></div>
            {lab.cp2bContact && <div><dt>{labels.cp2bContact}</dt><dd>{lab.cp2bContact}</dd></div>}
            <div><dt>{labels.axes}</dt><dd><AxisChips lab={lab} language={language} labels={labels} /></dd></div>
            <div><dt>{labels.trl}</dt><dd><TrlMeter trl={lab.trl} labels={labels} /></dd></div>
            {lab.infrastructure && <div><dt>{labels.infrastructure}</dt><dd>{lab.infrastructure}</dd></div>}
            {lab.equipment.length > 0 && (
              <div>
                <dt>{labels.equipment}</dt>
                <dd><ul className="lab-equip">{lab.equipment.map((e) => <li key={e}>{e}</li>)}</ul></dd>
              </div>
            )}
          </dl>

          {servicesNote ? (
            <p className="lab-services-note">
              <i className="bi bi-journal-text" aria-hidden="true" />
              <span>{servicesNote}</span>
            </p>
          ) : nServices > 0 && onShowServices ? (
            <button type="button" className="lab-services-link" onClick={() => onShowServices(shortAcronym(lab.acronym))}>
              {labels.services(nServices)} <i className="bi bi-arrow-down-short" aria-hidden="true" />
            </button>
          ) : null}
        </motion.aside>

        {/* Sem nenhuma aba com conteúdo, a ficha fica só com a coluna lateral. */}
        {tabs.length > 0 && (
        <div className="lab-main">
          <div className="lab-seg" role="group" aria-label={shortAcronym(lab.acronym)} style={{ '--n': tabs.length }}>
            {tabs.map((id) => (
              <button
                key={id}
                type="button"
                className={`lab-seg__btn${id === tab ? ' is-active' : ''}`}
                aria-pressed={id === tab}
                onClick={() => onSelect(lab.slug, id)}
              >
                {labels.tabs[id]}
              </button>
            ))}
          </div>
          {labels.ptNotice && <p className="lab-note"><i className="bi bi-translate" aria-hidden="true" /> {labels.ptNotice}</p>}
          <motion.div
            key={`t-${lab.slug}-${tab}`}
            initial={fade}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.04 }}
          >
            <TabContent tab={tab} lab={lab} labels={labels} />
          </motion.div>
        </div>
        )}
      </div>
    </div>
  );
};

// ---------- outros laboratórios da rede (fora da esteira de TRL) ----------
// LaSPE ainda não está na planilha: resumo e linhas de pesquisa do site
// público, com o aviso "dados em atualização". LESP e LABSOS mostram a missão
// e levam ao detalhamento do eixo em /eixos.
const OtherLabCard = ({ lab, language, labels }) => {
  const lang = language === 'en' ? 'en' : 'pt';
  const name = (lang === 'pt' && lab.namePt) || lab.name;
  const summary = lab.summary ? (lab.summary[lang] || lab.summary.pt) : lab.mission?.statement;
  const lines = lab.researchLines ? (lab.researchLines[lang] || lab.researchLines.pt) : [];
  const axisId = lab.axes[0];
  return (
    <li className="lab-other">
      <div className="lab-other__head">
        <h3 className="lab-other__acr">{shortAcronym(lab.acronym)}</h3>
        {lab.dataStatus === 'pending' && (
          <span className="lab-other__pending">
            <i className="bi bi-hourglass-split" aria-hidden="true" /> {labels.pending}
          </span>
        )}
      </div>
      <p className="lab-aside__name">{name}</p>
      <p className="lab-other__meta">{[lab.institution, lab.lead].filter(Boolean).join(' · ')}</p>
      <AxisChips lab={lab} language={language} labels={labels} />
      {summary && <p className="lab-other__text">{summary}</p>}
      {lines.length > 0 && (
        <ul className="lab-other__lines" aria-label={labels.researchLines}>
          {lines.map((line) => <li key={line}>{line}</li>)}
        </ul>
      )}
      <div className="lab-other__foot">
        {lab.website ? (
          <a href={lab.website} target="_blank" rel="noopener noreferrer" className="lab-other__link">
            {labels.labSite} <i className="bi bi-box-arrow-up-right" aria-hidden="true" />
            <span className="visually-hidden"> {labels.newTab}</span>
          </a>
        ) : axisId ? (
          <Link to={`/eixos?eixo=${axisId}&ramo=infra#explorar-eixos`} className="lab-other__link">
            {labels.seeAxis(axisId)} <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </li>
  );
};

// overlapHero: a régua é o painel que sobe sobre o hero. Em /solucoes quem
// faz esse papel é o seletor "Qual é o seu desafio?", e a régua segue no fluxo.
const LabInfrastructure = ({ language, onShowServices, overlapHero = true }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { hash, key: locationKey } = useLocation();
  const reduceMotion = useReducedMotion();
  const labels = LABELS[language] || LABELS.pt;

  const urlLab = searchParams.get('lab');
  const urlTab = searchParams.get('aba');
  const activeSlug = bioLabs.some((l) => l.slug === urlLab) ? urlLab : bioLabs[0]?.slug;

  const dossierRef = useRef(null);
  // Na primeira vez que a régua aparece, as fases surgem, cada barra cresce
  // da sua ponta esquerda até ocupar a faixa, um laboratório depois do outro,
  // e o marcador de foco aparece por último (ver LabInfrastructure.css).
  const mapRef = useRef(null);
  const mapReveal = useScrollReveal(mapRef);

  const select = useCallback((slug, tab) => {
    const next = new URLSearchParams(searchParams);
    next.set('lab', slug);
    if (tab) next.set('aba', tab); else next.delete('aba');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const pickFromRuler = (slug) => {
    select(slug, null);
    scrollToEl(dossierRef.current, !reduceMotion);
  };

  // Chegando com ?lab=... (do detalhamento dos eixos), rola até o
  // laboratório. Adiado um quadro: o ScrollToTop do App roda depois deste
  // efeito e levaria a página de volta ao topo.
  useEffect(() => {
    if (!urlLab) return undefined;
    const id = requestAnimationFrame(() => scrollToEl(dossierRef.current, false));
    return () => cancelAnimationFrame(id);
    // Só na chegada: trocar de laboratório dentro da página não deve rolar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Links internos como /solucoes?lab=laersiu#laboratorios (dos chips do
  // portfólio "Como podemos ajudar") rolam de volta ao painel do laboratório.
  useEffect(() => {
    if (hash !== '#laboratorios') return undefined;
    const id = requestAnimationFrame(() => scrollToEl(dossierRef.current, !reduceMotion));
    return () => cancelAnimationFrame(id);
  }, [hash, locationKey, reduceMotion]);

  return (
    <>
      {/* ---------- régua de maturidade (painel sobre o hero, ou no fluxo) ---------- */}
      <section ref={mapRef} className={`lab-map${overlapHero ? '' : ' lab-map--flow'}`} aria-labelledby="lab-map-title" data-reveal={mapReveal}>
        <header className="lab-head">
          <h2 id="lab-map-title">{labels.mapTitle}</h2>
          <p>{labels.mapSub}</p>
        </header>
        <TrlRuler labels={labels} onPick={pickFromRuler} activeSlug={activeSlug} />
      </section>

      {/* ---------- laboratórios de bioprocessos ---------- */}
      <section className="lab-section" id="laboratorios" ref={dossierRef} aria-labelledby="lab-bio-title">
        <header className="lab-head lab-head--left">
          <h2 id="lab-bio-title">{labels.bioTitle}</h2>
          <p>{labels.bioSub(bioLabs.length)}</p>
        </header>
        <LabDossier
          activeSlug={activeSlug}
          activeTab={urlTab}
          onSelect={select}
          onShowServices={onShowServices}
          language={language}
          labels={labels}
          reduceMotion={reduceMotion}
        />
      </section>

      {/* ---------- outros laboratórios da rede ---------- */}
      {otherLabs.length > 0 && (
        <section className="lab-section" id="outros-laboratorios" aria-labelledby="lab-other-title">
          <header className="lab-head lab-head--left">
            <h2 id="lab-other-title">{labels.otherTitle}</h2>
            <p>{labels.otherSub}</p>
          </header>
          <ul className="lab-others">
            {otherLabs.map((lab) => <OtherLabCard key={lab.slug} lab={lab} language={language} labels={labels} />)}
          </ul>
          {labels.ptNotice && <p className="lab-note"><i className="bi bi-translate" aria-hidden="true" /> {labels.ptNotice}</p>}
        </section>
      )}
    </>
  );
};

// Para o seletor de TRL de /solucoes (TrlMatcher) e /eixos (AxisExplorer):
// mesmos laboratórios, mesmas faixas, extensões e chips de eixo.
// eslint-disable-next-line react-refresh/only-export-components
export { AxisChips, labsAtTrl, trlPhases, shortAcronym, inTrlRange, inTrlExtension, formatTrlTag };

export default LabInfrastructure;
