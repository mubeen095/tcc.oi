// TCC roadmap graph engine.
// Renders a roadmap.sh-style tree diagram from TCC-authored outline data.
// All layout is computed at build time; the browser only handles interaction.

// TCC design tokens (dark shell, white type, #0057DE accent).
export const PALETTE = {
  canvas: "#070707",
  sectionFill: "rgba(255,255,255,.02)",
  sectionStroke: "rgba(255,255,255,.35)",
  topic: "#ffffff",
  topicHover: "#e8edf7",
  subtopic: "#101010",
  subtopicHover: "#171717",
  subtopicStroke: "rgba(255,255,255,.4)",
  button: "#ffffff",
  buttonHover: "#0057DE",
  buttonInk: "#0a0a0a",
  edge: "rgba(47,123,255,.85)",
  accent: "#0057DE",
  focus: "#2f7bff",
  ink: "#ffffff",
};

const SIZES = {
  title: { w: 0, h: 46 },
  topic: { w: 230, h: 46 },
  subtopic: { w: 210, h: 40 },
  button: { w: 210, h: 46 },
};

const X = {
  topicOffset: 168,
  subOffset: 398,
  sectionHalf: 560,
  spine: 0,
};

const TOPIC_STEP = 132;
const SUB_GAP = 54;
const PHASE_PAD_TOP = 96;
const PHASE_PAD_BOTTOM = 58;

export function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "topic";
}

