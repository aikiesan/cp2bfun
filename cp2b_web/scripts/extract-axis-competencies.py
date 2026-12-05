#!/usr/bin/env python3
"""
Extração das competências essenciais e distintivas dos 8 Eixos do CP2b a partir
do documento da reunião dos coordenadores de outubro/2026
("Atividade Coordenadores de Eixos Reunião outubro 2026v3.docx") para
`src/data/generated/axisCompetencies.js`.

NÃO faz parte do build do site — ferramenta de autoria rodada manualmente.
Requer `pip install python-docx`.

Uso:
    python scripts/extract-axis-competencies.py <caminho-para-o-docx>

Publica apenas:
  - Tabelas 1..8 (Eixos 1..8): área de atuação, descrição da área, competência
    essencial e descrição da competência.
  - Tabela 9 (Síntese): competência distintiva de cada Eixo, usando a redação
    corrigida pelos coordenadores quando houver proposta de alteração.

NÃO publica:
  - Tabela 0 (dimensões estratégicas internas)
  - Tabela 10 (lacunas identificadas)
  - Pergunta final aos coordenadores
  - Marcações de negrito / estrelas de áreas prioritárias (inconsistentes no doc)
  - Comentários ocultos do Word

Traduções para inglês ficam em `scripts/data/axis-competencies.en.json`
(chaves "<eixo>.<indice>.<campo>" e "<eixo>.distinctive"). O script falha se
faltar qualquer chave.

Idempotente: rodá-lo duas vezes produz exatamente a mesma saída.
"""
import json
import re
import sys
from pathlib import Path

try:
    import docx
except ImportError:
    sys.exit("Este script requer python-docx: pip install python-docx")

EXPECTED_TABLES = 11

# Redações corrigidas pelos coordenadores na Tabela 9 (decisão 4).
# Eixos 1, 3 e 4 mantêm o texto único da célula (sem o prefixo "Eixo N.").
DISTINCTIVE_OVERRIDE = {
    '2': (
        'Gerar a base científica e experimental necessária para compreender, controlar e aprimorar '
        'os processos biológicos de conversão de resíduos e efluentes em biogás rico em metano e '
        'seus derivados energéticos (eletricidade, biometano e calor).'
    ),
    '5': (
        'Converter resíduos orgânicos e correntes da cadeia do biogás em um portfólio flexível de '
        'bioprodutos, materiais e recursos recuperados, por meio de uma biorrefinaria modular e '
        'orientada por dados, que diversifica as rotas de valorização e direciona a produção '
        'conforme o substrato e o mercado.'
    ),
    '6': (
        'Transformar o conhecimento produzido pelo CP2b em mudanças sociais e educacionais, '
        'estruturando formação interdisciplinar, inclusiva e conectada aos desafios da '
        'sustentabilidade, bioenergia e transição climática.'
    ),
    '7': (
        'Converter a produção científica e tecnológica do CP2b em conhecimento público acessível, '
        'relevante e confiável, por meio de comunicação estratégica, multimídia e inclusiva.'
    ),
    '8': (
        'Integrar conhecimentos científicos, tecnológicos, institucionais e socioeconômicos para '
        'subsidiar a formulação, o monitoramento, a avaliação e o aprimoramento de políticas '
        'públicas e instrumentos regulatórios relacionados à gestão de resíduos, biogás, '
        'bioprodutos e transição energética.'
    ),
}

# Normalizações explícitas de células com redação irregular no documento-fonte.
# Cada entrada mapeia (eixo, indice_do_item, campo) -> texto normalizado.
FIXES = {
    # Eixo 5, linhas 8 e 9: célula de competência continha frase inteira (uma com erro "alogamento").
    # A frase completa permanece na descrição da competência.
    ('5', 7, 'competency'): 'Direcionamento de rotas metabólicas em culturas mistas',
    ('5', 8, 'competency'): 'Escalonamento e operação modular flexível',
    # Eixo 6, linha 2: célula mesclava dois nomes ("Formação científica inclusiva. Equidade...").
    ('6', 1, 'competency'): 'Equidade e diversidade na formação científica',
    # Eixo 6, linha 1: vírgula sem espaço ("bioenergia,e desenvolvimento").
    ('6', 0, 'areaDescription'): (
        'Desenvolvimento de atividades de ensino e formação relacionadas à cadeia do biogás, '
        'bioenergia e desenvolvimento sustentável.'
    ),
}


def clean_cell(text):
    """Remove linhas em branco, espaços duplicados, ' / ' no fim e normaliza 'CP2B' -> 'CP2b'."""
    parts = [re.sub(r'[ \t]+', ' ', line).strip() for line in str(text or '').splitlines()]
    joined = ' '.join(p for p in parts if p)
    joined = re.sub(r'\s*/\s*$', '', joined).strip()
    joined = re.sub(r'\bCP2B\b', 'CP2b', joined)
    return joined


