// Cor do badge dos destaques da home.
//
// Notícia, entrevista, microscópio e oportunidade guardam em `badge_color` uma
// variante do Bootstrap ('success', 'primary'...). Evento, boletim e podcast
// não têm badge na tabela: a rota /api/featured sintetiza um hex ('#00573A').
// Passar o hex para `bg` gera a classe inexistente `bg-#00573A` e o badge fica
// transparente sobre a foto — por isso o hex vai como cor inline.
export const isHexColor = (color) => typeof color === 'string' && color.startsWith('#');

export const featuredBadgeProps = (color) =>
  isHexColor(color)
    ? { bg: null, style: { backgroundColor: color, color: '#fff' } }
    : { bg: color || 'primary' };
