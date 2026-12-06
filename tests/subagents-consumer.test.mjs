import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const settings = JSON.parse(read('agent/settings.json'));
const policy = JSON.parse(read('agent/subagents.json'));
const tooling = 'git:github.com/jhs88/pi-tooling@7bd3ad6c996e6b387b339b932267d2b8c7c14753';
const upstream = 'npm:@tintinweb/pi-subagents@0.26.3';

test('consumer couples the reviewed immutable tooling and exact upstream pins', () => {
  assert.deepEqual(settings.packages.filter(source =>
    source.startsWith('git:github.com/jhs88/pi-tooling') ||
    source.startsWith('npm:@tintinweb/pi-subagents')), [upstream, tooling]);
  assert.ok(read('README.md').includes(`pi install ${tooling}`));
  assert.ok(read('README.md').includes('@tintinweb/pi-subagents@0.26.3'));
});

test('consumer retains its curated standalone policy and non-delegating agent definitions', () => {
  // Runtime refusal is tested separately through real Pi RPC, not inferred here.
  assert.deepEqual(policy, {
    maxConcurrent: 3, defaultMaxTurns: 0, graceTurns: 10,
    backgroundByDefault: false, defaultJoinMode: 'smart', schedulingEnabled: false,
    scopeModels: false, disableDefaultAgents: true, packageAgents: false,
    packageWorkflows: true, toolDescriptionMode: 'compact', fleetView: true,
  });
  const agents = readdirSync(new URL('../agent/agents/', import.meta.url))
    .filter(name => name.endsWith('.md')).sort();
  assert.deepEqual(agents, ['architect.md', 'build.md', 'cleaner.md', 'coder.md',
    'docs.md', 'hardener.md', 'qa.md', 'scout.md', 'specifier.md']);
  for (const name of agents) {
    const frontmatter = read(`agent/agents/${name}`).split('---', 3)[1];
    assert.doesNotMatch(frontmatter, /^allowed_subagents\s*:/m, name);
  }
});
