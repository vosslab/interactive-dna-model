# Interactive DNA model

Interactive, single-file DNA simulation pages built from modular HTML, CSS, and JavaScript parts. This repository is for instructors and developers who want to prototype and iterate DNA replication and DNA repair teaching visuals, then export one standalone HTML file.

## Documentation
- [docs/ACTIVE_PLANS/DNA_REPLICATION_REPAIR_INTERACTIVE_MODEL_IMPLEMENTATION_PLAN.md](docs/ACTIVE_PLANS/DNA_REPLICATION_REPAIR_INTERACTIVE_MODEL_IMPLEMENTATION_PLAN.md): Active implementation plan and scope decisions.
- [docs/CHANGELOG.md](docs/CHANGELOG.md): Chronological record of feature changes, fixes, and test notes.
- [docs/REPO_STYLE.md](docs/REPO_STYLE.md): Repository layout and documentation conventions.
- [docs/MARKDOWN_STYLE.md](docs/MARKDOWN_STYLE.md): Markdown formatting rules used in this repo.
- [docs/PYTHON_STYLE.md](docs/PYTHON_STYLE.md): Python style rules for scripts and tests.
- [docs/AUTHORS.md](docs/AUTHORS.md): Maintainers and contributors.

## Quick start
Build the default single-file app from `src/`:

```bash
source source_me.sh && python3 build_html.py
```

Build the codex workspace variant:

```bash
source source_me.sh && python3 codex_workspace/build_html_codex.py
```

Output files are written to `output/dna_model.html` and `codex_workspace/output/dna_model.html`.

## Testing
Run the verified build smoke tests:

```bash
source source_me.sh && pytest tests/test_build_html.py -k build_html.py
```
