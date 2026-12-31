/* Roadmap data contract: stable IDs, deep links and storage schema.
 *
 * Generated guides can be edited by hand; these tests fail when a label
 * change silently renames a node and invalidates saved progress or a link.
 */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const CATALOG = path.join(ROOT, 'public/roadmaps/index.html');
const DETAIL = path.join(ROOT, 'public/roadmaps/ai-red-teaming/index.html');

async function graphApi() {
  return {
    getGraph: (await import('../scripts/roadmap-graphs/index.mjs')).getGraph,
    registry: (await import('../scripts/roadmap-graphs/ids.mjs')).ROADMAP_ID_REGISTRY,
  };
}

function catalogSlugs() {
  const html = fs.readFileSync(CATALOG, 'utf8');
  return [...new Set([...html.matchAll(/href="\/roadmaps\/([a-z0-9][a-z0-9-]*)\/"/g)].map((m) => m[1]))].sort();
}

test('frozen registry covers exactly the 100 catalog roadmaps', async () => {
  const { registry } = await graphApi();
  assert.strictEqual(Object.keys(registry).length, 100);
  assert.deepStrictEqual(Object.keys(registry).sort(), catalogSlugs());
});

test('every graph renders with its frozen IDs and no duplicates', async () => {
  const { getGraph, registry } = await graphApi();
  for (const [slug, paths] of Object.entries(registry)) {
    const graph = getGraph(slug);
    assert.ok(graph, `missing graph for ${slug}`);
    const seen = new Set();
    let i = 0;
    graph.phases.forEach((phase, pi) => {
      assert.strictEqual(phase.id, paths[`p${pi + 1}`], `${slug} phase ${pi + 1}`);
      assert.ok(!seen.has(phase.id), `${slug} duplicate phase ID ${phase.id}`);
      seen.add(phase.id);
      phase.topics.forEach((topic, ti) => {
        const tKey = `p${pi + 1}.t${ti + 1}`;
        assert.strictEqual(topic.id, paths[tKey], `${slug} ${tKey}`);
        assert.ok(!seen.has(topic.id), `${slug} duplicate node ID ${topic.id}`);
        seen.add(topic.id);
        topic.subs.forEach((sub, si) => {
          const sKey = `${tKey}.s${si + 1}`;
          assert.strictEqual(sub.id, paths[sKey], `${slug} ${sKey}`);
          assert.ok(!seen.has(sub.id), `${slug} duplicate node ID ${sub.id}`);
          seen.add(sub.id);
        });
      });
    });
  }
});

test('generated guide keeps the progress and deep-link contract', () => {
  const html = fs.readFileSync(DETAIL, 'utf8');
  assert.match(html, /tcc\.roadmapProgress\.v1/);
  assert.match(html, /#topic-/);
  assert.doesNotMatch(html, /#node-/);
  assert.match(html, /Author: TCC Learning Team/);
  assert.match(html, /Last reviewed:/);
  assert.match(html, /rmg-svg-desktop/);
  assert.match(html, /rmg-svg-mobile/);
  assert.doesNotMatch(html, /class="rmg-list/);
});

test('valid status values are the only ones written to storage', () => {
  const lib = fs.readFileSync(path.join(ROOT, 'scripts/roadmap-graphs/lib.mjs'), 'utf8');
  assert.match(lib, /\['learning', 'done', 'skip'\]/);
  assert.match(lib, /STORE = 'tcc\.roadmapProgress\.v1'/);
});
