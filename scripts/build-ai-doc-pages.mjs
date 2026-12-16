import fs from 'node:fs';
import path from 'node:path';

const docPath =
  'C:/Users/User/.grok/agent-host-daemon/projects/C-Users-User-Desktop-Inceptives-Digital-White-Theme/agent-tools/0901fd89-7346-48d2-8d59-85e60fb4500f.txt';
const root = path.resolve('src');
const dataDir = path.join(root, 'data', 'ai-service-pages');
const pagesRoot = path.join(root, 'pages');

const raw = fs.readFileSync(docPath, 'utf8').replace(/\r\n/g, '\n').replace(/\u00a0/g, ' ');
const chunks = raw.split(/\n(?=Meta [Tt]itle:)/).map((chunk) => chunk.trim()).filter(Boolean);

const META_RE =
  /^(Meta [Tt]itle|Meta [Dd]escription|Slug|URL slug|URL Slug|URL)\s*:\s*(.*)$/;
const LABEL_RE =
  /^(Primary CTA|Secondary CTA|Supporting CTA|CTA Button|CTA|Text Link|Micro-?copy|Eyebrow|Best for|Capabilities|Applications)\s*:\s*(.*)$/i;
const BARE_LABEL_RE =
  /^(Primary CTA|Secondary CTA|Supporting CTA|CTA Button|CTA|Text Link|Micro-?copy|Eyebrow)$/i;

function clean(value) {
  return value
    .replace(/\[[a-z]\]/gi, '')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function isHeading(line) {
  if (line.length < 2 || line.length > 120) return false;
  if (META_RE.test(line) || LABEL_RE.test(line) || BARE_LABEL_RE.test(line)) return false;
  if (/^[\*\-\u2022]/.test(line) || line.includes(' · ')) return false;
  const words = line.split(/\s+/);
  if (words.length > 16) return false;
  if (!/[A-Za-z]/.test(line)) return false;
  if (/[.!]$/.test(line)) {
    const periods = (line.match(/\./g) || []).length;
    if (periods > 2 || line.length > 100 || words.length > 14) return false;
    if (line.includes(',') && words.length > 10) return false;
    return true;
  }
  if (/\?$/.test(line)) return words.length <= 22 && line.length <= 150;
  return true;
}

function itemTitle(line) {
  const numbered = line.match(/^\d+\.\s+(.+)$/);
  if (!numbered) return isHeading(line) ? line : '';
  const rest = clean(numbered[1]);
  if (/\?$/.test(rest) && rest.length <= 180) return rest;
  if (/[.!]$/.test(rest)) return '';
  if (rest.split(/\s+/).length <= 18 && rest.length <= 120) return rest;
  return '';
}

function emptyItem(title = '') {
  return {
    title,
    subtitles: [],
    paragraphs: [],
    bullets: [],
    notes: [],
    ctas: [],
    microcopy: '',
    eyebrow: '',
  };
}

function pushLabel(item, key, value) {
  const label = clean(value);
  const name = key.toLowerCase().startsWith('micro') ? 'Microcopy' : key;
  if (!label && name !== 'Microcopy') return;
  if (name === 'Microcopy') item.microcopy = label;
  else if (/^eyebrow$/i.test(name)) item.eyebrow = label;
  else if (/^best for$|^capabilities$|^applications$/i.test(name)) item.notes.push(`${name}: ${label}`);
  else item.ctas.push({ kind: name, label });
}

function parseBlock(blockLines) {
  const items = [];
  let item = null;
  const ensure = () => {
    if (!item) {
      item = emptyItem();
      items.push(item);
    }
    return item;
  };
  const start = (title) => {
    item = emptyItem(title);
    items.push(item);
  };

  const lines = [];
  for (const original of blockLines) {
    const line = clean(original);
    if (!line || /^abc$/i.test(line) || /take this section from homepage/i.test(line)) continue;
    lines.push(line);
  }

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const label = line.match(LABEL_RE);
    if (label) {
      pushLabel(ensure(), label[1], label[2]);
      continue;
    }
    if (BARE_LABEL_RE.test(line)) {
      const next = lines[index + 1];
      const nextIsValue = Boolean(next) && !BARE_LABEL_RE.test(next) && !LABEL_RE.test(next);
      pushLabel(ensure(), line, nextIsValue ? lines[(index += 1)] : '');
      continue;
    }
    if (/^[\*\-\u2022]\s+/.test(line)) {
      ensure().bullets.push(clean(line.replace(/^[\*\-\u2022]\s+/, '')));
      continue;
    }
    if (line.includes(' · ')) {
      ensure().notes.push(line);
      continue;
    }
    const title = itemTitle(line);
    if (title) {
      if (!item || item.paragraphs.length || item.bullets.length || item.notes.length) start(title);
      else if (!item.title) item.title = title;
      else item.subtitles.push(title);
      continue;
    }
    ensure().paragraphs.push(line);
  }

  return items.filter(
    (entry) =>
      entry.title ||
      entry.paragraphs.length ||
      entry.bullets.length ||
      entry.notes.length ||
      entry.ctas.length ||
      entry.microcopy ||
      entry.eyebrow,
  );
}

