# taskscan

Count completed Markdown checklist items and see what is still open, with line numbers. Use it on project plans, release checklists, or meeting notes. It runs locally and requires Node.js 18 or later. There are no dependencies to install.

## Quick start

Save this sample as `plan.md`:

```markdown
- [x] Draft the release notes
- [ ] Review the changelog
```

From the project directory, run:

```sh
node cli.js plan.md
```

```text
1 of 2 complete (1 open)
  Line 2: Review the changelog
```

Use `node cli.js --json plan.md` for machine-readable output. Pass `-` as the filename to read standard input.

Taskscan recognizes unordered and numbered checklist items, including nested items, and skips fenced code blocks. It scans checklist lines directly and does not perform full Markdown parsing.

## Contributing

Run `node --test` from the project directory. If you report a parsing issue, include a short Markdown snippet and the output you expected.

## License

[MIT](LICENSE)