def verify_headings(doc):
    """Confirma que os títulos 'Eixo 1' .. 'Eixo 8' aparecem em ordem no documento."""
    found = []
    for p in doc.paragraphs:
        m = re.match(r'^Eixo\s+([1-8])\b', p.text.strip())
        if m:
            found.append(m.group(1))
    expected = [str(i) for i in range(1, 9)]
    if found != expected:
        raise AssertionError(f"Ordem inesperada de títulos de eixo no docx: {found!r} (esperado {expected!r})")


def extract_distinctive(table9):
    """Tabela 9 -> { '1': texto_pt, ..., '8': texto_pt }."""
    if len(table9.rows) != 9:
        raise AssertionError(f"Tabela 9 esperada com 9 linhas (cabeçalho + 8 eixos), obtido {len(table9.rows)}")
    out = {}
    for axis_num in range(1, 9):
        axis_id = str(axis_num)
        raw = table9.rows[axis_num].cells[0].text.strip()
        if not raw.startswith(f'Eixo {axis_num}.'):
            raise AssertionError(f"Linha {axis_num} da Tabela 9 não começa com 'Eixo {axis_num}.': {raw[:40]!r}")
        if axis_id in DISTINCTIVE_OVERRIDE:
            out[axis_id] = DISTINCTIVE_OVERRIDE[axis_id]
        else:
            body = re.sub(rf'^Eixo\s+{axis_num}\.\s*', '', raw)
            out[axis_id] = clean_cell(body)
    return out


def extract_axes(doc, en_map):
    if len(doc.tables) != EXPECTED_TABLES:
        raise AssertionError(f"Esperadas {EXPECTED_TABLES} tabelas no docx, encontradas {len(doc.tables)}")
    verify_headings(doc)
    distinctive_pt = extract_distinctive(doc.tables[9])

    missing_keys = []

    def require_en(key):
        val = en_map.get(key)
        if not val or not isinstance(val, str) or not val.strip():
            missing_keys.append(key)
            return ''
        return re.sub(r'\bCP2B\b', 'CP2b', val.strip())

    result = {}
    for axis_num in range(1, 9):
        axis_id = str(axis_num)
        table = doc.tables[axis_num]
        items = []
        for idx, row in enumerate(table.rows[1:]):
            cells = [clean_cell(c.text) for c in row.cells]
            if len(cells) < 4 or not any(cells):
                continue
            area_pt = FIXES.get((axis_id, idx, 'area'), cells[0])
            area_desc_pt = FIXES.get((axis_id, idx, 'areaDescription'), cells[1])
            comp_pt = FIXES.get((axis_id, idx, 'competency'), cells[2])
            desc_pt = FIXES.get((axis_id, idx, 'description'), cells[3])
            items.append({
                'area': {'pt': area_pt, 'en': require_en(f'{axis_id}.{idx}.area')},
                'areaDescription': {'pt': area_desc_pt, 'en': require_en(f'{axis_id}.{idx}.areaDescription')},
                'competency': {'pt': comp_pt, 'en': require_en(f'{axis_id}.{idx}.competency')},
                'description': {'pt': desc_pt, 'en': require_en(f'{axis_id}.{idx}.description')},
            })
        result[axis_id] = {
            'distinctive': {
                'pt': distinctive_pt[axis_id],
                'en': require_en(f'{axis_id}.distinctive'),
            },
            'items': items,
        }

    if missing_keys:
        raise KeyError(
            f"Faltam {len(missing_keys)} traduções em scripts/data/axis-competencies.en.json: "
            + ', '.join(missing_keys[:10])
        )
    return result


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    src = Path(sys.argv[1])
    script_dir = Path(__file__).resolve().parent
    en_path = script_dir / 'data' / 'axis-competencies.en.json'
    en_map = json.loads(en_path.read_text(encoding='utf-8'))

    doc = docx.Document(src)
    data = extract_axes(doc, en_map)

    out_dir = script_dir.parent / 'src' / 'data' / 'generated'
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / 'axisCompetencies.js'
    js = (
        "// GERADO — não editar à mão.\n"
        "// Gerado por scripts/extract-axis-competencies.py a partir do documento\n"
        "// de validação das competências dos 8 Eixos do CP2b (outubro/2026) e\n"
        "// das traduções em scripts/data/axis-competencies.en.json.\n"
        f"export const axisCompetencies = {json.dumps(data, ensure_ascii=False, indent=2)};\n"
    )
    out_path.write_text(js, encoding='utf-8')

    total_items = sum(len(v['items']) for v in data.values())
    print(f"axisCompetencies.js: {len(data)} axes, {total_items} competencies, {len(data)} distinctive statements")


if __name__ == '__main__':
    main()