function copyText(item) {
  return {
    eyebrow: item.eyebrow,
    title: item.title,
    subtitle: item.subtitles[0] || '',
    paragraphs: [...item.subtitles.slice(1), ...item.paragraphs],
    bullets: item.bullets,
    notes: item.notes,
    ctas: item.ctas,
    microcopy: item.microcopy,
  };
}

function asCard(item) {
  const card = copyText(item);
  return card;
}

function parsePage(chunk) {
  const lines = chunk.split('\n');
  let index = 0;
  const meta = { title: '', description: '', slug: '' };
  while (index < lines.length) {
    const line = lines[index].trim();
    if (!line) {
      index += 1;
      continue;
    }
    const match = line.match(META_RE);
    if (!match) break;
    const key = match[1].toLowerCase();
    if (key.startsWith('meta t')) meta.title = clean(match[2]);
    else if (key.startsWith('meta d')) meta.description = clean(match[2]);
    else meta.slug = match[2].trim().replace(/^\/+|\/+$/g, '');
    index += 1;
  }

  const blocks = [];
  let current = [];
  for (const line of lines.slice(index)) {
    if (!line.trim()) {
      if (current.length) blocks.push(current);
      current = [];
      continue;
    }
    current.push(line.trim());
  }
  if (current.length) blocks.push(current);

  const firstItems = blocks.length ? parseBlock(blocks[0]) : [];
  const heroSource = firstItems.shift() || emptyItem(meta.title);
  const hero = copyText(heroSource);
  if (!hero.title) hero.title = meta.title;

  const sections = [];
  const consume = (items) => {
    if (!items.length) return;
    let sectionItem = null;
    let cards = [];
    const flush = () => {
      if (!sectionItem && !cards.length) return;
      const base = sectionItem || emptyItem();
      const section = copyText(base);
      const faqs = [];
      const visibleCards = [];
      for (const card of cards) {
        if (card.title.endsWith('?')) {
          faqs.push({ q: card.title, a: [...card.paragraphs].join(' ') });
          continue;
        }
        visibleCards.push(card);
      }
      const emptyRun = visibleCards.length > 1 && visibleCards.every((card) => !card.paragraphs.length && !card.bullets.length);
      section.cards = emptyRun ? [] : visibleCards;
      if (emptyRun) section.bullets.push(...visibleCards.map((card) => card.title));
      section.faqs = faqs;
      if (!section.title && sections.length) {
        const previous = sections[sections.length - 1];
        previous.paragraphs.push(...section.paragraphs);
        previous.bullets.push(...section.bullets);
        previous.cards.push(...section.cards);
        previous.faqs.push(...section.faqs);
        previous.ctas.push(...section.ctas);
        return;
      }
      if (!section.title) section.title = 'Overview';
      sections.push(section);
    };

    for (const item of items) {
      if (!sectionItem) {
        sectionItem = item;
        continue;
      }
      cards.push(asCard(item));
    }
    flush();
  };

  if (firstItems.length) consume(firstItems);
  for (const block of blocks.slice(1)) consume(parseBlock(block));

  return {
    id: meta.slug,
    title: meta.title,
    description: meta.description || meta.title,
    hero,
    sections,
  };
}

fs.mkdirSync(dataDir, { recursive: true });
const pages = chunks.map(parsePage).filter((page) => page.id && page.title);

for (const page of pages) {
  const jsonPath = path.join(dataDir, `${page.id.replaceAll('/', '__')}.json`);
  fs.writeFileSync(jsonPath, JSON.stringify(page, null, 2));
  const filePath = path.join(pagesRoot, `${page.id}.astro`);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const importPath = `@data/ai-service-pages/${page.id.replaceAll('/', '__')}.json`;
  fs.writeFileSync(
    filePath,
    `---
import AiServicePage from '@components/pages/AiServicePage.astro';
import page from '${importPath}';
---

<AiServicePage page={page} />
`,
  );
}

for (const page of pages) {
  console.log(`\n# ${page.id}`);
  console.log(`  H1: ${page.hero.title}`);
  if (page.hero.subtitle) console.log(`  SUB: ${page.hero.subtitle}`);
  for (const section of page.sections) {
    const filled = section.cards.filter((card) => card.paragraphs.length).length;
    console.log(
      `  SEC: ${section.title} | p${section.paragraphs.length} c${section.cards.length} filled${filled} f${section.faqs.length} b${section.bullets.length}`,
    );
  }
}
console.log(`\nWrote ${pages.length} pages`);
