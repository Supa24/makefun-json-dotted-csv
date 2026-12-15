import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const NEEDS_QUOTE = /[",\n\r]/;
const seen = Object.create(null);
const columns = [];
const rows = [];

function quote(s) {
  return NEEDS_QUOTE.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
}

function walk(obj, prefix, names, cells) {
  for (const key in obj) {
    const name = prefix ? prefix + '.' + key : key;
    const v = obj[key];
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, name, names, cells);
    } else {
      if (seen[name] === undefined) {
        seen[name] = 1;
        columns.push(name);
      }
      names.push(name);
      cells.push(
        v === null ? '' :
        typeof v === 'string' ? quote(v) :
        Array.isArray(v) ? quote(JSON.stringify(v)) :
        String(v)
      );
    }
  }
}

function solve(text) {
  const data = JSON.parse(text);
  for (let i = 0; i < data.length; i++) {
    const names = [];
    const cells = [];
    walk(data[i], '', names, cells);
    rows.push([names, cells]);
  }
  columns.sort();
  const index = Object.create(null);
  for (let i = 0; i < columns.length; i++) index[columns[i]] = i;
  const parts = [columns.map(quote).join(',')];
  const width = columns.length;
  for (let i = 0; i < rows.length; i++) {
    const names = rows[i][0];
    const cells = rows[i][1];
    const line = new Array(width).fill('');
    for (let j = 0; j < names.length; j++) line[index[names[j]]] = cells[j];
    parts.push(line.join(','));
  }
  return parts.join('\n') + '\n';
}

let names = [];
try {
  names = readdirSync('/input');
} catch {}
if (names.length) {
  const name = names[0];
  const result = solve(readFileSync('/input/' + name, 'utf8'));
  const stem = name.includes('.') ? name.slice(0, name.lastIndexOf('.')) : name;
  writeFileSync('/output/' + stem + '.out', result);
} else {
  process.stdout.write(solve(readFileSync(0, 'utf8')));
}
