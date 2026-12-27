import assert from "node:assert/strict";
import { test } from "node:test";
import { parseToml } from "./toml.ts";

test("toml: comments, scalars, arrays and tables", () => {
  const t = parseToml(`
# comment
name = "value"          # trailing comment
count = 3
flag = true
list = ["a", "b"]

[table]
key = 'literal'

[table.nested]
n = -1.5
`);
  assert.equal(t.name, "value");
  assert.equal(t.count, 3);
  assert.equal(t.flag, true);
  assert.deepEqual(t.list, ["a", "b"]);
  assert.equal((t.table as Record<string, unknown>).key, "literal");
  assert.equal(((t.table as Record<string, unknown>).nested as Record<string, number>).n, -1.5);
});

test("toml: multi-line arrays", () => {
  const t = parseToml('list = [\n  "a",\n  "b", # comment\n]\n');
  assert.deepEqual(t.list, ["a", "b"]);
});

test("toml: arrays of tables, with dotted paths", () => {
  const t = parseToml(`
[[target]]
path = "a.yaml"

[[target]]
path = "b.yaml"

[[target.options]]
x = 1
`);
  const targets = t.target as Record<string, unknown>[];
  assert.equal(targets.length, 2);
  assert.equal((targets[1] as Record<string, unknown>).path, "b.yaml");
  // [[target.options]] is itself an array of tables, nested in the last [[target]].
  const options = (targets[1] as Record<string, unknown>).options as Record<string, unknown>[];
  assert.equal(options.length, 1);
  assert.deepEqual({ ...options[0] }, { x: 1 });
});

test("toml: inline tables and escapes", () => {
  const t = parseToml('pair = { a = "x", b = 2 }\nq = "tab\\there"\n');
  assert.deepEqual({ ...(t.pair as Record<string, unknown>) }, { a: "x", b: 2 });
  assert.equal(t.q, "tab\there");
});

test("toml: multi-line literal strings preserve backslashes and newlines", () => {
  const t = parseToml("body = '''\nline 1 \\n literal\n'single' and \"double\"\n'''\n");
  assert.equal(t.body, "line 1 \\n literal\n'single' and \"double\"\n");
});

test("toml: duplicate key or table fails with file name and line number", () => {
  assert.throws(() => parseToml("a = 1\nb = 2\na = 3\n", "registry.toml"), /registry\.toml:3:/);
  assert.throws(
    () => parseToml("[a]\nx = 1\n\n[a]\ny = 2\n", "policy/classification.toml"),
    /policy\/classification\.toml:4:/,
  );
  assert.throws(() => parseToml("a = 1\na = 2\n"), /line 2:/);
});

test("toml: leading zeros are rejected and dates parse as Date objects", () => {
  assert.throws(() => parseToml("timeout = 0120\n", "registry.toml"), /registry\.toml:1:/);
  const t = parseToml("created = 2026-01-15\n");
  assert.ok(t.created instanceof Date);
});

test("toml: invalid input fails loudly with file and line", () => {
  assert.throws(() => parseToml("no equals sign", "bad.toml"), /bad\.toml:1:/);
  assert.throws(() => parseToml("x = @", "bad.toml"), /bad\.toml:1:/);
  assert.throws(() => parseToml("x = [1, 2", "bad.toml"), /bad\.toml:1:/);
});
