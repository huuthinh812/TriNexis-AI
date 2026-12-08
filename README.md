# TriNexis-AI

TriNexis-AI là ứng dụng hỏi đáp trên tài liệu dựa trên RAG (Retrieval-Augmented Generation), xây từ mã nguồn [kotaemon](https://github.com/Cinnamon/kotaemon) của Cinnamon. Repo chứa đủ mã nguồn của kotaemon, gồm cả giao diện web Gradio (Chat, Files, Resources, Settings). README này giải thích các phần quyết định chất lượng câu trả lời: xử lý dữ liệu đầu vào, lưu trữ và truy xuất, các prompt template dùng để hỏi đáp, và cơ chế registry nạp LLM, embedding, reranker, reasoning pipeline từ file cấu hình. README gốc của kotaemon (tiếng Anh) được giữ ở [README.kotaemon.md](README.kotaemon.md).

## Mục lục

1. [Cấu trúc repo](#cấu-trúc-repo)
2. [Cài đặt và chạy](#cài-đặt-và-chạy)
3. [Tổng quan kiến trúc](#tổng-quan-kiến-trúc)
4. [Luồng indexing: từ file thô đến chunk đã embed](#luồng-indexing-từ-file-thô-đến-chunk-đã-embed)
5. [Luồng hỏi đáp: từ câu hỏi đến câu trả lời có trích dẫn](#luồng-hỏi-đáp-từ-câu-hỏi-đến-câu-trả-lời-có-trích-dẫn)
6. [Question template và prompt](#question-template-và-prompt)
7. [Context registry: cấu hình và đăng ký thành phần](#context-registry-cấu-hình-và-đăng-ký-thành-phần)
8. [Mở rộng](#mở-rộng)
9. [Biến môi trường](#biến-môi-trường)
10. [Giới hạn hiện tại](#giới-hạn-hiện-tại)
11. [Bản quyền](#bản-quyền)

## Cấu trúc repo

```
TriNexis-AI/
├── app.py                   # điểm chạy giao diện web (Gradio, cổng 7860)
├── sso_app.py               # bản chạy có đăng nhập SSO
├── flowsettings.py          # registry trung tâm: store, LLM, embedding, reasoning, index
├── settings.yaml.example
├── .env.example             # mẫu API key và tham số runtime (chép thành .env)
├── pyproject.toml, uv.lock  # cài bằng uv
├── Dockerfile, launch.sh    # chạy bằng Docker
├── scripts/                 # script cài và chạy cho Windows, macOS, Linux
├── docs/                    # tài liệu và ảnh chụp giao diện
├── templates/
├── LICENSE.txt              # Apache-2.0 (giữ nguyên từ kotaemon)
└── libs/
    ├── kotaemon/            # thư viện lõi, không phụ thuộc UI (kèm tests/)
    │   └── kotaemon/
    │       ├── base/        # BaseComponent, Document, RetrievedDocument, message types
    │       ├── loaders/     # PDF, DOCX, XLSX, HTML, OCR, Docling, Azure DI, Adobe, PaddleOCR, web
    │       ├── indices/
    │       │   ├── ingests/     # bảng map đuôi file -> loader (KH_DEFAULT_FILE_EXTRACTORS)
    │       │   ├── splitters/   # TokenSplitter, SentenceWindowSplitter
    │       │   ├── extractors/  # trích metadata
    │       │   ├── vectorindex.py  # VectorIndexing / VectorRetrieval (vector, text, hybrid)
    │       │   ├── rankings/    # Cohere rerank, LLM rerank, LLM scoring
    │       │   ├── retrievers/  # web search (Tavily, Jina)
    │       │   └── qa/          # prompt QA, ghép evidence, trích dẫn
    │       ├── llms/            # chat LLM, completion, PromptTemplate
    │       ├── embeddings/      # OpenAI, Azure, Cohere, FastEmbed, Voyage, ...
    │       ├── rerankings/
    │       ├── storages/        # docstore (LanceDB, Elasticsearch, file) + vectorstore (Chroma, LanceDB, Milvus, Qdrant)
    │       └── agents/          # ReAct, ReWOO và tool
    └── ktem/                # lớp ứng dụng: giao diện, registry, index, reasoning
        └── ktem/
            ├── main.py          # App: dựng các tab Chat, Files, Resources, Settings
            ├── app.py           # BaseApp: nạp reasoning, extension, index manager
            ├── pages/           # các trang Gradio (chat, settings, login, resources)
            ├── components.py    # ModelPool, get_docstore, get_vectorstore, dict `reasonings`
            ├── settings.py      # SettingGroup / SettingItem (namespace settings)
            ├── extension_protocol.py
            ├── db/              # SQLModel engine và bảng
            ├── llms/ embeddings/ rerankings/ mcp/   # manager, bảng DB và ui.py quản lý model
            ├── index/
            │   ├── manager.py   # IndexManager
            │   ├── base.py      # BaseIndex
            │   └── file/        # FileIndex, IndexDocumentPipeline, DocumentRetrievalPipeline
            │       ├── graph/   # GraphRAG, NanoGraphRAG, LightRAG
            │       └── knet/
            ├── reasoning/       # FullQAPipeline, FullDecomposeQAPipeline, ReAct, ReWOO
            │   └── prompt_optimization/  # rewrite, decompose, few-shot rewrite, mindmap
            └── utils/
```

## Cài đặt và chạy

Dùng Python 3.10 hoặc 3.11 (file `.python-version` ghi 3.10). Gói `llama-hub` mà kotaemon cần chỉ hỗ trợ Python dưới 3.12, nên với 3.12 trở lên lệnh `pip install` sẽ báo lỗi không tìm thấy phiên bản phù hợp. Trên Windows có thể tạo môi trường bằng `py -3.11 -m venv .venv`.

### Bước 1: tải mã nguồn và tạo môi trường

```bash
git clone https://github.com/huuthinh812/TriNexis-AI.git
cd TriNexis-AI

python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate

pip install -e "libs/kotaemon[all]"
pip install -e "libs/ktem"
```

Nếu dùng [uv](https://docs.astral.sh/uv/), có thể thay các lệnh trên bằng `uv sync --python 3.10` rồi kích hoạt `.venv`.

### Bước 2: điền API key

```bash
cp .env.example .env
```

Mở `.env` và thay `<YOUR_OPENAI_KEY>` ở dòng `OPENAI_API_KEY` bằng key thật. Nếu dùng model local qua Ollama, sửa `LOCAL_MODEL` và `LOCAL_MODEL_EMBEDDINGS`, rồi chọn model `ollama` làm mặc định trong tab Resources sau khi app chạy. File `.env` đã có trong `.gitignore` nên key sẽ không bị đẩy lên GitHub.

Các giá trị trong `.env` chỉ được đọc vào database ở lần chạy đầu tiên. Nếu đổi key sau đó, sửa trực tiếp trong tab Resources, hoặc xóa thư mục `ktem_app_data` để app khởi tạo lại từ đầu (sẽ mất các file đã index).

### Bước 3: chạy giao diện

```bash
python app.py
```

Trình duyệt sẽ tự mở `http://localhost:7860`. Quản lý người dùng bật sẵn (`KH_FEATURE_USER_MANAGEMENT=true`), tài khoản mặc định là `admin` / `admin`; đổi qua `KH_FEATURE_USER_MANAGEMENT_ADMIN` và `KH_FEATURE_USER_MANAGEMENT_PASSWORD` trong `.env`.

Trên Windows có thể chạy `scripts\run_windows.bat` để script tự cài môi trường và khởi động app. Muốn xem PDF ngay trong trình duyệt, tải [pdf.js 4.0.379](https://github.com/mozilla/pdf.js/releases/download/v4.0.379/pdfjs-4.0.379-dist.zip) và giải nén vào `libs/ktem/ktem/assets/prebuilt`.

### Giao diện

| Tab | Chức năng |
|---|---|
| Chat | Đặt câu hỏi, đính kèm tệp và chọn phạm vi tài liệu ngay cạnh ô nhập. Thanh bên mở lịch sử. Nút Nguồn tham chiếu xuất hiện khi có nội dung nguồn. |
| Files | Tìm theo tên, xem loại và trạng thái tài liệu. Mở Thêm tài liệu để tải tệp hoặc nhập URL, chọn một tài liệu để xem chi tiết và thao tác. |
| Resources | Quản lý LLM, embedding, reranker, collection (giao diện của registry mô tả ở phần sau) |
| Settings | Retrieval settings (loader, số chunk, chế độ tìm kiếm, rerank), Reasoning settings (prompt, kiểu trích dẫn, ngôn ngữ) |

Nút EN | VI ở góc trên bên phải đổi ngôn ngữ của nhãn giao diện; lựa chọn được lưu trong trình duyệt. Ngôn ngữ của câu trả lời là một cài đặt riêng: Settings › Reasoning settings › Language.

Phần giao diện riêng của TriNexis-AI nằm ở:

| File | Nội dung |
|---|---|
| [ktem/pages/brand.py](libs/ktem/ktem/pages/brand.py) | Logo, phần giới thiệu ở trang đăng nhập, màn hình chat trống với câu hỏi gợi ý |
| [ktem/assets/css/trinexis.css](libs/ktem/ktem/assets/css/trinexis.css) | Bảng màu sáng/tối, font Be Vietnam Pro, style cho header, thẻ, ô nhập, bong bóng chat |
| [ktem/assets/js/i18n.js](libs/ktem/ktem/assets/js/i18n.js) | Nút EN/VI và từ điển nhãn giao diện |
| [ktem/assets/js/main.js](libs/ktem/ktem/assets/js/main.js) | Điều khiển thanh bên, bảng nguồn, điều hướng và câu hỏi gợi ý |

### Tài liệu mẫu để thử

[samples/so-tay-nhan-vien.pdf](samples/so-tay-nhan-vien.pdf) là sổ tay nhân viên 6 trang của một công ty giả định, có cả đoạn văn và bảng. Upload ở tab Files rồi thử các câu hỏi sau ở tab Chat (chọn "Search All"):

| Câu hỏi | Đáp án trong tài liệu |
|---|---|
| Nhân viên chính thức được nghỉ phép năm bao nhiêu ngày? | 12 ngày, cộng 1 ngày cho mỗi 5 năm thâm niên (trang 3) |
| Làm việc 12 năm thì được bao nhiêu ngày phép? | 14 ngày (bảng ở trang 4) |
| Làm thêm giờ vào ngày lễ được trả bao nhiêu? | 300% lương (bảng ở trang 2) |
| Lương được trả vào ngày nào? | Ngày 5 hằng tháng (trang 5) |
| Làm lộ dữ liệu khách hàng bị xử lý thế nào? | Lần đầu kéo dài nâng lương 6 tháng, tái phạm thì sa thải (trang 6) |
| Mất laptop phải báo IT trong bao lâu? | Trong vòng 2 giờ (trang 6) |

Muốn tạo lại file PDF: `.venv/Scripts/python samples/make_sample_pdf.py` (cần Edge hoặc Chrome).

`flowsettings.py` được đọc thông qua `theflow`. Khi chạy từ thư mục gốc của repo, `theflow` tự tìm file này. Nếu chạy từ chỗ khác, đặt biến môi trường `THEFLOW_SETTINGS=flowsettings` và thêm thư mục gốc vào `PYTHONPATH`.

## Tổng quan kiến trúc

Hệ thống có ba lớp:

| Lớp | Package | Vai trò |
|---|---|---|
| Cấu hình | `flowsettings.py`, `.env` | Khai báo store nào, model nào, reasoning nào, index nào được dùng |
| Ứng dụng | `ktem` | Đọc cấu hình, dựng registry, quản lý index theo collection, ghép retriever với reasoning |
| Lõi | `kotaemon` | Các component độc lập: loader, splitter, embedding, store, reranker, prompt, LLM |

Mọi thành phần đều kế thừa `kotaemon.base.BaseComponent` (dựa trên `theflow.Function`). Nhờ đó một pipeline có thể chứa pipeline con dưới dạng `Node`, được khởi tạo lười qua `Node.auto(depends_on=...)` hoặc `Node(default_callback=...)`, và có thể chạy kiểu `run()` (trả kết quả một lần) hoặc `stream()` (generator, trả từng `Document` theo channel như `debug`, `info`, `chat`, `index`, `plot`).

```mermaid
flowchart LR
    subgraph Config
        FS[flowsettings.py]
        ENV[.env]
    end
    subgraph ktem
        APP[BaseApp]
        REG[(reasonings / ModelPool / managers)]
        IM[IndexManager]
        FI[FileIndex]
        RS[Reasoning pipeline]
    end
    subgraph kotaemon
        LD[Loaders]
        SP[Splitters]
        EMB[Embeddings]
        DS[(DocStore)]
        VS[(VectorStore)]
        RR[Rerankers]
        QA[QA + Citation]
    end
    ENV --> FS --> APP
    APP --> REG
    APP --> IM --> FI
    FI -->|indexing| LD --> SP --> EMB --> VS
    SP --> DS
    FI -->|retriever| RS
    RS --> DS & VS
    RS --> RR --> QA
```

## Luồng indexing: từ file thô đến chunk đã embed

Mã nguồn chính: [libs/ktem/ktem/index/file/pipelines.py](libs/ktem/ktem/index/file/pipelines.py) và [libs/kotaemon/kotaemon/indices/vectorindex.py](libs/kotaemon/kotaemon/indices/vectorindex.py).

```mermaid
sequenceDiagram
    participant U as Caller
    participant IDP as IndexDocumentPipeline
    participant IP as IndexPipeline
    participant L as Loader
    participant S as TokenSplitter
    participant DS as DocStore
    participant VS as VectorStore
    participant DB as SQL (Source/Index)

    U->>IDP: stream(file_paths, reindex)
    loop từng file
        IDP->>IDP: route(file) chọn loader theo đuôi file / URL
        IDP->>IP: stream(file_path)
        IP->>DB: kiểm tra đã index chưa (hash), lưu Source
        IP->>L: load_data(file, extra_info)
        L-->>IP: list[Document] (text / table / image / thumbnail)
        IP->>S: chia nhỏ các Document text
        IP->>DS: add chunk theo lô (chunk_batch_size * 4)
        IP->>DB: ghi quan hệ file -> chunk ("document")
        IP->>VS: embed + add theo lô (chunk_batch_size)
        IP->>DB: ghi quan hệ file -> chunk ("vector")
    end
    IDP-->>U: file_ids, errors, docs
```

Các bước cụ thể:

1. Chọn loader. `IndexDocumentPipeline.readers` bắt đầu từ bảng `KH_DEFAULT_FILE_EXTRACTORS` trong [ingests/files.py](libs/kotaemon/kotaemon/indices/ingests/files.py): PDF dùng `PDFThumbnailReader`, XLSX dùng `PandasExcelReader`, HTML dùng `HtmlReader`, TXT/MD dùng `TxtReader`, còn DOCX, PPTX, ảnh dùng `UnstructuredReader`. Tham số `reader_mode` thay loader cho PDF (và ảnh với PaddleOCR) bằng `adobe`, `azure-di`, `docling`, `paddle-struct` hoặc `paddle-vl`. URL đi qua `WebReader`. Đuôi file không có trong bảng thì rơi về `unstructured`.
2. Kiểm tra trùng. `IndexPipeline.get_id_if_exists` so hash file với bảng `Source`. Nếu file đã có mà `reindex=False` thì báo lỗi; nếu `reindex=True` thì xóa bản cũ rồi index lại.
3. Đọc file thành `Document`. Mỗi `Document` có `metadata["type"]` là `text`, `table`, `image` hoặc `thumbnail`, cùng `file_id`, `file_name`, `page_label`.
4. Phân loại và chia chunk. Chỉ Document loại text được đưa qua `TokenSplitter` (mặc định `chunk_size=1024`, `chunk_overlap=256`, tách theo `\n\n`, rồi `\n`, `.`). Bảng và hình giữ nguyên thành một chunk. Mỗi chunk text được gắn `thumbnail_doc_id` của trang tương ứng để lúc trả lời có thể hiển thị ảnh trang.
5. Ghi DocStore trước, VectorStore sau. DocStore (mặc định LanceDB) giữ nội dung gốc và hỗ trợ full-text search. VectorStore (mặc định Chroma) giữ embedding. Bảng `Index` trong SQL lưu quan hệ `source_id -> target_id` cho cả hai, để sau này lọc chunk theo file người dùng chọn.
6. Chế độ quick index. Khi `quick_index_mode` bật, bước embed chạy trong thread riêng. File được đánh dấu xong ngay sau khi ghi DocStore, nên tìm kiếm full-text dùng được trước khi embedding hoàn tất.

Toàn bộ tiến trình được `yield` ra dưới dạng `Document(channel="debug")` để caller hiển thị log, và `Document(channel="index")` báo trạng thái thành công hoặc thất bại của từng file.

## Luồng hỏi đáp: từ câu hỏi đến câu trả lời có trích dẫn

Mã nguồn chính: [libs/ktem/ktem/reasoning/simple.py](libs/ktem/ktem/reasoning/simple.py), [libs/kotaemon/kotaemon/indices/qa/](libs/kotaemon/kotaemon/indices/qa/).

```mermaid
flowchart TD
    Q[Câu hỏi + lịch sử chat] --> RW{use_rewrite?}
    RW -- có --> RQ[RewriteQuestionPipeline]
    RW -- không --> RET
    RQ --> RET[Chạy từng retriever của các index được chọn]
    RET --> H[VectorRetrieval: vector / text / hybrid]
    H --> RR[Rerankers]
    RR --> TH[Gắn ảnh thumbnail trang]
    TH --> EV[PrepareEvidencePipeline: ghép evidence, chọn evidence_mode, cắt theo max_context_length]
    EV --> SC[Thread phụ: LLM chấm điểm liên quan]
    EV --> ANS[AnswerWithContextPipeline hoặc AnswerWithInlineCitation]
    ANS --> STREAM[Stream câu trả lời]
    STREAM --> CIT[Ghép trích dẫn với đoạn evidence]
    SC --> CIT
    CIT --> OUT[Câu trả lời + nguồn + mindmap / citation viz tùy chọn]
```

### Truy xuất

`DocumentRetrievalPipeline.run(text, doc_ids)` làm việc sau:

1. Làm phẳng danh sách `doc_ids` (có thể là nhóm file dạng JSON) rồi tra bảng `Index` để lấy danh sách chunk thuộc các file đó. Danh sách này thành `scope` cho truy vấn.
2. Gọi `VectorRetrieval` với `do_extend=True`, nghĩa là vòng đầu lấy `top_k * first_round_top_k_mult` kết quả để reranker có nhiều ứng viên hơn.
3. `retrieval_mode` quyết định cách tìm:
   - `vector`: embed câu hỏi, truy vấn VectorStore.
   - `text`: full-text search trên DocStore.
   - `hybrid` (mặc định): chạy song song hai truy vấn trên hai thread rồi gộp kết quả.
4. Chạy lần lượt các reranker (ví dụ Cohere). Với `LLMReranking`, danh sách được cắt còn `top_k` trước để giảm số lần gọi LLM.
5. Nếu chunk có `thumbnail_doc_id`, tối đa 3 ảnh trang được lấy kèm và đổi `type` thành `image`.
6. Nếu `get_extra_table=True` (tùy chọn "prioritize table"), pipeline lấy thêm các bảng nằm cùng trang với chunk đã tìm được.

### Ghép context

`PrepareEvidencePipeline` biến danh sách `RetrievedDocument` thành một chuỗi evidence:

- Text dùng `metadata["window"]` nếu splitter có sinh window, nếu không thì dùng nội dung chunk. Mỗi đoạn có nhãn `Content from <file> (Page N)`.
- Bảng dùng `metadata["table_origin"]`, tối đa 5 bảng.
- Hình được đưa vào dạng thẻ `<img>` và URL ảnh được gom vào danh sách `images` để gửi cho model đa phương thức.
- `evidence_mode` được chọn theo thứ tự ưu tiên: có hình thì `FIGURE`, có bảng thì `TABLE`, còn lại `TEXT`. Chế độ `CHATBOT` dùng cho dữ liệu kịch bản chatbot.
- Chuỗi cuối được cắt theo `max_context_length` token (mặc định 32000, đếm bằng tokenizer tiktoken).

### Sinh câu trả lời

`AnswerWithContextPipeline` chọn template theo `evidence_mode`, điền `{context}`, `{question}`, `{lang}`, thêm `system_prompt` và `n_last_interactions` lượt chat gần nhất, rồi stream kết quả từ LLM. Trong lúc đó một thread khác gọi `generate_relevant_scores` để LLM chấm mức liên quan của từng đoạn evidence; đoạn có điểm dưới `CONTEXT_RELEVANT_WARNING_SCORE` (mặc định 0.3) sẽ bị đánh dấu cảnh báo trên phần hiển thị nguồn.

Có ba kiểu trích dẫn, chọn qua setting `highlight_citation`:

- `highlight`: sau khi trả lời xong, `CitationPipeline` dùng LLM tìm các câu trong evidence ủng hộ câu trả lời và tô sáng chúng.
- `inline`: dùng `AnswerWithInlineCitation`, LLM chèn trích dẫn ngay trong câu trả lời.
- `off`: không trích dẫn, tiết kiệm một lượt gọi LLM.

Nếu model trả về thẻ `<think>` (các model reasoning), `replace_think_tag_with_details` gói phần suy nghĩ vào thẻ `<details>` để thu gọn khi hiển thị.

### Các reasoning khác

| Reasoning | Lớp | Khác biệt so với FullQA |
|---|---|---|
| Simple QA | `FullQAPipeline` | Luồng mô tả ở trên |
| Complex QA | `FullDecomposeQAPipeline` | Dùng LLM tách câu hỏi thành câu hỏi con, trả lời từng câu con rồi tổng hợp |
| ReAct | `ReactAgentPipeline` | Agent dùng retriever như một tool, lặp Thought/Action/Observation |
| ReWOO | `RewooAgentPipeline` | Agent lên kế hoạch trước (planner), chạy các bước, rồi tổng hợp (solver) |

## Question template và prompt

Các template mặc định nằm ở [libs/kotaemon/kotaemon/indices/qa/citation_qa.py](libs/kotaemon/kotaemon/indices/qa/citation_qa.py):

| Hằng số | Dùng khi | Biến |
|---|---|---|
| `DEFAULT_QA_TEXT_PROMPT` | evidence chỉ có text | `{context}`, `{question}`, `{lang}` |
| `DEFAULT_QA_TABLE_PROMPT` | evidence có bảng | như trên |
| `DEFAULT_QA_FIGURE_PROMPT` | evidence có hình và bật multimodal | như trên |
| `DEFAULT_QA_CHATBOT_PROMPT` | dữ liệu kịch bản chatbot | như trên |

Ví dụ template text:

```text
Use the following pieces of context to answer the question at the end in detail with clear explanation.
If you don't know the answer, just say that you don't know, don't try to make up an answer. Give answer in {lang}.

{context}
Question: {question}
Helpful Answer:
```

Template được xử lý bằng `kotaemon.llms.PromptTemplate` ([template.py](libs/kotaemon/kotaemon/llms/prompts/template.py)). Lớp này tự tìm placeholder trong chuỗi, báo lỗi nếu thiếu biến khi `populate()`, cảnh báo nếu truyền thừa biến, hỗ trợ `partial_populate()` để điền dần và toán tử `+` để nối hai template.

```python
from kotaemon.llms import PromptTemplate

tpl = PromptTemplate("Context:\n{context}\nQuestion: {question}\nAnswer in {lang}:")
prompt = tpl.populate(context="...", question="TriNexis là gì?", lang="Vietnamese")
```

Các prompt phụ trợ nằm trong [ktem/reasoning/prompt_optimization/](libs/ktem/ktem/reasoning/prompt_optimization/):

- `RewriteQuestionPipeline` viết lại câu hỏi khi người dùng bấm tạo lại câu trả lời.
- `FewshotRewriteQuestionPipeline` viết lại câu hỏi dựa trên ví dụ mẫu lấy từ vector store.
- `DecomposeQuestionPipeline` (`DECOMPOSE_SYSTEM_PROMPT_TEMPLATE`) tách câu hỏi phức tạp bằng function calling.
- `CreateMindmapPipeline` sinh mindmap PlantUML từ câu trả lời.

`AddQueryContextPipeline` trong `simple.py` chứa prompt sinh truy vấn tìm kiếm từ lịch sử hội thoại (có few-shot mẫu). Đoạn gọi pipeline này trong `FullQAPipeline.retrieve` hiện đang bị comment trong mã gốc, nên câu hỏi được dùng nguyên văn làm truy vấn.

Người dùng có thể ghi đè hai prompt mà không sửa code: `system_prompt` và `qa_prompt` là setting của reasoning (key `reasoning.options.<id>.system_prompt` và `reasoning.options.<id>.qa_prompt`). `FullQAPipeline.get_pipeline` đọc chúng và gán vào `answer_pipeline.system_prompt` và `answer_pipeline.qa_template`. Ngôn ngữ trả lời lấy từ `reasoning.lang` qua `SUPPORTED_LANGUAGE_MAP`, nên chọn `vi` sẽ điền `{lang}` bằng tiếng Việt.

## Context registry: cấu hình và đăng ký thành phần

Phần này quyết định thành phần nào được dùng ở runtime. Không có import cứng giữa ứng dụng và implementation cụ thể; mọi thứ được khai báo bằng chuỗi dotted path hoặc dict `__type__` trong [flowsettings.py](flowsettings.py) và được khởi tạo bằng `theflow.utils.modules.deserialize` / `import_dotted_string`.

### 1. Khai báo trong flowsettings.py

```python
KH_DOCSTORE = {
    "__type__": "kotaemon.storages.LanceDBDocumentStore",
    "path": str(KH_USER_DATA_DIR / "docstore"),
}
KH_VECTORSTORE = {
    "__type__": "kotaemon.storages.ChromaVectorStore",
    "path": str(KH_USER_DATA_DIR / "vectorstore"),
}

KH_LLMS["openai"] = {
    "spec": {"__type__": "kotaemon.llms.ChatOpenAI", "model": "...", "api_key": "..."},
    "default": True,
}

KH_REASONINGS = [
    "ktem.reasoning.simple.FullQAPipeline",
    "ktem.reasoning.simple.FullDecomposeQAPipeline",
    "ktem.reasoning.react.ReactAgentPipeline",
    "ktem.reasoning.rewoo.RewooAgentPipeline",
]

KH_INDEX_TYPES = ["ktem.index.file.FileIndex", *GRAPHRAG_INDEX_TYPES]
KH_INDICES = [{"name": "File Collection", "config": {...}, "index_type": "ktem.index.file.FileIndex"}, ...]
```

`KH_LLMS`, `KH_EMBEDDINGS`, `KH_RERANKINGS` được điền theo biến môi trường có mặt: Azure OpenAI chỉ được thêm khi có key và endpoint, OpenAI, Ollama và Voyage cũng đọc từ `.env`. Các entry Claude, Gemini, Groq, Cohere, Mistral luôn được thêm; Gemini, Cohere, Mistral đọc key từ env, còn Claude và Groq đang để `"your-key"` cố định, nên cần sửa thẳng trong `flowsettings.py`.

### 2. Các registry trong ktem

| Registry | Vị trí | Nội dung |
|---|---|---|
| `get_docstore(collection)`, `get_vectorstore(collection)` | [components.py](libs/ktem/ktem/components.py) | Tạo store theo `KH_DOCSTORE`/`KH_VECTORSTORE`, có cache theo tên collection |
| `ModelPool` | [components.py](libs/ktem/ktem/components.py) | Pool model có tên; chọn theo `default`, ngẫu nhiên, `accuracy` cao nhất hoặc `cost` thấp nhất |
| `reasonings: dict` | [components.py](libs/ktem/ktem/components.py) | `id -> lớp reasoning`, điền bởi `BaseApp.register_reasonings()` |
| `llms`, `embedding_models_manager`, `reranking_models_manager` | `ktem/llms/manager.py`, `ktem/embeddings/manager.py`, `ktem/rerankings/manager.py` | Đọc cấu hình ban đầu từ `KH_*`, lưu vào bảng SQL, cho phép thêm, sửa, xóa model lúc chạy, có `get_default()` |
| `IndexManager` | [index/manager.py](libs/ktem/ktem/index/manager.py) | Nạp `KH_INDEX_TYPES`, tạo các index trong `KH_INDICES` ở lần chạy đầu, lưu vào bảng `Index`, khởi động lại khi app chạy |
| Extension (pluggy) | [extension_protocol.py](libs/ktem/ktem/extension_protocol.py), `BaseApp.register_extensions()` | Package bên ngoài khai báo hook `ktem_declare_extensions` để đăng ký thêm reasoning, index |

### 3. Settings namespace

Mỗi thành phần tự khai báo setting qua `get_user_settings()`. `BaseApp` gom chúng vào một `SettingGroup` ([settings.py](libs/ktem/ktem/settings.py)) rồi làm phẳng thành dict với key dạng chuỗi chấm:

```
reasoning.use                                   -> id reasoning đang chọn
reasoning.lang                                  -> ngôn ngữ trả lời
reasoning.max_context_length
reasoning.options.<reasoning_id>.llm
reasoning.options.<reasoning_id>.qa_prompt
reasoning.options.<reasoning_id>.highlight_citation
index.options.<index_id>.num_retrieval
index.options.<index_id>.retrieval_mode
index.options.<index_id>.use_reranking
...
```

### 4. Ghép mọi thứ khi có một câu hỏi

Khi người dùng gửi câu hỏi, `ChatPage.create_pipeline` trong `ktem/pages/chat/__init__.py` làm các bước sau:

1. Lấy `reasoning_cls = reasonings[settings["reasoning.use"]]`.
2. Với mỗi index được chọn, gọi `index.get_retriever_pipelines(settings, user_id, selected)`. `FileIndex` cắt các key `index.options.<id>.*`, gọi `DocumentRetrievalPipeline.get_pipeline(...)` để lấy embedding và reranker từ manager, rồi gắn `Source`, `Index`, `VS`, `DS` của chính collection đó vào retriever.
3. Gọi `reasoning_cls.get_pipeline(settings, states, retrievers)`. Hàm này chọn LLM từ `llms`, chọn kiểu trích dẫn, gán template, ngôn ngữ, số lượt chat cần nhớ.
4. Chạy `pipeline.stream(message, conv_id, history)` và đọc các `Document` trả về theo channel.

Ví dụ gọi trực tiếp, không cần UI (phác thảo, cần DB và index đã được khởi tạo):

```python
from ktem.components import reasonings
from ktem.reasoning.simple import FullQAPipeline

reasonings[FullQAPipeline.get_info()["id"]] = FullQAPipeline

retrievers = file_index.get_retriever_pipelines(settings, user_id=1, selected=selected)
pipeline = FullQAPipeline.get_pipeline(settings, states={}, retrievers=retrievers)

for doc in pipeline.stream("Hợp đồng có điều khoản phạt không?", conv_id="demo", history=[]):
    if doc.channel == "chat" and doc.content:
        print(doc.content, end="")
```

## Mở rộng

Thêm reasoning mới: tạo lớp kế thừa `ktem.reasoning.base.BaseReasoning`, cài `get_info()` (trả `id`, `name`, `description`), `get_user_settings()`, `get_pipeline(settings, states, retrievers)` và `stream()`. Sau đó thêm dotted path vào `KH_REASONINGS`.

Thêm loader cho định dạng mới: viết lớp kế thừa `kotaemon.loaders.BaseReader` với `load_data(file_path, extra_info)` trả về `list[Document]`, rồi thêm vào `KH_DEFAULT_FILE_EXTRACTORS` hoặc khai báo trong `settings.FILE_INDEX_PIPELINE_FILE_EXTRACTORS` (đọc trong `dev_settings()` của `pipelines.py`).

Đổi chunk size: đặt `FILE_INDEX_PIPELINE_SPLITTER_CHUNK_SIZE` và `FILE_INDEX_PIPELINE_SPLITTER_CHUNK_OVERLAP` trong `flowsettings.py`, hoặc đặt `chunk_size`, `chunk_overlap` trong config của index.

Đổi store: sửa `__type__` của `KH_DOCSTORE` (LanceDB, Elasticsearch, SimpleFile) hoặc `KH_VECTORSTORE` (Chroma, LanceDB, Milvus, Qdrant, InMemory, SimpleFile).

Thêm loại index mới: kế thừa `ktem.index.base.BaseIndex` (hoặc `FileIndex` nếu chỉ muốn đổi pipeline), thêm vào `KH_INDEX_TYPES` và tạo một entry trong `KH_INDICES`. Các index GraphRAG trong `ktem/index/file/graph/` là ví dụ: chúng kế thừa `FileIndex` và chỉ thay lớp indexing và retriever.

Đổi prompt: sửa các hằng số trong `citation_qa.py`, hoặc truyền `qa_prompt` mới qua settings như mô tả ở phần trước.

## Biến môi trường

Xem đầy đủ trong [.env.example](.env.example). Các biến hay dùng:

| Biến | Ý nghĩa |
|---|---|
| `OPENAI_API_KEY`, `OPENAI_API_BASE`, `OPENAI_CHAT_MODEL`, `OPENAI_EMBEDDINGS_MODEL` | Model OpenAI hoặc endpoint tương thích OpenAI |
| `AZURE_OPENAI_*` | Azure OpenAI |
| `LOCAL_MODEL`, `LOCAL_MODEL_EMBEDDINGS`, `KH_OLLAMA_URL` | Model chạy local qua Ollama |
| `COHERE_API_KEY`, `VOYAGE_API_KEY`, `MISTRAL_API_KEY`, `GOOGLE_API_KEY` | Nhà cung cấp khác (key Claude và Groq sửa trong `flowsettings.py`) |
| `AZURE_DI_ENDPOINT`, `AZURE_DI_CREDENTIAL` | Azure Document Intelligence cho `reader_mode=azure-di` |
| `PDF_SERVICES_CLIENT_ID`, `PDF_SERVICES_CLIENT_SECRET` | Adobe PDF Services cho `reader_mode=adobe` |
| `PADDLE_DEVICE` | `gpu` hoặc `cpu` cho PaddleOCR |
| `USE_MULTIMODAL` | Gửi ảnh evidence cho model đa phương thức |
| `USE_LIGHTRAG`, `USE_MS_GRAPHRAG`, `USE_NANO_GRAPHRAG` | Bật các loại index GraphRAG |
| `CONTEXT_RELEVANT_WARNING_SCORE` | Ngưỡng cảnh báo evidence kém liên quan (mặc định 0.3) |
| `USE_LOW_LLM_REQUESTS` | Tắt trích dẫn mặc định để giảm số lần gọi LLM |

## Giới hạn hiện tại

- Mã nguồn giống kotaemon gốc, chưa có chỉnh sửa riêng cho TriNexis.
- `AddQueryContextPipeline` (viết lại truy vấn từ lịch sử chat) đang bị comment trong `FullQAPipeline.retrieve`, nên câu hỏi được dùng nguyên văn để tìm kiếm.
- Key của Claude và Groq phải sửa trực tiếp trong `flowsettings.py` hoặc trong tab Resources, không đọc từ `.env`.
- Mặc định mọi dữ liệu (SQLite, docstore, vectorstore, file upload) nằm trong `ktem_app_data/`. Thư mục này nằm trong `.gitignore`.

## Bản quyền

Mã nguồn lấy từ [Cinnamon/kotaemon](https://github.com/Cinnamon/kotaemon) và giữ giấy phép Apache License 2.0 (xem [LICENSE.txt](LICENSE.txt)). README này là tài liệu viết thêm cho TriNexis-AI.