export function normalizeGraph(raw, fallbackTitle = "Roadmap", options = {}) {
  const title = raw.title || fallbackTitle;
  const { idMap = {}, strictIds = false } = options;
  const used = new Set();
  const uniqueId = (path, preferred, label) => {
    const frozen = idMap[path];
    if (!preferred && !frozen && strictIds) {
      throw new Error(`Missing frozen ID for ${raw.slug || title} at ${path}`);
    }
    let base = preferred || frozen || slugify(label);
    let id = base;
    let n = 2;
    while (used.has(id)) id = `${base}-${n++}`;
    used.add(id);
    return id;
  };

  const phases = (raw.phases || []).map((phase, pi) => {
    const ph = Array.isArray(phase) ? { title: phase[0], topics: phase[1] || [] } : phase;
    const phasePath = `p${pi + 1}`;
    const topics = (ph.topics || []).map((topic, ti) => {
      const t = Array.isArray(topic)
        ? { label: topic[0], subs: topic[1] || [], summary: topic[2] || "" }
        : topic;
      const label = t.label;
      const topicPath = `${phasePath}.t${ti + 1}`;
      const id = uniqueId(topicPath, t.id, label);
      const rawSubs = Array.isArray(t.subs)
        ? t.subs
        : String(t.subs || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
      const subs = rawSubs.map((sub, si) => {
        const s = Array.isArray(sub) ? { label: sub[0], summary: sub[1] || "" } : typeof sub === "string" ? { label: sub, summary: "" } : sub;
        return {
          id: uniqueId(`${topicPath}.s${si + 1}`, s.id, `${label} ${s.label}`),
          label: s.label,
          summary: s.summary || "",
          note: s.note || null,
          refs: s.refs || [],
        };
      });
      return {
        id,
        label,
        summary: t.summary || "",
        note: t.note || null,
        refs: t.refs || [],
        subs,
        phaseIndex: pi,
        phaseTitle: ph.title,
      };
    });
    return {
      id: ph.id || idMap[phasePath] || `phase-${raw.slug || slugify(title)}-${pi + 1}`,
      title: ph.title || `Phase ${pi + 1}`,
      outcome: ph.outcome || "",
      topics,
    };
  });

  return {
    id: raw.id || `roadmap-${raw.slug || slugify(title)}`,
    slug: raw.slug || "",
    title,
    description: raw.description || raw.mapDescription || "",
    author: raw.author || "TCC Learning Team",
    contentStatus: raw.contentStatus || (raw.reviewed ? "curated" : "outline"),
    attribution: raw.attribution || "",
    phaseLede: raw.phaseLede || "",
    related: (raw.related || []).slice(),
    mapDescription: raw.mapDescription || "",
    reviewed: raw.reviewed || "",
    references: raw.references || [],
    legacyIdMap: raw.legacyIdMap || {},
    phases,
  };
}

function bezier(x1, y1, x2, y2) {
  const mid = (x1 + x2) / 2;
  return `M${round(x1)},${round(y1)} C${round(mid)},${round(y1)} ${round(mid)},${round(y2)} ${round(x2)},${round(y2)}`;
}

const round = (n) => Math.round(n * 100) / 100;

export function layoutGraph(graph) {
  const nodes = [];
  const edges = [];
  const sections = [];
  const allTopics = graph.phases.flatMap((phase) => phase.topics);
  const allSubs = allTopics.flatMap((topic) => topic.subs);
  const maxTopicLines = Math.max(1, ...allTopics.map((topic) => wrapLabel(topic.label, 22).length));
  const maxSubLines = Math.max(1, ...allSubs.map((sub) => wrapLabel(sub.label, 23).length));
  const maxOutcomeLines = Math.max(
    1,
    ...graph.phases.map((phase) => wrapLabel(phase.outcome || "", 62).length)
  );
  const topicH = Math.max(SIZES.topic.h, maxTopicLines * 17 + 16);
  const subH = Math.max(SIZES.subtopic.h, maxSubLines * 15 + 14);
  const subGap = Math.max(SUB_GAP, subH + 12);
  const topicStep = Math.max(
    TOPIC_STEP,
    topicH + 46,
    ...allTopics.map((topic) => (topic.subs.length - 1) * subGap + subH + 46)
  );
  const phasePadTop = PHASE_PAD_TOP + (maxOutcomeLines - 1) * 16;

  let y = 0;
  const titleNode = { kind: "title", label: graph.title, x: 0, y: 0, w: 0, h: SIZES.title.h };
  nodes.push(titleNode);
  y += 78;

  const spineStart = y - 8;

  graph.phases.forEach((phase, pi) => {
    const sectionTop = y;
    const labelNode = {
      kind: "label",
      label: phase.title,
      index: pi + 1,
      x: -X.sectionHalf + 24,
      y: sectionTop + 34,
    };
    nodes.push(labelNode);
    y = sectionTop + phasePadTop;

    phase.topics.forEach((topic, ti) => {
      const side = ti % 2 === 0 ? 1 : -1;
      const topicX = X.topicOffset * side;
      const topicNode = {
        kind: "topic",
        id: topic.id,
        label: topic.label,
        summary: topic.summary,
        subs: topic.subs,
        phase: phase.title,
        x: topicX,
        y,
        w: SIZES.topic.w,
        h: topicH,
        side,
      };
      nodes.push(topicNode);

      const innerX = topicX - (SIZES.topic.w / 2) * side;
      edges.push({ d: bezier(0, y, innerX, y), dashed: false });

      const subCount = topic.subs.length;
      const firstSubY = y - ((subCount - 1) * subGap) / 2;
      topic.subs.forEach((sub, si) => {
        const subY = firstSubY + si * subGap;
        const subX = X.subOffset * side;
        const subNode = {
          kind: "subtopic",
          id: sub.id,
          label: sub.label,
          summary: sub.summary,
          parent: topic.label,
          parentId: topic.id,
          phase: phase.title,
          x: subX,
          y: subY,
          w: SIZES.subtopic.w,
          h: subH,
          side,
        };
        nodes.push(subNode);
        const outerX = topicX + (SIZES.topic.w / 2) * side;
        const subInnerX = subX - (SIZES.subtopic.w / 2) * side;
        edges.push({
          d: `M${round(outerX)},${round(y)} C${round(outerX + 44 * side)},${round(y)} ${round(subInnerX - 44 * side)},${round(subY)} ${round(subInnerX)},${round(subY)}`,
          dashed: true,
        });
      });

      y += topicStep;
    });

    const sectionBottom = y - topicStep + PHASE_PAD_BOTTOM;
    sections.push({
      x: -X.sectionHalf,
      y: sectionTop,
      w: X.sectionHalf * 2,
      h: sectionBottom - sectionTop,
      label: phase.title,
      outcome: phase.outcome || "",
      index: pi + 1,
    });
    y = sectionBottom + 34;
  });

  const spineEnd = y - 40;
  edges.unshift({ d: `M0,${round(spineStart)} L0,${round(spineEnd)}`, dashed: false });

  return {
    width: X.sectionHalf * 2 + 40,
    height: y + 20,
    viewBox: `${-X.sectionHalf - 20} -30 ${X.sectionHalf * 2 + 40} ${y + 60}`,
    sections,
    nodes,
    edges,
  };
}

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function nodeAttrs(node) {
  return `data-node-id="${esc(node.id)}" data-node-type="${node.kind}" data-title="${esc(node.label)}" tabindex="0" role="button" aria-label="${esc(node.label)}. Open topic details"`;
}

function wrapLabel(label, maxChars) {
  const words = String(label).trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  words.forEach((word) => {
    while (word.length > maxChars) {
      if (line) { lines.push(line); line = ""; }
      lines.push(word.slice(0, maxChars));
      word = word.slice(maxChars);
    }
    if (!line) line = word;
    else if ((line + " " + word).length <= maxChars) line += " " + word;
    else { lines.push(line); line = word; }
  });
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

function svgText(x, yCenter, label, maxChars, lineHeight, attrs) {
  const lines = wrapLabel(label, maxChars);
  const spans = lines
    .map((line, i) => {
      const ty = round(yCenter + (i - (lines.length - 1) / 2) * lineHeight);
      return `<tspan x="${round(x)}" y="${ty}">${esc(line)}</tspan>`;
    })
    .join("");
  return `<text x="${round(x)}" y="${round(yCenter)}" text-anchor="${attrs.anchor || "middle"}" dominant-baseline="middle" class="${attrs.class || ""}" font-size="${attrs.size}">${spans}</text>`;
}

export function renderGraphSvg(graph, layout) {
  const parts = [];
  const description =
    graph.mapDescription || `Open any ${graph.title} node to read its concept, run its exercise and mark your status.`;

  parts.push(
    `<svg class="rmg-svg rmg-svg-desktop" viewBox="${layout.viewBox}" role="group" aria-labelledby="rmg-svg-title rmg-svg-desc" preserveAspectRatio="xMidYMin meet">`
  );
  parts.push(`<title id="rmg-svg-title">Interactive map: ${esc(graph.title)}</title>`);
  parts.push(`<desc id="rmg-svg-desc">${esc(description)}</desc>`);

  // sections first (behind everything)
  for (const s of layout.sections) {
    parts.push(
      `<g class="rmg-section" id="rmg-phase-${s.index}" data-section-index="${s.index}" data-phase-index="${s.index}">
        <rect x="${round(s.x)}" y="${round(s.y)}" width="${round(s.w)}" height="${round(s.h)}" rx="16" fill="${PALETTE.sectionFill}" stroke="${PALETTE.sectionStroke}" stroke-width="1.4"></rect>
        <text x="${round(s.x + 26)}" y="${round(s.y + 34)}" class="rmg-section-label" font-size="21">${esc(String(s.index).padStart(2, "0"))}. ${esc(s.label)}</text>
        ${s.outcome ? svgText(s.x + 26, s.y + 58 + (wrapLabel(s.outcome, 62).length - 1) * 7.5, s.outcome, 62, 15, { anchor: "start", size: 12.5, class: "rmg-section-outcome" }) : ""}
      </g>`
    );
  }

  // edges
  for (const e of layout.edges) {
    parts.push(
      `<path d="${e.d}" fill="none" stroke="${PALETTE.edge}" stroke-width="2.2" stroke-linecap="round"${
        e.dashed ? ' stroke-dasharray="0.8 8"' : ""
      }></path>`
    );
  }

  // title
  parts.push(
    `<g class="rmg-title"><text x="0" y="0" text-anchor="middle" font-size="30" class="rmg-title-text">${esc(
      graph.title
    )}</text></g>`
  );

  // nodes
  for (const node of layout.nodes) {
    if (node.kind === "topic") {
      const x = node.x - node.w / 2;
      const y = node.y - node.h / 2;
      parts.push(
        `<g class="rmg-node rmg-topic" ${nodeAttrs(node)}>
          <rect x="${round(x)}" y="${round(y)}" width="${node.w}" height="${node.h}" rx="8" fill="${PALETTE.topic}" stroke="#ffffff" stroke-width="1.5"></rect>
          ${svgText(node.x, node.y, node.label, 22, 17, { size: 17 })}
        </g>`
      );
    } else if (node.kind === "subtopic") {
      const x = node.x - node.w / 2;
      const y = node.y - node.h / 2;
      parts.push(
        `<g class="rmg-node rmg-subtopic" ${nodeAttrs(node)}>
          <rect x="${round(x)}" y="${round(y)}" width="${node.w}" height="${node.h}" rx="8" fill="${PALETTE.subtopic}" stroke="${PALETTE.subtopicStroke}" stroke-width="1.4"></rect>
          ${svgText(node.x, node.y, node.label, 23, 15, { size: 14.5 })}
        </g>`
      );
    }
  }

  parts.push(`</svg>`);
  return parts.join("\n");
}

// Narrow, single-column layout used below the mobile breakpoint. It carries
// the same phases, nodes, ids and edge count as the desktop tree; only the
// geometry changes so labels wrap and every node remains a comfortable tap
// target without sideways page scrolling.
const NARROW = {
  width: 320,
  sectionX: 8,
  sectionW: 304,
  spineX: 26,
  labelX: 52,
  centerX: 176,
  subX: 184,
  topicW: 264,
  topicH: 58,
  subW: 248,
  subH: 54,
  subGap: 12,
  topicGap: 22,
};

export function layoutGraphNarrow(graph) {
  const nodes = [];
  const edges = [];
  const sections = [];
  const maxOutcomeLines = Math.max(
    1,
    ...graph.phases.map((phase) => wrapLabel(phase.outcome || "", 30).length)
  );
  const phaseHeader = 78 + (maxOutcomeLines - 1) * 16;

  nodes.push({ kind: "title", label: graph.title, x: NARROW.spineX, y: 0, w: 0, h: 46 });
  let y = 78;
  const spineStart = y - 12;

  graph.phases.forEach((phase, pi) => {
    const sectionTop = y;
    y = sectionTop + phaseHeader;
    let phaseBottom = y;

    phase.topics.forEach((topic) => {
      const topicTop = y;
      const topicCenter = topicTop + NARROW.topicH / 2;
      const topicLeft = NARROW.centerX - NARROW.topicW / 2;
      const topicBottom = topicTop + NARROW.topicH;

      nodes.push({
        kind: "topic",
        id: topic.id,
        label: topic.label,
        summary: topic.summary,
        subs: topic.subs,
        phase: phase.title,
        x: NARROW.centerX,
        y: topicCenter,
        w: NARROW.topicW,
        h: NARROW.topicH,
      });
      edges.push({
        d: `M${NARROW.spineX},${round(topicCenter)} L${round(topicLeft)},${round(topicCenter)}`,
        dashed: false,
      });

      const subCenters = topic.subs.map(
        (_, si) => topicBottom + 16 + NARROW.subH / 2 + si * (NARROW.subH + NARROW.subGap)
      );
      const subLeft = NARROW.subX - NARROW.subW / 2;
      topic.subs.forEach((sub, si) => {
        const subCenter = subCenters[si];
        nodes.push({
          kind: "subtopic",
          id: sub.id,
          label: sub.label,
          summary: sub.summary,
          parent: topic.label,
          parentId: topic.id,
          phase: phase.title,
          x: NARROW.subX,
          y: subCenter,
          w: NARROW.subW,
          h: NARROW.subH,
        });
        edges.push({
          d: `M${round(NARROW.centerX)},${round(topicBottom)} C${round(NARROW.centerX)},${round(topicBottom + 12)} ${round(subLeft - 12)},${round(subCenter - 12)} ${round(subLeft)},${round(subCenter)}`,
          dashed: true,
        });
      });

      phaseBottom = topic.subs.length
        ? subCenters[subCenters.length - 1] + NARROW.subH / 2
        : topicBottom;
      y = phaseBottom + NARROW.topicGap;
    });

    const sectionBottom = y - NARROW.topicGap + 28;
    sections.push({
      x: NARROW.sectionX,
      y: sectionTop,
      w: NARROW.sectionW,
      h: sectionBottom - sectionTop,
      label: phase.title,
      outcome: phase.outcome || "",
      index: pi + 1,
      count: phase.topics.length + phase.topics.reduce((n, t) => n + t.subs.length, 0),
    });
    y = sectionBottom + 18;
  });

  const spineEnd = y - 28;
  edges.unshift({
    d: `M${NARROW.spineX},${round(spineStart)} L${NARROW.spineX},${round(spineEnd)}`,
    dashed: false,
  });

  return {
    width: NARROW.width,
    height: y + 20,
    viewBox: `0 -30 ${NARROW.width} ${y + 60}`,
    sections,
    nodes,
    edges,
  };
}

export function renderGraphSvgNarrow(graph, layout) {
  const parts = [];
  const description =
    graph.mapDescription || `Open any ${graph.title} node to read its concept, run its exercise and mark your status.`;

  parts.push(
    `<svg class="rmg-svg rmg-svg-mobile" viewBox="${layout.viewBox}" role="group" aria-labelledby="rmg-m-svg-title rmg-m-svg-desc" preserveAspectRatio="xMidYMin meet">`
  );
  parts.push(`<title id="rmg-m-svg-title">Interactive map: ${esc(graph.title)}</title>`);
  parts.push(`<desc id="rmg-m-svg-desc">${esc(description)}</desc>`);

  for (const s of layout.sections) {
    const label = `${String(s.index).padStart(2, "0")}. ${s.label}`;
    parts.push(
      `<g class="rmg-section" id="rmg-phase-m-${s.index}" data-phase-index="${s.index}">
        <rect x="${round(s.x)}" y="${round(s.y)}" width="${round(s.w)}" height="${round(s.h)}" rx="16" fill="${PALETTE.sectionFill}" stroke="${PALETTE.sectionStroke}" stroke-width="1.4"></rect>
        ${svgText(NARROW.labelX, s.y + 30, label, 26, 18, { anchor: "start", size: 18, class: "rmg-section-label" })}
        ${s.outcome ? svgText(NARROW.labelX, s.y + 66 + (wrapLabel(s.outcome, 30).length - 1) * 8, s.outcome, 30, 16, { anchor: "start", size: 15, class: "rmg-section-outcome" }) : ""}
        <text x="300" y="${round(s.y + 30)}" text-anchor="end" class="rmg-phase-count" data-phase-count="${s.index}" font-size="15">0/${s.count}</text>
      </g>`
    );
  }

  for (const e of layout.edges) {
    parts.push(
      `<path d="${e.d}" fill="none" stroke="${PALETTE.edge}" stroke-width="2.2" stroke-linecap="round"${
        e.dashed ? ' stroke-dasharray="0.8 8"' : ""
      }></path>`
    );
  }

  parts.push(`<g class="rmg-title">${svgText(NARROW.spineX, 0, graph.title, 34, 26, { anchor: "start", size: 24, class: "rmg-title-text" })}</g>`);

  for (const node of layout.nodes) {
    if (node.kind === "topic") {
      const x = round(node.x - node.w / 2);
      const y = round(node.y - node.h / 2);
      parts.push(
        `<g class="rmg-node rmg-topic" ${nodeAttrs(node)}>
          <rect x="${x}" y="${y}" width="${node.w}" height="${node.h}" rx="8" fill="${PALETTE.topic}" stroke="#ffffff" stroke-width="1.5"></rect>
          ${svgText(node.x, node.y, node.label, 28, 19, { size: 16.5 })}
        </g>`
      );
    } else if (node.kind === "subtopic") {
      const x = round(node.x - node.w / 2);
      const y = round(node.y - node.h / 2);
      parts.push(
        `<g class="rmg-node rmg-subtopic" ${nodeAttrs(node)}>
          <rect x="${x}" y="${y}" width="${node.w}" height="${node.h}" rx="8" fill="${PALETTE.subtopic}" stroke="${PALETTE.subtopicStroke}" stroke-width="1.4"></rect>
          ${svgText(node.x, node.y, node.label, 30, 17, { size: 14.5 })}
        </g>`
      );
    }
  }

  parts.push(`</svg>`);
  return parts.join("\n");
}

export function graphDataForClient(graph) {
  const topics = [];
  for (const phase of graph.phases) {
    for (const topic of phase.topics) {
      topics.push({
        id: topic.id,
        label: topic.label,
        summary: topic.summary,
        note: topic.note,
        refs: topic.refs || [],
        phase: phase.title,
        subs: topic.subs.map((s) => ({
          id: s.id,
          label: s.label,
          summary: s.summary,
          note: s.note,
          refs: s.refs || [],
        })),
      });
      for (const sub of topic.subs) {
        topics.push({
          id: sub.id,
          label: sub.label,
          summary: sub.summary,
          note: sub.note,
          refs: sub.refs || [],
          phase: phase.title,
          parent: topic.label,
          parentId: topic.id,
        });
      }
    }
  }
  return {
    id: graph.id,
    slug: graph.slug,
    title: graph.title,
    description: graph.description,
    author: graph.author,
    contentStatus: graph.contentStatus,
    mapDescription: graph.mapDescription,
    reviewed: graph.reviewed,
    references: graph.references,
    legacyIdMap: graph.legacyIdMap,
    phases: graph.phases.map((phase) => ({
      id: phase.id,
      title: phase.title,
      outcome: phase.outcome,
      count: phase.topics.length + phase.topics.reduce((n, t) => n + t.subs.length, 0),
    })),
    topics,
  };
}

export function renderGraphSection({ graph, item }) {
  const layout = layoutGraph(graph);
  const svg = renderGraphSvg(graph, layout);
  const narrowLayout = layoutGraphNarrow(graph);
  const narrowSvg = renderGraphSvgNarrow(graph, narrowLayout);
  const data = graphDataForClient(graph);
  const mapDescription =
    graph.mapDescription || `Open any ${graph.title} node to read its concept, run its exercise and mark your status.`;
  const topicCount = graph.phases.reduce(
    (n, p) => n + p.topics.length + p.topics.reduce((m, t) => m + t.subs.length, 0),
    0
  );

  const chips = graph.phases
    .map(
      (phase, i) =>
        `<button type="button" class="rmg-chip" data-phase="${i + 1}">${String(i + 1).padStart(2, "0")} ${esc(phase.title)}</button>`
    )
    .join("");

  return `          <!-- INTERACTIVE ROADMAP GRAPH -->
          <section class="rmg-band" id="roadmap-map" aria-labelledby="rmg-heading">
            <div class="rmg-wrap">
              <div class="rmg-head">
                <div>
                  <p class="rmg-eyebrow">Interactive tree diagram</p>
                  <h2 class="rmg-heading" id="rmg-heading">The ${esc(item.title)} map</h2>
                  <p class="rmg-sub">${esc(mapDescription)} Mark nodes Learning, Done, or Skip; progress stays on this device.</p>
                </div>
                <div class="rmg-progress" aria-live="polite">
                  <div class="rmg-progress-top">
                    <span class="rmg-progress-label">Your progress</span>
                    <span class="rmg-progress-count"><strong id="rmg-done">0</strong> of ${topicCount} nodes</span>
                  </div>
                  <div class="rmg-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Roadmap progress">
                    <span id="rmg-bar-fill" style="width:0%"></span>
                  </div>
                  <div class="rmg-progress-foot">
                    <span id="rmg-progress-note">Nothing marked yet</span>
                    <button type="button" class="rmg-reset" id="rmg-reset">Reset</button>
                  </div>
                </div>
              </div>

              <div class="rmg-panel">
                <div class="rmg-toolbar">
                  <label class="rmg-find">
                    <span aria-hidden="true">&#8981;</span>
                    <span class="sr-only">Find a topic</span>
                    <input type="search" id="rmg-filter" placeholder="Find a topic in this map…" autocomplete="off" />
                    <em id="rmg-match-count" aria-live="polite"></em>
                  </label>
                  <div class="rmg-chips" role="group" aria-label="Jump to a stage">${chips}</div>
                  <div class="rmg-zoom" role="group" aria-label="Zoom">
                    <button type="button" id="rmg-zoom-out" aria-label="Zoom out">&minus;</button>
                    <button type="button" id="rmg-zoom-fit">Fit</button>
                    <button type="button" id="rmg-zoom-in" aria-label="Zoom in">+</button>
                    <button type="button" id="rmg-expand" aria-pressed="false">Expand</button>
                  </div>
                </div>

                <div class="rmg-legendbar">
                  <div class="rmg-legend" aria-label="Legend">
                    <span><i class="rmg-swatch rmg-swatch-topic"></i>Topic</span>
                    <span><i class="rmg-swatch rmg-swatch-sub"></i>Subtopic</span>
                    <span><i class="rmg-swatch rmg-swatch-done"></i>Done</span>
                    <span><i class="rmg-swatch rmg-swatch-learning"></i>Learning</span>
                    <span><i class="rmg-swatch rmg-swatch-skip"></i>Skip</span>
                  </div>
                  <span class="rmg-pan-hint" aria-hidden="true">Drag to pan · Ctrl/⌘ + scroll to zoom</span>
                </div>

                <div class="rmg-canvas rmg-canvas-desktop" id="rmg-canvas" tabindex="0" aria-label="Scrollable roadmap diagram">
${svg}
                </div>
                <div class="rmg-canvas rmg-canvas-mobile" id="rmg-canvas-mobile" tabindex="0" aria-label="Scrollable roadmap diagram">
${narrowSvg}
                </div>
              </div>

              <p class="rmg-note">Drag to pan on desktop or tap a node on touch screens. Progress is stored in your browser only.</p>
            </div>
          </section>

          <script type="application/json" id="rmg-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

export function renderGraphDrawer() {
  return `          <div class="rmg-drawer" id="rmg-drawer" hidden>
            <div class="rmg-drawer-backdrop" id="rmg-backdrop"></div>
            <aside class="rmg-drawer-panel" role="dialog" aria-modal="true" aria-labelledby="rmg-drawer-title">
              <div class="rmg-drawer-head">
                <div>
                  <p class="rmg-drawer-kicker" id="rmg-drawer-kicker">Topic</p>
                  <h2 class="rmg-drawer-title" id="rmg-drawer-title">Topic</h2>
                  <p class="rmg-drawer-phase" id="rmg-drawer-phase"></p>
                </div>
                <div class="rmg-drawer-actions">
                  <button type="button" class="rmg-drawer-copy" id="rmg-copy-link">Copy link</button>
                  <button type="button" class="rmg-drawer-close" id="rmg-drawer-close" aria-label="Close topic details">&times;</button>
                </div>
              </div>
              <div class="rmg-drawer-body">
                <p class="rmg-drawer-status" id="rmg-drawer-status" hidden></p>
                <p class="rmg-drawer-summary" id="rmg-drawer-summary"></p>
                <div class="rmg-status" role="group" aria-label="Topic status">
                  <button type="button" data-status="learning" id="rmg-status-learning">Learning <kbd>L</kbd></button>
                  <button type="button" data-status="done" id="rmg-status-done">Done <kbd>D</kbd></button>
                  <button type="button" data-status="skip" id="rmg-status-skip">Skip <kbd>S</kbd></button>
                </div>
                <div class="rmg-drawer-block" id="rmg-why-block" hidden>
                  <h3>Why it matters</h3>
                  <p class="rmg-drawer-text" id="rmg-drawer-why"></p>
                </div>
                <div class="rmg-drawer-block" id="rmg-bullets-block" hidden>
                  <h3>What to cover</h3>
                  <ul id="rmg-drawer-bullets"></ul>
                </div>
                <div class="rmg-drawer-block" id="rmg-exercise-block" hidden>
                  <h3>Safe exercise</h3>
                  <p class="rmg-drawer-text" id="rmg-drawer-exercise"></p>
                </div>
                <div class="rmg-drawer-block" id="rmg-insight-block" hidden>
                  <h3>Practitioner note</h3>
                  <p class="rmg-drawer-text" id="rmg-drawer-insight"></p>
                </div>
                <div class="rmg-drawer-block" id="rmg-refs-block" hidden>
                  <h3>Primary references</h3>
                  <div class="rmg-drawer-links" id="rmg-drawer-refs"></div>
                </div>
                <div class="rmg-drawer-nav">
                  <button type="button" id="rmg-prev">&larr; Previous</button>
                  <button type="button" id="rmg-next">Next &rarr;</button>
                </div>
              </div>
            </aside>
          </div>`;
}

export const GRAPH_STYLES = `
      /* ── Interactive roadmap tree ── */
      .rmg-band { padding: 46px clamp(16px, 5vw, 64px) 40px; background: #000000; border-bottom: 1px solid rgba(255,255,255,0.08); }
      .rmg-wrap { max-width: 1180px; margin: 0 auto; }
      .rmg-head { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 28px; align-items: end; margin-bottom: 22px; }
      .rmg-eyebrow { font-family:'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif !important; font-size: 11px; letter-spacing: 0.22em; text-transform: uppercase; color: rgba(255,255,255,0.62); margin-bottom: 12px; }
      .rmg-heading { font-family:\'Inter\', system-ui, -apple-system, \'Segoe UI\', sans-serif !important; font-size: clamp(30px, 3.8vw, 46px); font-weight: 400; letter-spacing: -0.01em; line-height: 1.04; margin-bottom: 12px; }
      .rmg-sub { max-width: 46em; font-size: 14px; line-height: 1.65; color: rgba(255,255,255,0.66); }
      .rmg-progress { padding: 16px; border: 1px solid rgba(255,255,255,0.16); border-radius: 16px; background: rgba(255,255,255,0.02); }
      .rmg-progress-top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
      .rmg-progress-label { font-family:\'Inter\', system-ui, -apple-system, \'Segoe UI\', sans-serif !important; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: rgba(255,255,255,0.62); }
      .rmg-progress-count { font-size: 12px; color: rgba(255,255,255,0.66); }
      .rmg-progress-count strong { color: #fff; font-size: 14px; }
      .rmg-bar { height: 8px; border-radius: 999px; background: rgba(255,255,255,0.1); overflow: hidden; }
      .rmg-bar span { display: block; height: 100%; width: 0; border-radius: inherit; background: linear-gradient(90deg, #0057DE, #2f7bff); transition: width 0.25s ease; }
      .rmg-progress-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 10px; }
      .rmg-progress-foot span { font-family:\'Inter\', system-ui, -apple-system, \'Segoe UI\', sans-serif !important; font-size: 11px; color: rgba(255,255,255,0.62); }
      .rmg-reset { border: 1px solid rgba(255,255,255,0.32); background: none; color: rgba(255,255,255,0.82); border-radius: 999px; min-height: 44px; padding: 0 16px; font-family:inherit !important; font-size: 12px; cursor: pointer; }
      .rmg-reset:hover { color: #fff; border-color: rgba(255,255,255,0.7); }

      .rmg-panel { border: 1px solid rgba(255,255,255,0.16); border-radius: 16px; background: #0a0a0a; overflow: hidden; }
      .rmg-toolbar { display: flex; flex-wrap: nowrap; align-items: center; gap: 12px; padding: 12px 14px; border-bottom: 1px solid rgba(255,255,255,0.08); background: #0d0d0d; }
      .rmg-find { position: relative; flex: 0 1 240px; min-width: 150px; }
      .rmg-find span[aria-hidden] { position: absolute; left: 13px; top: 50%; transform: translateY(-50%); font-size: 14px; color: rgba(255,255,255,0.6); pointer-events: none; }
      .rmg-find input { width: 100%; height: 44px; padding: 0 74px 0 34px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.24); background: #111; color: #fff; font-family:inherit !important; font-size: 13px; outline: none; }
      .rmg-find input::placeholder { color: rgba(255,255,255,0.6); }
      .rmg-find input:focus { border-color: #2f7bff; box-shadow: 0 0 0 3px rgba(47,123,255,0.2); }
      .rmg-find em { position: absolute; right: 13px; top: 50%; transform: translateY(-50%); font-family:\'Inter\', system-ui, -apple-system, \'Segoe UI\', sans-serif !important; font-size: 11px; font-style: normal; color: rgba(255,255,255,0.62); }
      .rmg-chips { display: flex; flex-wrap: nowrap; gap: 6px; flex: 1 1 auto; min-width: 0; overflow-x: auto; scrollbar-width: none; }
      .rmg-chips::-webkit-scrollbar { display: none; }
      .rmg-chip { flex: 0 0 auto; white-space: nowrap; border: 1px solid rgba(255,255,255,0.26); background: rgba(255,255,255,0.03); color: rgba(255,255,255,0.8); border-radius: 999px; min-height: 44px; padding: 0 14px; font-family:\'Inter\', system-ui, -apple-system, \'Segoe UI\', sans-serif !important; font-size: 11px; letter-spacing: 0.04em; text-transform: uppercase; cursor: pointer; }
      .rmg-chip:hover { border-color: rgba(255,255,255,0.6); color: #fff; }
      .rmg-chip.is-active, .rmg-chip[aria-current="true"] { background: #fff; border-color: #fff; color: #0a0a0a; }
      .rmg-legendbar { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 18px; padding: 10px 16px; border-bottom: 1px solid rgba(255,255,255,0.08); background: #0b0b0b; }
      .rmg-legend { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; font-family:'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif !important; font-size: 11px; letter-spacing: 0.04em; text-transform: uppercase; color: rgba(255,255,255,0.62); }
      .rmg-legend span { display: inline-flex; align-items: center; gap: 6px; }
      .rmg-swatch { width: 14px; height: 14px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.28); display: inline-block; flex: 0 0 auto; }
      .rmg-swatch-topic { background: #fff; }
      .rmg-swatch-sub { background: #101010; border-color: rgba(255,255,255,0.4); }
      .rmg-swatch-done { background: #0057DE; border: 2px solid #8fc0ff; }
      .rmg-swatch-learning { background: #0f2f66; border: 2px dashed #8fc0ff; }
      .rmg-swatch-skip { background: #141414; border: 2px dotted rgba(255,255,255,0.55); }
      .rmg-pan-hint { margin-left: auto; font-family:\'Inter\', system-ui, -apple-system, \'Segoe UI\', sans-serif !important; font-size: 11px; color: rgba(255,255,255,0.5); }
      .rmg-zoom { display: inline-flex; align-items: center; gap: 4px; margin-left: auto; flex: 0 0 auto; }
      .rmg-zoom button { min-width: 44px; height: 44px; padding: 0 10px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.26); background: rgba(255,255,255,0.03); color: rgba(255,255,255,0.88); font-family:\'Inter\', system-ui, -apple-system, \'Segoe UI\', sans-serif !important; font-size: 13px; line-height: 1; cursor: pointer; }
      .rmg-zoom button:hover { border-color: rgba(255,255,255,0.6); color: #fff; }

      .rmg-canvas { overflow: auto; max-height: min(74vh, 860px); padding: 16px 12px 10px; background: #070707; scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.28) transparent; overscroll-behavior: contain; cursor: grab; }
      .rmg-canvas.is-dragging { cursor: grabbing; }
      .rmg-canvas.is-expanded { max-height: none; }
      .rmg-svg { display: block; width: 100%; height: auto; font-family:\'Inter\', system-ui, -apple-system, \'Segoe UI\', sans-serif !important; }
      .rmg-title-text { font-family:\'Inter\', system-ui, -apple-system, \'Segoe UI\', sans-serif !important; font-size: 30px; fill: #fff; font-weight: 400; letter-spacing: -0.01em; }
      .rmg-section-label { font-family:\'Inter\', system-ui, -apple-system, \'Segoe UI\', sans-serif !important; font-size: 21px; fill: rgba(255,255,255,0.88); font-weight: 400; }
      .rmg-section-outcome { fill: rgba(255,255,255,0.62); font-family:\'Inter\', system-ui, -apple-system, \'Segoe UI\', sans-serif !important; }
      .rmg-node { cursor: pointer; }
      .rmg-node:focus { outline: none; }
      .rmg-node:focus rect { stroke: #2f7bff; stroke-width: 3; }
      .rmg-topic rect { transition: fill 0.15s ease; }
      .rmg-topic:hover rect { fill: #e8edf7; }
      .rmg-subtopic rect { transition: fill 0.15s ease, stroke 0.15s ease; }
      .rmg-subtopic:hover rect { fill: #171717; stroke: rgba(255,255,255,0.55); }
      .rmg-topic text { fill: #0a0a0a; }
      .rmg-subtopic text { fill: #e6e6e6; }
      .rmg-node text { pointer-events: none; }
      .rmg-node.is-match rect { stroke: #2f7bff; stroke-width: 3.5; }
      .rmg-node.is-dim { opacity: 0.16; }
      .rmg-node[data-status="done"] rect { fill: #0057DE; stroke: #8fc0ff; stroke-width: 3; stroke-dasharray: none; }
      .rmg-node[data-status="done"] text { fill: #fff; }
      .rmg-node[data-status="learning"] rect { fill: #0f2f66; stroke: #8fc0ff; stroke-width: 2.5; stroke-dasharray: 6 4; }
      .rmg-node[data-status="learning"] text { fill: #dce9ff; }
      .rmg-node[data-status="skip"] rect { fill: #141414; stroke: rgba(255,255,255,0.4); stroke-width: 2; stroke-dasharray: 2 5; }
      .rmg-node[data-status="skip"] text { fill: rgba(255,255,255,0.62); text-decoration: line-through; }

      .rmg-canvas-mobile { display: none; max-height: none; padding: 14px 8px 8px; overscroll-behavior-x: contain; overscroll-behavior-y: auto; touch-action: pan-y; }
      .rmg-svg-mobile { width: 100%; height: auto; }
      .rmg-svg-mobile .rmg-title-text { font-size: 24px; }
      .rmg-svg-mobile .rmg-section-label { font-size: 18px; }
      .rmg-phase-count { fill: rgba(255,255,255,0.62); font-family:\'Inter\', system-ui, -apple-system, \'Segoe UI\', sans-serif !important; }

      .rmg-note { margin-top: 12px; font-family:'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif !important; font-size: 11px; line-height: 1.6; color: rgba(255,255,255,0.62); }


      .rmg-drawer[hidden] { display: none; }
      .rmg-drawer-block[hidden], .rmg-drawer-status[hidden] { display: none; }
      .rmg-drawer { position: fixed; inset: 0; z-index: 120; }
      .rmg-drawer-backdrop { position: absolute; inset: 0; background: rgba(0,0,0,0.62); backdrop-filter: blur(3px); }
      .rmg-drawer-panel { position: absolute; top: 0; right: 0; height: 100%; width: min(600px, 100%); display: flex; flex-direction: column; background: #000000; border-left: 1px solid rgba(255,255,255,0.12); box-shadow: -24px 0 60px rgba(0,0,0,0.55); overflow-y: auto; }
      .rmg-drawer-head { position: sticky; top: 0; z-index: 2; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 24px 24px 18px; border-bottom: 1px solid rgba(255,255,255,0.08); background: #000000; }
      .rmg-drawer-kicker { font-family:\'Inter\', system-ui, -apple-system, \'Segoe UI\', sans-serif !important; font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #2f7bff; margin-bottom: 8px; }
      .rmg-drawer-title { font-family:\'Inter\', system-ui, -apple-system, \'Segoe UI\', sans-serif !important; font-size: clamp(24px, 3.4vw, 32px); font-weight: 400; letter-spacing: -0.01em; line-height: 1.1; }
      .rmg-drawer-phase { margin-top: 8px; font-size: 12.5px; color: rgba(255,255,255,0.62); }
      .rmg-drawer-close { flex-shrink: 0; width: 44px; height: 44px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.3); background: none; color: #fff; font-size: 22px; line-height: 1; cursor: pointer; }
      .rmg-drawer-close:hover { background: rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.7); }
      .rmg-drawer-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
      .rmg-drawer-copy { min-height: 44px; padding: 0 14px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.3); background: none; color: rgba(255,255,255,0.82); font-family:inherit !important; font-size: 12px; cursor: pointer; }
      .rmg-drawer-copy:hover { background: rgba(255,255,255,0.08); color: #fff; border-color: rgba(255,255,255,0.7); }
      .rmg-drawer-body { padding: 22px 24px 34px; display: grid; gap: 22px; }
      .rmg-drawer-status { font-family:'DM Mono', ui-monospace, monospace !important; font-size: 10.5px; letter-spacing: 0.08em; text-transform: uppercase; color: #8fc0ff; }
      .rmg-drawer-summary { font-size: 14px; line-height: 1.7; color: rgba(255,255,255,0.78); }
      .rmg-drawer-text { margin: 0; font-size: 13.5px; line-height: 1.65; color: rgba(255,255,255,0.74); }
      .rmg-status { display: flex; flex-wrap: wrap; gap: 8px; }
      .rmg-status button { display: inline-flex; align-items: center; gap: 7px; min-height: 44px; padding: 0 16px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.3); background: rgba(255,255,255,0.03); color: #fff; font-family:inherit !important; font-size: 13px; font-weight: 500; }
      .rmg-status button:hover { border-color: rgba(255,255,255,0.7); }
      .rmg-status button.is-active[data-status="learning"] { background: #0f2f66; border: 2px dashed #8fc0ff; color: #dce9ff; }
      .rmg-status button.is-active[data-status="done"] { background: #0057DE; border: 3px solid #8fc0ff; color: #fff; }
      .rmg-status button.is-active[data-status="skip"] { background: #141414; border: 2px dotted rgba(255,255,255,0.55); color: rgba(255,255,255,0.72); }
      .rmg-status kbd { border: 1px solid currentColor; border-radius: 4px; padding: 0 4px; font-family:'DM Mono', ui-monospace, SFMono-Regular, Menlo, monospace !important; font-size: 10px; opacity: 0.75; }
      .rmg-drawer-block h3 { font-size: 11px; font-family:\'Inter\', system-ui, -apple-system, \'Segoe UI\', sans-serif !important; letter-spacing: 0.16em; text-transform: uppercase; color: rgba(255,255,255,0.62); margin-bottom: 10px; }
      .rmg-drawer-block ul { list-style: none; display: grid; gap: 8px; }
      .rmg-drawer-block li { position: relative; padding-left: 18px; font-size: 13.5px; line-height: 1.55; color: rgba(255,255,255,0.74); }
      .rmg-drawer-block li::before { content: ""; position: absolute; left: 2px; top: 0.58em; width: 7px; height: 7px; border-radius: 2px; background: #2f7bff; }
      .rmg-drawer-links { display: grid; gap: 8px; }
      .rmg-drawer-links a { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 44px; padding: 0 14px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.16); background: rgba(255,255,255,0.02); font-size: 13px; color: rgba(255,255,255,0.88); }
      .rmg-drawer-links a:hover { border-color: rgba(47,123,255,0.7); background: rgba(47,123,255,0.06); color: #fff; }
      .rmg-drawer-nav { display: flex; justify-content: space-between; gap: 10px; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 16px; }
      .rmg-drawer-nav button { min-height: 44px; padding: 0 16px; border: 1px solid rgba(255,255,255,0.3); background: none; color: rgba(255,255,255,0.82); border-radius: 999px; font-family:inherit !important; font-size: 13px; cursor: pointer; }
      .rmg-drawer-nav button:hover { color: #fff; border-color: rgba(255,255,255,0.7); }
      .rmg-drawer-nav button[disabled] { opacity: 0.4; cursor: not-allowed; }

      @media (max-width: 900px) {
        .rmg-head { grid-template-columns: 1fr; align-items: start; }
        .rmg-progress { max-width: 420px; }
      }
      @media (max-width: 767px) {
        .rmg-band { padding: 32px 16px 30px; }
        .rmg-canvas-desktop { display: none; }
        .rmg-canvas-mobile { display: block; }
        .rmg-toolbar { flex-wrap: wrap; padding: 10px 12px; }
        .rmg-find { flex: 1 1 100%; min-width: 0; }
        .rmg-zoom { order: 2; margin-left: 0; }
        .rmg-chips { display: flex; order: 3; flex: 1 1 100%; padding-bottom: 2px; }
        .rmg-legendbar { padding: 10px 14px; }
        .rmg-legend { font-size: 11px; gap: 8px 14px; }
        .rmg-pan-hint { display: none; }
        .rmg-drawer-panel { width: 100%; }
      }
      @media (prefers-reduced-motion: reduce) {
        .rmg-bar span, .rmg-topic rect, .rmg-subtopic rect { transition: none; }
      }
`;

export const GRAPH_SCRIPT = `
      (function () {
        var dataEl = document.getElementById('rmg-data');
        if (!dataEl) return;
        var payload;
        try { payload = JSON.parse(dataEl.textContent); } catch (e) { return; }
        var slug = payload.slug || 'roadmap';
        var byId = {};
        payload.topics.forEach(function (t) { byId[t.id] = t; });
        var order = payload.topics.map(function (t) { return t.id; });
        var phases = payload.phases || [];
        var phaseIds = {};
        payload.topics.forEach(function (t) {
          if (!phaseIds[t.phase]) phaseIds[t.phase] = [];
          phaseIds[t.phase].push(t.id);
        });

        var STORE = 'tcc.roadmapProgress.v1';
        function readAll() {
          try { return JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { return {}; }
        }
        function writeAll(v) {
          try { localStorage.setItem(STORE, JSON.stringify(v)); } catch (e) {}
        }
        var state = readAll()[slug] || {};
        if (typeof state !== 'object' || Array.isArray(state)) state = {};

        // Label-derived ids from older pages become aliases of the authored ids.
        // Migrate silently so saved statuses survive a renamed node; stale keys
        // are ignored by the counters below.
        var legacyIdMap = payload.legacyIdMap || {};
        var migrated = false;
        Object.keys(legacyIdMap).forEach(function (oldId) {
          var newId = legacyIdMap[oldId];
          if (state[oldId] === undefined || !byId[newId]) return;
          if (state[newId] === undefined) state[newId] = state[oldId];
          delete state[oldId];
          migrated = true;
        });
        if (migrated) {
          var all = readAll();
          all[slug] = state;
          writeAll(all);
        }

        var total = payload.topics.length;
        var doneEl = document.getElementById('rmg-done');
        var barEl = document.getElementById('rmg-bar-fill');
        var barWrap = document.querySelector('.rmg-bar');
        var noteEl = document.getElementById('rmg-progress-note');
        var resetEl = document.getElementById('rmg-reset');
        var nodes = Array.prototype.slice.call(document.querySelectorAll('.rmg-node[data-node-id]'));
        var mobileMQ = window.matchMedia ? window.matchMedia('(max-width: 767px)') : null;
        function isMobileLayout() { return !!(mobileMQ && mobileMQ.matches); }
        function activeSvg() {
          return document.querySelector(isMobileLayout() ? '.rmg-svg-mobile' : '.rmg-svg-desktop') || document.querySelector('.rmg-svg');
        }
        function activeCanvas() {
          return document.getElementById(isMobileLayout() ? 'rmg-canvas-mobile' : 'rmg-canvas');
        }
        function activeNodes() {
          var svg = activeSvg();
          return svg ? Array.prototype.slice.call(svg.querySelectorAll('.rmg-node[data-node-id]')) : [];
        }
        function nodeInActive(id) {
          var list = activeNodes();
          for (var i = 0; i < list.length; i++) {
            if (list[i].getAttribute('data-node-id') === id) return list[i];
          }
          return null;
        }
        function phaseSection(index) {
          var svg = activeSvg();
          return svg ? svg.querySelector('[data-phase-index="' + index + '"]') : null;
        }

        function currentId(id) {
          return Object.prototype.hasOwnProperty.call(byId, id);
        }
        function doneCount() {
          return Object.keys(state).filter(function (k) { return currentId(k) && state[k] === 'done'; }).length;
        }
        function learningCount() {
          return Object.keys(state).filter(function (k) { return currentId(k) && state[k] === 'learning'; }).length;
        }
        function paintProgress() {
          var done = doneCount();
          var learning = learningCount();
          var pct = total ? Math.round((done / total) * 100) : 0;
          if (doneEl) doneEl.textContent = String(done);
          if (barEl) barEl.style.width = pct + '%';
          if (barWrap) barWrap.setAttribute('aria-valuenow', String(pct));
          if (noteEl) {
            if (!done && !learning) noteEl.textContent = 'Nothing marked yet';
            else noteEl.textContent = done + ' done · ' + learning + ' learning · ' + pct + '%';
          }
          Array.prototype.forEach.call(document.querySelectorAll('[data-phase-count]'), function (el) {
            var idx = Number(el.getAttribute('data-phase-count')) - 1;
            var p = phases[idx];
            if (!p) return;
            var ids = phaseIds[p.title] || [];
            var d = ids.filter(function (id) { return state[id] === 'done'; }).length;
            el.textContent = d + '/' + ids.length;
          });
        }
        function paintNodes() {
          nodes.forEach(function (n) {
            var id = n.getAttribute('data-node-id');
            var status = state[id];
            if (status) n.setAttribute('data-status', status);
            else n.removeAttribute('data-status');
            var label = n.getAttribute('data-title') || id;
            n.setAttribute(
              'aria-label',
              label + (status ? '. Status: ' + status : '') + '. Open topic details'
            );
          });
        }
        function save() {
          var all = readAll();
          if (Object.keys(state).length) all[slug] = state;
          else delete all[slug];
          writeAll(all);
          paintNodes();
          paintProgress();
          if (openId) paintStatusButtons(openId);
        }

        // ---- drawer ----
        var drawer = document.getElementById('rmg-drawer');
        var backdrop = document.getElementById('rmg-backdrop');
        var closeBtn = document.getElementById('rmg-drawer-close');
        var copyBtn = document.getElementById('rmg-copy-link');
        var titleEl = document.getElementById('rmg-drawer-title');
        var kickerEl = document.getElementById('rmg-drawer-kicker');
        var phaseEl = document.getElementById('rmg-drawer-phase');
        var summaryEl = document.getElementById('rmg-drawer-summary');
        var whyEl = document.getElementById('rmg-drawer-why');
        var bulletsEl = document.getElementById('rmg-drawer-bullets');
        var exerciseEl = document.getElementById('rmg-drawer-exercise');
        var insightEl = document.getElementById('rmg-drawer-insight');
        var refsEl = document.getElementById('rmg-drawer-refs');
        var refsBlock = document.getElementById('rmg-refs-block');
        var statusNoteEl = document.getElementById('rmg-drawer-status');
        var noteBlocks = {
          why: document.getElementById('rmg-why-block'),
          bullets: document.getElementById('rmg-bullets-block'),
          exercise: document.getElementById('rmg-exercise-block'),
          insight: document.getElementById('rmg-insight-block'),
        };
        var appShell = document.querySelector('.app-shell');
        var statusBtns = Array.prototype.slice.call(document.querySelectorAll('.rmg-status button'));
        var openId = null;
        var lastFocus = null;

        function noteFor(topic) {
          if (topic.note) return topic.note;
          // No invented study advice for outline nodes. The panel shows the
          // authored summary (if any) and an honest content-status label.
          return { what: topic.summary || '', why: '', learn: [], exercise: '', insight: '', outline: true };
        }
        function setShown(el, value) {
          if (!el) return;
          el.hidden = !value;
        }
        function setText(el, value) {
          if (!el) return;
          el.textContent = value || '';
        }
        function renderRefs(topic) {
          if (!refsEl || !refsBlock) return;
          var registry = payload.references || [];
          var ids = (topic.note && topic.note.refs) || topic.refs || [];
          refsEl.innerHTML = '';
          ids.forEach(function (id) {
            var ref = registry.filter(function (r) { return r.id === id; })[0];
            if (!ref) return;
            var a = document.createElement('a');
            a.href = ref.url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.textContent = ref.label;
            var arrow = document.createElement('span');
            arrow.setAttribute('aria-hidden', 'true');
            arrow.textContent = '↗';
            a.appendChild(arrow);
            refsEl.appendChild(a);
          });
          refsBlock.hidden = refsEl.children.length === 0;
        }
        function paintStatusButtons(id) {
          var status = state[id];
          statusBtns.forEach(function (b) {
            b.classList.toggle('is-active', b.getAttribute('data-status') === status);
            b.setAttribute('aria-pressed', String(b.getAttribute('data-status') === status));
          });
        }
        function expandFor(id) {
          var topic = byId[id];
          if (!topic) return;
          var idx = -1;
          phases.forEach(function (p, i) { if (p.title === topic.phase) idx = i; });
          if (idx < 0) return;
          revealElement(phaseSection(idx + 1));
        }
        function paintNav() {
          var i = order.indexOf(openId);
          if (prevBtn) prevBtn.disabled = i <= 0;
          if (nextBtn) nextBtn.disabled = i < 0 || i >= order.length - 1;
        }
        function reviewedLabel() {
          if (!payload.reviewed) return '';
          var d = new Date(payload.reviewed + 'T00:00:00Z');
          if (isNaN(d.getTime())) return payload.reviewed;
          return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
        }
        function setBackgroundInert(on) {
          if (!appShell) return;
          appShell.inert = on;
          if (on) appShell.setAttribute('aria-hidden', 'true');
          else appShell.removeAttribute('aria-hidden');
        }
        function openTopic(id, pushHash) {
          var topic = byId[id];
          if (!topic) return;
          var note = noteFor(topic);
          openId = id;
          expandFor(id);
          lastFocus = document.activeElement;
          kickerEl.textContent = topic.parent ? 'Subtopic · ' + topic.parent : 'Topic';
          titleEl.textContent = topic.label;
          phaseEl.textContent = topic.phase || '';
          if (reviewedLabel()) phaseEl.textContent += ' · Reviewed ' + reviewedLabel();
          setShown(statusNoteEl, Boolean(note.outline));
          setText(statusNoteEl, note.outline ? 'Outline node: ' + topic.label : '');
          setText(summaryEl, note.what);
          setShown(summaryEl, Boolean(note.what));
          setText(whyEl, note.why);
          setShown(noteBlocks.why, Boolean(note.why));
          bulletsEl.innerHTML = '';
          (note.learn || []).forEach(function (b) {
            var li = document.createElement('li');
            li.textContent = b;
            bulletsEl.appendChild(li);
          });
          setShown(noteBlocks.bullets, (note.learn || []).length > 0);
          setText(exerciseEl, note.exercise);
          setShown(noteBlocks.exercise, Boolean(note.exercise));
          setText(insightEl, note.insight);
          setShown(noteBlocks.insight, Boolean(note.insight));
          renderRefs(topic);
          setText(copyBtn, 'Copy link');
          paintStatusButtons(id);
          paintNav();
          drawer.hidden = false;
          setBackgroundInert(true);
          document.body.style.overflow = 'hidden';
          if (pushHash !== false) {
            try { history.replaceState(null, '', '#topic-' + id); } catch (e) {}
          }
          closeBtn.focus();
        }
        function closeDrawer(skipHash) {
          drawer.hidden = true;
          setBackgroundInert(false);
          document.body.style.overflow = '';
          openId = null;
          if (!skipHash) {
            try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
          }
          if (lastFocus && lastFocus.focus) lastFocus.focus();
        }
        function toggleStatus(status) {
          if (!openId || ['learning', 'done', 'skip'].indexOf(status) < 0) return;
          if (state[openId] === status) delete state[openId];
          else state[openId] = status;
          save();
        }
        function stepNode(dir) {
          if (!openId) return;
          var i = order.indexOf(openId);
          if (i === -1) return;
          var next = order[i + dir];
          if (!next) return;
          openTopic(next);
        }

        function openFromEvent(e) {
          var target = e.target.closest ? e.target.closest('[data-node-id]') : null;
          if (!target) return;
          e.preventDefault();
          openTopic(target.getAttribute('data-node-id'));
        }
        document.addEventListener('click', function (e) {
          if (Date.now() < suppressClickUntil) return;
          var target = e.target.closest ? e.target.closest('.rmg-node[data-node-id]') : null;
          if (target) openFromEvent(e);
        });
        document.addEventListener('keydown', function (e) {
          var node = e.target.closest ? e.target.closest('.rmg-node[data-node-id]') : null;
          if (node && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            openTopic(node.getAttribute('data-node-id'));
            return;
          }
          if (drawer.hidden) return;
          if (e.target && e.target.matches && e.target.matches('input,textarea,select,[contenteditable="true"]')) return;
          var k = e.key.toLowerCase();
          if (k === 'tab') {
            var panel = document.querySelector('.rmg-drawer-panel');
            var f = panel ? panel.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])') : [];
            f = Array.prototype.filter.call(f, function (el) { return el.offsetParent !== null; });
            if (!f.length) return;
            var first = f[0], last = f[f.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            return;
          }
          if (k === 'escape') { e.preventDefault(); closeDrawer(); }
          else if (k === 'l') { e.preventDefault(); toggleStatus('learning'); }
          else if (k === 'd') { e.preventDefault(); toggleStatus('done'); }
          else if (k === 's') { e.preventDefault(); toggleStatus('skip'); }
          else if (k === 'arrowright') { e.preventDefault(); stepNode(1); }
          else if (k === 'arrowleft') { e.preventDefault(); stepNode(-1); }
        });
        closeBtn.addEventListener('click', function () { closeDrawer(); });
        backdrop.addEventListener('click', function () { closeDrawer(); });
        if (copyBtn) copyBtn.addEventListener('click', function () {
          if (!openId) return;
          var url = location.href.split('#')[0] + '#topic-' + openId;
          function done(ok) {
            setText(copyBtn, ok ? 'Link copied' : 'Copy failed');
            window.setTimeout(function () { setText(copyBtn, 'Copy link'); }, 1800);
          }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
            return;
          }
          var input = document.createElement('textarea');
          input.value = url;
          input.setAttribute('readonly', '');
          input.style.position = 'fixed';
          input.style.opacity = '0';
          document.body.appendChild(input);
          input.select();
          var ok = false;
          try { ok = document.execCommand('copy'); } catch (e) {}
          document.body.removeChild(input);
          done(ok);
        });
        statusBtns.forEach(function (b) {
          b.addEventListener('click', function () { toggleStatus(b.getAttribute('data-status')); });
        });
        var prevBtn = document.getElementById('rmg-prev');
        var nextBtn = document.getElementById('rmg-next');
        if (prevBtn) prevBtn.addEventListener('click', function () { stepNode(-1); });
        if (nextBtn) nextBtn.addEventListener('click', function () { stepNode(1); });
        if (resetEl) resetEl.addEventListener('click', function () {
          if (!Object.keys(state).length) return;
          if (!window.confirm('Reset all progress on this roadmap?')) return;
          state = {};
          save();
        });

        // ---- filter ----
        var filter = document.getElementById('rmg-filter');
        var matchCountEl = document.getElementById('rmg-match-count');
        function applyFilter() {
          var q = (filter ? filter.value : '').trim().toLowerCase();
          var matchIds = {};
          nodes.forEach(function (n) {
            var label = (n.getAttribute('data-title') || '').toLowerCase();
            var match = !q || label.indexOf(q) !== -1;
            n.classList.toggle('is-dim', !!q && !match);
            n.classList.toggle('is-match', !!q && match);
            if (q && match) matchIds[n.getAttribute('data-node-id')] = 1;
          });
          var matches = Object.keys(matchIds).length;
          if (matchCountEl) matchCountEl.textContent = q ? matches + ' match' + (matches === 1 ? '' : 'es') : '';
          return matches;
        }
        function firstMatch() {
          var q = (filter ? filter.value : '').trim().toLowerCase();
          if (!q) return null;
          var list = activeNodes();
          for (var i = 0; i < list.length; i++) {
            var label = (list[i].getAttribute('data-title') || '').toLowerCase();
            if (label.indexOf(q) !== -1) return list[i];
          }
          return null;
        }
        function pageScroller() {
          return document.querySelector('.main-scroll') || document.scrollingElement || document.documentElement;
        }
        function revealElement(el) {
          var c = activeCanvas();
          if (!c || !el) return;
          var er = el.getBoundingClientRect();
          if (isMobileLayout()) {
            var sc = pageScroller();
            var sr = sc.getBoundingClientRect();
            var target = sc.scrollTop + er.top - sr.top - 24;
            if (sc.scrollTo) sc.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
            else sc.scrollTop = Math.max(0, target);
            return;
          }
          var cr = c.getBoundingClientRect();
          var inside = er.top >= cr.top && er.bottom <= cr.bottom && er.left >= cr.left && er.right <= cr.right;
          if (inside) return;
          c.scrollTo({
            top: c.scrollTop + (er.top - cr.top) - cr.height / 2 + er.height / 2,
            left: c.scrollLeft + (er.left - cr.left) - cr.width / 2 + er.width / 2,
            behavior: 'smooth'
          });
        }
        function revealNode(n) {
          if (!n) return;
          revealElement(nodeInActive(n.getAttribute('data-node-id')) || n);
        }
        if (filter) {
          filter.addEventListener('input', applyFilter);
          filter.addEventListener('keydown', function (e) {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            applyFilter();
            var n = firstMatch();
            if (!n) return;
            revealNode(n);
            openTopic(n.getAttribute('data-node-id'));
          });
        }

        // ---- phase chips + scroll spy ----
        var chips = Array.prototype.slice.call(document.querySelectorAll('.rmg-chip'));
        function phaseSections() {
          return chips.map(function (c, i) { return phaseSection(i + 1); });
        }
        function setActiveChip(index) {
          chips.forEach(function (c, i) {
            c.classList.toggle('is-active', i === index);
            if (i === index) c.setAttribute('aria-current', 'true');
            else c.removeAttribute('aria-current');
          });
        }
        function scrollToPhase(index) {
          var c = activeCanvas();
          if (!c) return;
          revealElement(phaseSection(index));
        }
        chips.forEach(function (c, i) {
          c.addEventListener('click', function () { scrollToPhase(i + 1); });
        });
        var spyTick = false;
        function spy() {
          spyTick = false;
          var c = activeCanvas();
          if (!c) return;
          var ref = isMobileLayout() ? pageScroller().getBoundingClientRect() : c.getBoundingClientRect();
          var secs = phaseSections();
          var active = 0;
          secs.forEach(function (s, i) {
            if (!s) return;
            var r = s.getBoundingClientRect();
            if (r.top - ref.top <= 90) active = i;
          });
          if (isMobileLayout()) {
            var sc = pageScroller();
            if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4) active = chips.length - 1;
          } else if (c.scrollTop + c.clientHeight >= c.scrollHeight - 4) {
            active = chips.length - 1;
          }
          setActiveChip(active);
        }
        Array.prototype.forEach.call(document.querySelectorAll('.rmg-canvas'), function (c) {
          c.addEventListener('scroll', function () {
            if (spyTick || c !== activeCanvas()) return;
            spyTick = true;
            window.requestAnimationFrame(spy);
          }, { passive: true });
        });
        function onPageScroll() {
          if (!isMobileLayout() || spyTick) return;
          spyTick = true;
          window.requestAnimationFrame(spy);
        }
        var scroller = pageScroller();
        if (scroller && scroller !== window) scroller.addEventListener('scroll', onPageScroll, { passive: true });
        window.addEventListener('scroll', onPageScroll, { passive: true });
        spy();

        // ---- zoom + expand ----
        var zoomByMode = { desktop: 1, mobile: 1 };
        var MIN_SVG_W = 900;
        var canvases = Array.prototype.slice.call(document.querySelectorAll('.rmg-canvas'));
        function currentZoom() { return zoomByMode[isMobileLayout() ? 'mobile' : 'desktop']; }
        function naturalWidth(c, svg) {
          if (!c) return MIN_SVG_W;
          var isMobileSvg = !!(svg && svg.classList.contains('rmg-svg-mobile'));
          var avail = Math.max(1, c.clientWidth - (isMobileSvg ? 16 : 24));
          return isMobileSvg ? avail : Math.max(avail, MIN_SVG_W);
        }
        function fitZoom() {
          var c = activeCanvas();
          var svg = activeSvg();
          if (!c) return 1;
          if (svg && svg.classList.contains('rmg-svg-mobile')) return 1;
          var avail = Math.max(1, c.clientWidth - 24);
          return Math.max(0.55, Math.min(1, avail / Math.max(avail, MIN_SVG_W)));
        }
        function applyZoom(next, anchor, resetScroll) {
          var c = activeCanvas();
          var svg = activeSvg();
          if (!svg || !c) return;
          var isMobileSvg = svg.classList.contains('rmg-svg-mobile');
          var cr = c.getBoundingClientRect();
          var ax = anchor ? anchor.x - cr.left : cr.width / 2;
          var ay = anchor ? anchor.y - cr.top : cr.height / 2;
          var ratioX = (c.scrollLeft + ax) / Math.max(1, c.scrollWidth);
          var ratioY = (c.scrollTop + ay) / Math.max(1, c.scrollHeight);
          var z = typeof next === 'number' ? next : currentZoom();
          z = isMobileSvg ? Math.max(1, Math.min(2.5, z)) : Math.max(0.55, Math.min(2.2, z));
          zoomByMode[isMobileLayout() ? 'mobile' : 'desktop'] = z;
          svg.style.width = Math.round(naturalWidth(c, svg) * z) + 'px';
          window.requestAnimationFrame(function () {
            if (resetScroll && isMobileSvg) {
              c.scrollLeft = 0;
              c.scrollTop = 0;
              return;
            }
            c.scrollLeft = ratioX * c.scrollWidth - ax;
            if (!isMobileSvg) c.scrollTop = ratioY * c.scrollHeight - ay;
          });
        }
        var zin = document.getElementById('rmg-zoom-in');
        var zout = document.getElementById('rmg-zoom-out');
        var zfit = document.getElementById('rmg-zoom-fit');
        var expandBtn = document.getElementById('rmg-expand');
        if (zin) zin.addEventListener('click', function () { applyZoom(currentZoom() + 0.15); });
        if (zout) zout.addEventListener('click', function () { applyZoom(currentZoom() - 0.15); });
        if (zfit) zfit.addEventListener('click', function () { applyZoom(fitZoom(), null, true); });
        if (expandBtn) {
          expandBtn.addEventListener('click', function () {
            var c = activeCanvas();
            if (!c) return;
            var open = c.classList.toggle('is-expanded');
            expandBtn.textContent = open ? 'Collapse' : 'Expand';
            expandBtn.setAttribute('aria-pressed', String(open));
          });
        }

        // ---- pan + pinch/ctrl zoom ----
        var suppressClickUntil = 0;
        var pointers = {};
        var pinch = null;
        var pan = null;
        function pointerDistance(a, b) {
          return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
        }
        canvases.forEach(function (c) {
          c.addEventListener('pointerdown', function (e) {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
            var ids = Object.keys(pointers);
            if (ids.length === 2) {
              var a = pointers[ids[0]], b = pointers[ids[1]];
              pinch = {
                distance: pointerDistance(a, b),
                zoom: currentZoom(),
                midpoint: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
              };
              pan = null;
              c.classList.remove('is-dragging');
              return;
            }
            pan = { id: e.pointerId, canvas: c, x: e.clientX, y: e.clientY, sl: c.scrollLeft, st: c.scrollTop, moved: false };
          });
          c.addEventListener('pointermove', function (e) {
            if (pointers[e.pointerId]) pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
            if (pinch && Object.keys(pointers).length >= 2) {
              var ids = Object.keys(pointers);
              var d = pointerDistance(pointers[ids[0]], pointers[ids[1]]);
              var mid = { x: (pointers[ids[0]].x + pointers[ids[1]].x) / 2, y: (pointers[ids[0]].y + pointers[ids[1]].y) / 2 };
              applyZoom(pinch.zoom * (d / Math.max(1, pinch.distance)), mid);
              return;
            }
            if (!pan || pan.id !== e.pointerId) return;
            var dx = e.clientX - pan.x;
            var dy = e.clientY - pan.y;
            if (!pan.moved && Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
            pan.moved = true;
            pan.canvas.classList.add('is-dragging');
            pan.canvas.scrollLeft = pan.sl - dx;
            if (!pan.canvas.classList.contains('rmg-canvas-mobile')) pan.canvas.scrollTop = pan.st - dy;
          });
          function endPointer(e) {
            delete pointers[e.pointerId];
            if (pan && pan.id === e.pointerId) {
              if (pan.moved) suppressClickUntil = Date.now() + 350;
              pan.canvas.classList.remove('is-dragging');
              pan = null;
            }
            if (Object.keys(pointers).length < 2) pinch = null;
          }
          c.addEventListener('pointerup', endPointer);
          c.addEventListener('pointercancel', endPointer);
          c.addEventListener('wheel', function (e) {
            if (!(e.ctrlKey || e.metaKey)) return;
            e.preventDefault();
            applyZoom(currentZoom() + (e.deltaY < 0 ? 0.1 : -0.1), { x: e.clientX, y: e.clientY });
          }, { passive: false });
        });

        // ---- keyboard node navigation ----
        document.addEventListener('keydown', function (e) {
          if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.key) === -1) return;
          if (!drawer.hidden) return;
          var cur = e.target && e.target.closest ? e.target.closest('.rmg-node[data-node-id]') : null;
          if (!cur) return;
          e.preventDefault();
          var cr = cur.getBoundingClientRect();
          var cx = cr.left + cr.width / 2;
          var cy = cr.top + cr.height / 2;
          var best = null;
          var bestScore = Infinity;
          activeNodes().forEach(function (n) {
            if (n === cur) return;
            var r = n.getBoundingClientRect();
            var nx = r.left + r.width / 2;
            var ny = r.top + r.height / 2;
            var dx = nx - cx;
            var dy = ny - cy;
            var ok = (e.key === 'ArrowRight' && dx > 8) || (e.key === 'ArrowLeft' && dx < -8) || (e.key === 'ArrowDown' && dy > 8) || (e.key === 'ArrowUp' && dy < -8);
            if (!ok) return;
            var primary = (e.key === 'ArrowLeft' || e.key === 'ArrowRight') ? Math.abs(dx) : Math.abs(dy);
            var secondary = (e.key === 'ArrowLeft' || e.key === 'ArrowRight') ? Math.abs(dy) : Math.abs(dx);
            var score = primary + secondary * 2.2;
            if (score < bestScore) { bestScore = score; best = n; }
          });
          if (best) {
            best.focus();
            revealNode(best);
          }
        });

        // ---- deep link ----
        function openHash() {
          var h = location.hash || '';
          if (h.indexOf('#topic-') === 0) {
            var id = decodeURIComponent(h.slice(7));
            if (legacyIdMap[id] && byId[legacyIdMap[id]]) {
              id = legacyIdMap[id];
              try { history.replaceState(null, '', '#topic-' + id); } catch (e) {}
            }
            if (byId[id]) openTopic(id, false);
          } else if (!drawer.hidden) {
            closeDrawer(true);
          }
        }
        window.addEventListener('hashchange', openHash);
        var zoomTick = false;
        function refreshZoom() {
          if (zoomTick) return;
          zoomTick = true;
          window.requestAnimationFrame(function () { zoomTick = false; applyZoom(currentZoom()); });
        }
        window.addEventListener('resize', refreshZoom);
        if (mobileMQ && mobileMQ.addEventListener) mobileMQ.addEventListener('change', refreshZoom);
        else if (mobileMQ && mobileMQ.addListener) mobileMQ.addListener(refreshZoom);

        paintNodes();
        paintProgress();
        applyZoom(1);
        openHash();
      })();
`;
