#!/usr/bin/env node
// Turns a content file (JSON) into an editable draw.io file. No dependencies, Node 18+.
// Usage: node build-diagrams.mjs project.diagrams.json project.drawio
// The content says WHAT is in each page; this file owns positions, sizes and colours, so every
// project gets the same look and nothing overlaps.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const BOX = { width: 140, height: 60 };
const TEXT = 'text;html=1;whiteSpace=wrap;strokeColor=none;fillColor=none;align=left;verticalAlign=top;';
const PLAIN_BOX = 'rounded=0;whiteSpace=wrap;html=1;fontStyle=1;fontSize=11;';
const STYLE = {
  text: TEXT,
  box: PLAIN_BOX,
  group: `${PLAIN_BOX}strokeWidth=2;`,
  root: `${PLAIN_BOX}fillColor=#000000;fontColor=#FFFFFF;`,
  later: `${PLAIN_BOX}dashed=1;fontColor=#808080;strokeColor=#999999;`,
  decision: 'rhombus;whiteSpace=wrap;html=1;fontStyle=1;fontSize=10;',
  number: 'ellipse;whiteSpace=wrap;html=1;aspect=fixed;fontStyle=1;fillColor=#66FF66;',
  tree: 'rounded=1;arcSize=1;html=1;whiteSpace=wrap;align=left;verticalAlign=top;spacingLeft=16;spacingTop=10;fillColor=#ffffff;strokeColor=#d0d7de;strokeWidth=2;fontFamily=Consolas;fontSize=13;fontColor=#1f2328;',
  edge: 'edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;fontSize=10;',
};
const DOWN = 'exitX=0.5;exitY=1;exitDx=0;exitDy=0;entryX=0.5;entryY=0;entryDx=0;entryDy=0;';
const RIGHT = 'exitX=1;exitY=0.5;exitDx=0;exitDy=0;entryX=0;entryY=0.5;entryDx=0;entryDy=0;';

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const bold = (text, size) => `<b style="font-size:${size}px">${escape(text)}</b>`;
const textHeight = (text, width, lineHeight = 17) =>
  String(text).split('\n').reduce((lines, line) => lines + Math.max(1, Math.ceil((line.length * 6.6) / width)), 0) * lineHeight;

/** Collects the cells of one draw.io page. */
class Page {
  constructor(name) { this.name = name; this.cells = []; this.nextId = 2; }

  add(html, style, x, y, width, height) {
    const id = `c${this.nextId++}`;
    this.cells.push(`<mxCell id="${id}" parent="1" vertex="1" style="${style}" value="${escape(html)}"><mxGeometry x="${x}" y="${y}" width="${width}" height="${height}" as="geometry"/></mxCell>`);
    return id;
  }

  box(item, x, y, style = STYLE.box, size = BOX) {
    const note = item.note ? `<br><span style="font-weight:normal;font-size:9px">${escape(item.note)}</span>` : '';
    return this.add(escape(item.name) + note, item.later ? STYLE.later : style, x, y, size.width, size.height);
  }

  link(from, to, direction = '', label = '') {
    this.cells.push(`<mxCell id="c${this.nextId++}" parent="1" edge="1" source="${from}" target="${to}" style="${STYLE.edge}${direction}" value="${escape(escape(label))}"><mxGeometry relative="1" as="geometry"/></mxCell>`);
  }

  heading(title, subtitle, size = 32) {
    this.add(bold(title, size), STYLE.text, 40, 20, 1800, size + 18);
    if (subtitle) this.add(escape(subtitle), `${STYLE.text}fontSize=13;fontColor=#57606a;`, 40, size + 44, 1800, 30);
  }

  toXml(index) {
    return `<diagram id="page-${index + 1}" name="${escape(this.name)}"><mxGraphModel grid="1" gridSize="10" page="0" math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${this.cells.join('')}</root></mxGraphModel></diagram>`;
  }
}

// ---------------------------------------------------------------- page type: "folders"

