#!/usr/bin/env node
const { readFileSync } = require('node:fs');

function scan(source) {
  const tasks = [];
  let fence;
  for (const [index, line] of source.split(/\r?\n/).entries()) {
    const marker = /^\s*(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (marker && marker[1][0] === fence[0]
          && marker[1].length >= fence.length && !marker[2].trim()) {
        fence = undefined;
      }
      continue;
    }
    if (marker && (marker[1][0] === '~' || !marker[2].includes('`'))) {
      fence = marker[1];
      continue;
    }
    const task = /^\s*(?:[-*+]|\d+[.)])\s+\[([ xX])\](?:\s+(.*)|$)$/.exec(line);
    if (task) {
      tasks.push({
        line: index + 1,
        done: task[1] !== ' ',
        text: (task[2] ?? '').trim()
      });
    }
  }
  return tasks;
}

function main(args) {
  const usage = 'Usage: node cli.js [--json] <file.md | ->';
  if (args.length === 1 && ['-h', '--help'].includes(args[0])) {
    console.log(usage);
    return;
  }
  const json = args[0] === '--json';
  const files = json ? args.slice(1) : args;
  if (files.length !== 1 || (files[0].startsWith('-') && files[0] !== '-')) {
    console.error(usage);
    process.exitCode = 2;
    return;
  }

  try {
    const tasks = scan(readFileSync(files[0] === '-' ? 0 : files[0], 'utf8'));
    const done = tasks.filter(task => task.done).length;
    const pending = tasks.length - done;
    if (json) {
      console.log(JSON.stringify({ total: tasks.length, done, pending, tasks }, null, 2));
      return;
    }
    console.log(`${done} of ${tasks.length} complete (${pending} open)`);
    for (const task of tasks) {
      if (!task.done) console.log(`  Line ${task.line}: ${task.text || '(untitled task)'}`);
    }
  } catch (error) {
    console.error(`taskscan: ${error.message}`);
    process.exitCode = 1;
  }
}

if (require.main === module) main(process.argv.slice(2));
module.exports = { scan };
