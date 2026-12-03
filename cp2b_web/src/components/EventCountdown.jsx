import CountUp from './CountUp';
import './EventCountdown.css';

// Selo da contagem regressiva, logo abaixo da data de um evento (detalhe do
// evento e página do Workshop Anual). Recebe o resultado de getEventCountdown
// (utils/eventCountdown.js). O número de dias entra contando (CountUp); os
// demais estados são só texto. A contagem parte de 2, o menor número que o
// texto no plural ("Faltam N dias") admite: partindo de 0, o selo passaria
// por "Faltam 0 dias" e "Faltam 1 dias". Os textos ficam em
// COUNTDOWN_LABELS (utils/eventCountdown.js).
const EventCountdown = ({ countdown, labels }) => (
  <span className={`event-countdown event-countdown--${countdown.kind}`}>
    <i className={`bi ${countdown.kind === 'days' || countdown.kind === 'tomorrow' ? 'bi-hourglass-split' : 'bi-calendar-event'}`} aria-hidden="true" />
    {countdown.kind === 'days' ? (
      <span style={{ '--digits': String(countdown.days).length }}>
        {labels.daysBefore}
        <CountUp value={countdown.days} from={2} duration={1.2} className="event-countdown__num" />
        {labels.daysAfter}
      </span>
    ) : (
      <span>{labels[countdown.kind]}</span>
    )}
  </span>
);

export default EventCountdown;