function treeLines(node, prefix = '', connector = '') {
  const chip = (text, colours) => `&nbsp;&nbsp;<span style="${colours};font-size:11px;font-weight:bold">&nbsp;${escape(text)}&nbsp;</span>`;
  const isFolder = node.name.endsWith('/');
  const line = `<span style="color:#8c959f">${(prefix + connector).replace(/ /g, '&nbsp;')}</span>${isFolder ? '📁' : '📄'}&nbsp;`
    + `<span style="${isFolder ? 'color:#9a6700;font-weight:bold' : 'color:#0969da'}">${escape(node.name)}</span>`
    + (node.tag ? chip(node.tag, 'color:#1a7f37;background-color:#dafbe1') : '')
    + (node.warning ? chip(node.warning, 'color:#9a6700;background-color:#fff8c5') : '')
    + (node.note ? `&nbsp;&nbsp;<span style="color:#6e7781;font-size:11px"># ${escape(node.note)}</span>` : '');
  const below = connector === '' ? '' : prefix + (connector.startsWith('└') ? '    ' : '│   ');
  const children = node.children ?? [];
  return [line, ...children.flatMap((child, i) => treeLines(child, below, i === children.length - 1 ? '└── ' : '├── '))];
}

function drawFolders(page, content) {
  page.heading(content.title, content.subtitle);
  content.columns.forEach((blocks, column) => {
    const x = 40 + column * 920;
    let y = 140;
    for (const block of blocks) {
      const lines = treeLines(block.tree);
      const height = lines.length * 18 + 30;
      page.add(`${bold(block.title, 18)}<br><span style="color:#57606a">${escape(block.note ?? '')}</span>`, `${STYLE.text}fontSize=13;`, x, y, 860, 50);
      page.add(lines.join('<br>'), STYLE.tree, x, y + 55, 860, height);
      y += 55 + height + 40;
    }
  });
}

// ---------------------------------------------------------------- page type: "organogram"

function drawBranch(page, node, left, top, depth) {
  const children = node.children ?? [];
  const placed = [];
  let x = left;
  for (const child of children) {
    const branch = drawBranch(page, child, x, top + 150, depth + 1);
    placed.push(branch);
    x = branch.right;
  }
  const centre = placed.length ? (placed[0].centre + placed.at(-1).centre) / 2 : left + BOX.width / 2;
  const style = depth === 0 ? STYLE.root : depth === 1 ? STYLE.group : STYLE.box;
  const id = page.box(node, centre - BOX.width / 2, top, style);
  for (const child of placed) page.link(id, child.id, DOWN);
  return { id, centre, right: Math.max(x, left + BOX.width + 20), bottom: Math.max(top + BOX.height, ...placed.map((p) => p.bottom)) };
}

function drawFlow(page, flow, top) {
  page.add(bold(flow.title, 22), STYLE.text, 40, top, 1600, 40);
  const steps = new Map();
  flow.steps.forEach((step, index) => {
    const column = step.column ?? index;
    const row = step.row ?? 0;
    const x = 40 + column * 200;
    const y = top + 70 + row * 150;
    const id = step.decision
      ? page.box(step, x - 5, y - 15, STYLE.decision, { width: 150, height: 90 })
      : page.box(step, x, y);
    if (steps.has(step.id)) throw new Error(`Flow "${flow.title}": two steps have the id "${step.id}"`);
    steps.set(step.id, { id, column, row });
  });
  for (const [from, to, label] of flow.links) {
    const [source, target] = [from, to].map((key) => {
      if (!steps.has(key)) throw new Error(`Flow "${flow.title}": a link uses the unknown step "${key}"`);
      return steps.get(key);
    });
    const direction = source.row === target.row && target.column > source.column ? RIGHT
      : source.column === target.column && target.row > source.row ? DOWN : '';
    page.link(source.id, target.id, direction, label);
  }
  return top + 70 + (Math.max(...[...steps.values()].map((s) => s.row)) + 1) * 150;
}

