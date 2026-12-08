# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

TriNexis-AI is a RAG document-QA app forked from [Cinnamon/kotaemon](https://github.com/Cinnamon/kotaemon) (Gradio UI). [README.md](README.md) (Vietnamese) is the detailed architecture reference: indexing flow, QA flow, prompt templates, registry, settings keys. Read it before non-trivial changes; this file only summarizes and adds operational gotchas.

## Commands

Python 3.10/3.11 only (`llama-hub` does not support 3.12+). The venv is `.venv/` at the repo root; on Windows call `.venv/Scripts/python.exe` directly.

```bash
# install (editable, uv workspace with members libs/kotaemon and libs/ktem)
pip install -e "libs/kotaemon[all]" && pip install -e "libs/ktem"   # or: uv sync --python 3.10

# run the app (http://127.0.0.1:7860, default login admin/admin). Must run from repo root
python app.py

# tests: CI runs only the kotaemon suite, from inside libs/kotaemon (pytest.ini lives there)
cd libs/kotaemon && pytest
cd libs/kotaemon && pytest tests/test_prompt.py::test_name   # single test
pytest libs/ktem/ktem_tests                                   # app-layer tests (not run in CI)

# lint/format: black, isort (profile black), flake8 (max-line 88, ignore E203), autoflake, mypy, codespell
pre-commit run --all-files
```

On Windows, set `PYTHONIOENCODING=utf-8` when piping app or script output, because the data is Vietnamese.

## Architecture (big picture)

Three layers:
- **Config:** `flowsettings.py` + `.env`. Every store, LLM, embedding, reranker, reasoning and index is declared as a dotted path or a `{"__type__": ...}` dict. They are instantiated through `theflow` (`deserialize` / `import_dotted_string`), so the app has no hard imports of implementations. `theflow` locates `flowsettings.py` from the CWD. If you run from elsewhere, set `THEFLOW_SETTINGS=flowsettings` and add the repo root to `PYTHONPATH`.
- **`libs/ktem` (app layer):** `ktem/main.py` builds the Gradio tabs. `ktem/app.py` (BaseApp) registers reasonings, extensions and the IndexManager. `ktem/components.py` holds the store factories, `ModelPool` and the `reasonings` dict. The model managers (`ktem/llms|embeddings|rerankings/manager.py`) seed from `KH_*` and then persist to SQL.
- **`libs/kotaemon` (core, UI-free):** loaders, splitters, embeddings, storages, rerankers, QA/citation, agents. Everything subclasses `kotaemon.base.BaseComponent` (a `theflow.Function`). Pipelines compose child nodes and expose `run()` or `stream()`. `stream()` yields `Document`s on channels such as `chat`, `info`, `debug`, `index` and `plot`.

Request path: `ChatPage.chat_fn` / `create_pipeline` (`ktem/pages/chat/__init__.py`) resolves settings and the answer language. For each selected index it calls `index.get_retriever_pipelines(...)`, then `reasoning_cls.get_pipeline(settings, states, retrievers)` (e.g. `FullQAPipeline` in `ktem/reasoning/simple.py`), then `pipeline.stream(...)`.

Indexing path: `IndexDocumentPipeline` → `IndexPipeline` (`ktem/index/file/pipelines.py`) runs loader → `TokenSplitter` → DocStore (LanceDB, full-text) → VectorStore (Chroma, embeddings). The SQL table `index__<id>__index` records `source_id -> target_id` with `relation_type` `document` or `vector`. Retrieval uses these rows to scope chunks to the user-selected files.

Retrieval (`kotaemon/indices/vectorindex.py`, `VectorRetrieval`) defaults to `hybrid`: vector and full-text queries run in two threads and their results are merged, then rerankers run (Cohere by default). The log lines `Got N from vectorstore` / `Got N from docstore` are the fastest way to diagnose bad answers.

Settings are flattened dotted keys (`reasoning.lang`, `reasoning.options.<id>.qa_prompt`, `index.options.<id>.retrieval_mode`, ...). Each component declares its own keys through `get_user_settings()`.

QA prompts are in `kotaemon/indices/qa/citation_qa.py` (`DEFAULT_QA_*_PROMPT`) and `citation_qa_inline.py`. All of them take `{context}`, `{question}` and `{lang}`.

## TriNexis-specific changes vs upstream kotaemon

- **Answer language:** `ktem/utils/lang.py`. `reasoning.lang` defaults to `AUTO_LANGUAGE` ("Match the question"). `resolve_question_language` uses `fast_langdetect` (lite model, threshold 0.7) on the current question. When detection is unsure (for example Vietnamese typed without diacritics), it stays `auto`, which maps to the generic instruction "the language of the latest user question". `FullQAPipeline.get_pipeline` also appends a language rule to the system prompt.
- **UI branding/i18n:** `ktem/pages/brand.py`, `ktem/assets/css/trinexis.css`, `ktem/assets/js/i18n.js` (EN/VI label toggle; this is separate from the answer language) and `ktem/assets/js/main.js`.
- **Sample data:** `samples/so-tay-nhan-vien.pdf` (Vietnamese employee handbook, regenerate with `samples/make_sample_pdf.py`). README lists test questions with their expected answers.

## Operational gotchas

- `.env` values are copied into the SQLite DB (`ktem_app_data/user_data/sql.db`) **only on first run**. Later key or model changes go through the Resources tab, or require deleting `ktem_app_data/` (this wipes indexed files).
- All runtime data (SQLite, LanceDB docstore, Chroma vectorstore, uploads, `gradio_tmp`) lives in `ktem_app_data/` (gitignored). The SQLite DB stores API keys in plaintext; don't print or commit its contents.
- A file can be indexed into the docstore with **zero vectors**, for example when embedding failed at upload time. Retrieval then silently falls back to keyword matching only, so cross-language or paraphrased questions get no evidence and the LLM answers ungrounded. Check this by counting `relation_type='vector'` rows per `source_id` in `index__1__index`. The fix is to re-upload the file with reindex.
- The server does not hot-reload. Restart `app.py` after code changes, and make sure only one instance is running: stale instances keep holding port 7860 and serve old code.
- Optional GraphRAG/LightRAG/NanoGraphRAG dependencies are not installed. Their startup warnings are expected.

## Conventions

- Commit messages follow Conventional Commits (`.commitlintrc`: `feat|fix|docs|refactor|...`, no trailing period, body lines ≤100 chars).
- Formatting: black + isort (profile black), line length 88.
