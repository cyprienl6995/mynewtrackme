# Next Steps — exact commands for this machine

## 1. Install Spec Kit opencode integration (PowerShell on Windows)
```
specify init --here --integration opencode --script ps
```
(or `specify init <dir> --integration opencode --script ps`)

## 2. In OpenCode chat
1. `/speckit.constitution` — paste content of `app-design/09-handoff/constitution-input.md`.
2. `/speckit.specify` — paste content of `app-design/09-handoff/speckit-brief.md`.
3. Optional: `/speckit.clarify` before planning.
4. `/speckit.plan`
5. `/speckit.tasks`
6. Optional: `/speckit.checklist` + `/speckit.analyze`
7. `/speckit.implement`
8. `/speckit.converge`

## Notes
- Spec Kit owns `specs/`, `memory/constitution.md`, branches after init. Design docs do not build or validate the app.
- There is NO `speckit.features` command; map "features" intent to `/speckit.specify`.
- Use DOT notation (`.opencode/commands/speckit.<name>.md`), not dash form.
- If Spec Kit's installed file layout differs, defer to the files it just installed.