function drawOrganogram(page, content) {
  page.heading(content.title, content.subtitle, 48);
  let y = drawBranch(page, content.root, 40, 160, 0).bottom + 120;
  for (const flow of content.flows ?? []) y = drawFlow(page, flow, y) + 30;
}

// ---------------------------------------------------------------- page type: "roadmap"

function drawSection(page, section, number, x, top) {
  const perRow = 8;
  page.add(bold(section.title, 20), `${STYLE.text}verticalAlign=middle;`, x, top, 520, 40);
  page.add(String(number).padStart(2, '0'), STYLE.number, x + 540, top, 40, 40);
  let y = top + 48;
  if (section.intro) {
    const height = textHeight(section.intro, 1100);
    page.add(escape(section.intro), STYLE.text, x, y, 1100, height + 10);
    y += height + 20;
  }
  const boxes = section.boxes ?? [];
  const size = { width: 120, height: 60 };
  const spacing = section.steps ? 150 : 138;
  const limit = section.steps ? 7 : perRow;
  let previous;
  boxes.forEach((box, index) => {
    const id = page.box(box, x + (index % limit) * spacing, y + Math.floor(index / limit) * 90, STYLE.box, size);
    if (section.steps && previous) page.link(previous, id, index % limit ? RIGHT : '');
    previous = id;
  });
  if (boxes.length) y += Math.ceil(boxes.length / limit) * 90;
  for (const [label, text] of section.rows ?? []) {
    const height = Math.max(24, textHeight(text, 930), textHeight(label, 130)) + 6;
    page.add(`<b>${escape(label)}</b>`, STYLE.text, x, y, 150, height);
    page.add(escape(text), STYLE.text, x + 160, y, 940, height);
    y += height;
  }
  return y + 50;
}

function drawRoadmap(page, content) {
  page.heading(content.title, content.subtitle);
  const columnBottom = [140, 140];
  content.sections.forEach((section, index) => {
    const column = columnBottom[0] <= columnBottom[1] ? 0 : 1;
    columnBottom[column] = drawSection(page, section, index + 1, 40 + column * 1250, columnBottom[column]);
  });
}

// ---------------------------------------------------------------- page type: "explanation"

function drawExplanation(page, content) {
  page.heading(content.title, content.subtitle);
  content.columns.forEach((topics, column) => {
    const x = 40 + column * 480;
    let y = 140;
    for (const topic of topics) {
      page.add(bold(topic.title, 16), STYLE.text, x, y, 420, 30);
      y += 34;
      if (topic.text) {
        const height = textHeight(topic.text, 420) + 12;
        page.add(escape(topic.text).replace(/\n/g, '<br>'), STYLE.text, x, y, 420, height);
        y += height;
      }
      let previous;
      for (const box of topic.boxes ?? []) {
        const id = page.box(box, x, y, STYLE.box, { width: 200, height: 60 });
        if (previous) page.link(previous, id, DOWN);
        previous = id;
        y += 90;
      }
      y += 24;
    }
  });
}

// ----------------------------------------------------------------

const DRAW = { folders: drawFolders, organogram: drawOrganogram, roadmap: drawRoadmap, explanation: drawExplanation };

export function buildDrawio(project) {
  const pages = project.pages.map((content, index) => {
    const draw = DRAW[content.type];
    if (!draw) throw new Error(`Page ${index + 1}: unknown type "${content.type}" (use ${Object.keys(DRAW).join(', ')})`);
    const page = new Page(`${index + 1}. ${content.name}`);
    draw(page, content);
    return page.toXml(index);
  });
  return `<mxfile host="app.diagrams.net">${pages.join('')}</mxfile>\n`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [input, output] = process.argv.slice(2);
  if (!input || !output) { console.error('Usage: node build-diagrams.mjs <content.json> <output.drawio>'); process.exit(1); }
  const project = JSON.parse(readFileSync(input, 'utf8'));
  writeFileSync(output, buildDrawio(project));
  console.log(`${output}: ${project.pages.length} pages`);
}
