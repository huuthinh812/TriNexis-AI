// TriNexis-AI: EN/VI switch for interface labels.
// Translates exact UI strings in the DOM; chat messages, inputs and code are left alone.
(function () {
  const STORAGE_KEY = "trinexis-lang";

  const VI = {
    // top tabs and pages
    "Chat": "Trò chuyện",
    "Files": "Tài liệu",
    "Resources": "Tài nguyên",
    "Settings": "Cài đặt",
    "Help": "Trợ giúp",
    "Welcome": "Chào mừng",
    "Skip to question": "Đến ô nhập câu hỏi",
    "Dark mode": "Chế độ tối",
    "Interface language": "Ngôn ngữ giao diện",
    "Workspace": "Không gian làm việc",
    "Welcome to TriNexis-AI!": "Chào mừng đến với TriNexis-AI!",
    "Welcome to TriNexis-AI first setup!": "Thiết lập TriNexis-AI lần đầu",
    "About": "Giới thiệu",
    "User Guide": "Hướng dẫn sử dụng",

    // login and users
    "Login": "Đăng nhập",
    "Logout": "Đăng xuất",
    "Sign-out": "Thoát",
    "Username": "Tên đăng nhập",
    "Password": "Mật khẩu",
    "New password": "Mật khẩu mới",
    "Confirm password": "Xác nhận mật khẩu",
    "Change password": "Đổi mật khẩu",
    "Confirm change password": "Xác nhận đổi mật khẩu",
    "Create user": "Tạo người dùng",
    "User list": "Danh sách người dùng",
    "Users": "Người dùng",
    "Admin": "Quản trị",
    "Current user: ___": "Người dùng hiện tại: ___",
    "Sign-in to create new chat": "Đăng nhập để tạo cuộc trò chuyện mới",

    // chat page
    "Conversations": "Cuộc trò chuyện",
    "Browse conversation": "Chọn cuộc trò chuyện",
    "New chat": "Cuộc trò chuyện mới",
    "Chat sessions": "Phiên trò chuyện",
    "History": "Lịch sử",
    "Conversation sidebar": "Thanh bên hội thoại",
    "Conversation options": "Tùy chọn hội thoại",
    "Close sidebar": "Đóng thanh bên",
    "Rename": "Đổi tên",
    "Press Enter to save": "Nhấn Enter để lưu",
    "Sources": "Nguồn tham chiếu",
    "Close sources": "Đóng nguồn tham chiếu",
    "Open PDF": "Mở PDF",
    "Close PDF preview": "Đóng bản xem trước PDF",
    "Expand PDF preview": "Mở rộng bản xem trước PDF",
    "Answer diagnostics": "Chẩn đoán câu trả lời",
    "Retrieval details": "Chi tiết truy xuất",
    "Document scope": "Phạm vi tài liệu",
    "Ask a question…": "Nhập câu hỏi…",
    "Document URLs": "Đường dẫn tài liệu",
    "Paste a document URL…": "Dán đường dẫn tài liệu…",
    "Suggest questions": "Gợi ý câu hỏi tiếp theo",
    "Answer language": "Ngôn ngữ trả lời",
    "Match the question": "Theo ngôn ngữ câu hỏi",
    "Model": "Mô hình",
    "Conversation name": "Tên cuộc trò chuyện",
    "Share this conversation": "Chia sẻ cuộc trò chuyện",
    "Shared": "Đã chia sẻ",
    "File Collection": "Bộ sưu tập tài liệu",
    "Public File Collection": "Tài liệu công khai",
    "GraphRAG Collection": "Bộ sưu tập GraphRAG",
    "LightRAG Collection": "Bộ sưu tập LightRAG",
    "Search All": "Tìm tất cả",
    "Search In File(s)": "Tìm trong file đã chọn",
    "No sources": "Không dùng nguồn",
    "Add sources": "Thêm nguồn",
    "Quick Upload": "Tải lên nhanh",
    "Send": "Gửi",
    "Regen": "Tạo lại",
    "Chat input": "Nhập câu hỏi",
    "Attach files": "Đính kèm tệp",
    "Type a message, use @WebSearch, or tag a file with @filename":
      "Nhập câu hỏi, dùng @WebSearch hoặc gắn file bằng @tênfile",
    "Chat settings": "Tùy chỉnh",
    "Chat Suggestion": "Gợi ý câu hỏi",
    "Suggest chat": "Gợi ý",
    "Information panel": "Bảng thông tin",
    "Mindmap (on)": "Sơ đồ tư duy (bật)",
    "Mindmap (off)": "Sơ đồ tư duy (tắt)",
    "Please wait for the indexing process to complete before adding your question.":
      "Vui lòng đợi lập chỉ mục xong rồi mới đặt câu hỏi.",
    "Use Web Links": "Dùng liên kết web",
    "Attached files": "File đính kèm",
    "Related papers": "Bài báo liên quan",
    "Browse popular daily papers": "Xem bài báo nổi bật trong ngày",

    // feedback
    "Feedback": "Phản hồi",
    "Correctness:": "Độ chính xác:",
    "The answer is correct": "Câu trả lời đúng",
    "The answer is incorrect": "Câu trả lời sai",
    "Other issue:": "Vấn đề khác:",
    "The answer is offensive": "Câu trả lời không phù hợp",
    "The evidence is incorrect": "Bằng chứng trích dẫn sai",
    "More detail (e.g. how wrong is it, what is the correct answer, etc...)":
      "Chi tiết thêm (sai ở đâu, đáp án đúng là gì...)",
    "This will send the current chat and the user settings to help with investigation":
      "Thao tác này gửi cuộc trò chuyện hiện tại và cài đặt của bạn để hỗ trợ kiểm tra lỗi",
    "Report": "Gửi báo cáo",

    // files page
    "Upload Files": "Tải file lên",
    "Add documents": "Thêm tài liệu",
    "Search documents": "Tìm tài liệu",
    "Search by name…": "Tìm theo tên…",
    "File name": "Tên tài liệu",
    "Type": "Loại",
    "Status": "Trạng thái",
    "Indexed": "Đã lập chỉ mục",
    "Not indexed": "Chưa lập chỉ mục",
    "Web link": "Liên kết web",
    "Other": "Khác",
    "Document details": "Chi tiết tài liệu",
    "Ask about this file": "Hỏi về tài liệu này",
    "Library options": "Tùy chọn kho tài liệu",
    "Download all files": "Tải xuống tất cả tài liệu",
    "One link per line": "Mỗi đường dẫn một dòng",
    "No documents found": "Không tìm thấy tài liệu",
    "Upload and Index": "Tải lên và lập chỉ mục",
    "Input web URLs": "Nhập URL trang web",
    "Directory upload": "Tải lên thư mục",
    "Directory path...": "Đường dẫn thư mục...",
    "Advanced indexing options": "Tùy chọn lập chỉ mục nâng cao",
    "Advance options": "Tùy chọn nâng cao",
    "Force reindex file": "Buộc lập chỉ mục lại",
    "Upload Progress": "Tiến trình tải lên",
    "Upload info": "Thông tin tải lên",
    "Upload result": "Kết quả tải lên",
    "Indexing completed.": "Lập chỉ mục hoàn tất.",
    "Clear Upload Info and Close": "Xóa thông tin tải lên và đóng",
    "Filter by name:": "Lọc theo tên:",
    "(1) Case-insensitive. (2) Search with empty string to show all files.":
      "(1) Không phân biệt hoa thường. (2) Để trống để hiện tất cả file.",
    "Delete all files": "Xóa tất cả file",
    "Selected file: (please select above)": "File đã chọn: (hãy chọn ở trên)",
    "Groups": "Nhóm",
    "Add new group": "Thêm nhóm mới",
    "Group name": "Tên nhóm",
    "Make private": "Đặt riêng tư",
    "Chunk type": "Loại đoạn",
    "Download": "Tải xuống",
    "Supported file types": "Loại file hỗ trợ",
    "Max file size (MB)": "Dung lượng tối đa (MB)",
    "File Upload": "Tải lên tài liệu",
    "File List": "Danh sách file",
    "Drop File Here": "Thả file vào đây",
    "or": "hoặc",
    "Or paste URLs": "Hoặc dán đường link",
    "Enter your username": "Nhập tên đăng nhập",
    "Enter your password": "Nhập mật khẩu",
    "- or -": "- hoặc -",
    "Click to Upload": "Bấm để tải lên",
    "Upload": "Tải lên",
    "Complete.": "Hoàn tất.",
    "[GraphRAG] Creating index... This can take a long time.":
      "[GraphRAG] Đang tạo chỉ mục... Việc này có thể mất nhiều thời gian.",
    "[GraphRAG] Creating/Updating index... This can take a long time.":
      "[GraphRAG] Đang tạo/cập nhật chỉ mục... Việc này có thể mất nhiều thời gian.",

    // resources page
    "Index Collections": "Bộ sưu tập chỉ mục",
    "LLMs": "Mô hình LLM",
    "Embeddings": "Embedding",
    "Rerankings": "Mô hình rerank",
    "MCP Servers": "Máy chủ MCP",
    "Add MCP Servers": "Thêm máy chủ MCP",
    "Add LLM": "Thêm LLM",
    "LLM vendors": "Nhà cung cấp LLM",
    "Vendors": "Nhà cung cấp",
    "View": "Xem",
    "Add": "Thêm",
    "Name": "Tên",
    "LLM name": "Tên LLM",
    "Index name": "Tên chỉ mục",
    "Index type": "Loại chỉ mục",
    "Index config": "Cấu hình chỉ mục",
    "Specification": "Cấu hình",
    "Spec description": "Mô tả cấu hình",
    "Set default": "Đặt làm mặc định",
    "Test connection": "Kiểm tra kết nối",
    "Test": "Kiểm tra",
    "Save": "Lưu",
    "Save & Close": "Lưu và đóng",
    "Delete": "Xóa",
    "Confirm delete": "Xác nhận xóa",
    "Confirm Delete": "Đồng ý xóa",
    "Cancel": "Hủy",
    "Close": "Đóng",
    "Proceed": "Tiếp tục",
    "Configuration (JSON)": "Cấu hình (JSON)",
    "Must be unique and non-empty.": "Phải duy nhất và không để trống.",
    "Must be unique. The name will be used to identify the LLM.":
      "Phải duy nhất. Tên này dùng để nhận diện LLM.",
    "Must be unique and non-empty. The name will be used to identify the embedding model.":
      "Phải duy nhất và không để trống. Tên này dùng để nhận diện mô hình embedding.",
    "Must be unique and non-empty. The name will be used to identify the reranking model.":
      "Phải duy nhất và không để trống. Tên này dùng để nhận diện mô hình rerank.",
    "Edit to rename this LLM.": "Sửa để đổi tên LLM này.",
    "Edit to rename this Embedding model.": "Sửa để đổi tên mô hình embedding này.",
    "Edit to rename this Reranking model.": "Sửa để đổi tên mô hình rerank này.",
    "Specification of the LLM in YAML format": "Cấu hình LLM dạng YAML",
    "Specification of the Embedding model in YAML format": "Cấu hình mô hình embedding dạng YAML",
    "Specification of the Embedding model in YAML format.": "Cấu hình mô hình embedding dạng YAML.",
    "Specification of the index in YAML format.": "Cấu hình chỉ mục dạng YAML.",
    "Admin configuration of the Index in YAML format": "Cấu hình quản trị của chỉ mục dạng YAML",
    "Choose the vendor for the LLM. Each vendor has different specification.":
      "Chọn nhà cung cấp LLM. Mỗi nhà cung cấp có cấu hình khác nhau.",
    "Choose the vendor of the Embedding model. Each vendor has different specification.":
      "Chọn nhà cung cấp mô hình embedding. Mỗi nhà cung cấp có cấu hình khác nhau.",
    "Choose the vendor of the Reranking model. Each vendor has different specification.":
      "Chọn nhà cung cấp mô hình rerank. Mỗi nhà cung cấp có cấu hình khác nhau.",
    "Set this LLM as default. This default LLM will be used by default across the application.":
      "Đặt LLM này làm mặc định cho toàn bộ ứng dụng.",
    "Set this LLM as default. If no default is set, a random LLM will be used. This default LLM will be used by other components by default if no LLM is specified for such components.":
      "Đặt LLM này làm mặc định. Nếu không có mặc định, hệ thống chọn ngẫu nhiên. Các thành phần không chỉ định LLM sẽ dùng LLM mặc định.",
    "Set this Embedding model as default. This default Embedding will be used by other components by default if no Embedding is specified for such components.":
      "Đặt mô hình embedding này làm mặc định cho các thành phần không chỉ định embedding.",
    "Set this Reranking model as default. This default Reranking will be used by other components by default if no Reranking is specified for such components.":
      "Đặt mô hình rerank này làm mặc định cho các thành phần không chỉ định rerank.",
    "IMPORTANT: Changing or deleting the index will require restarting the system. Some config settings will require rebuilding the index for the index to work properly.":
      "QUAN TRỌNG: Sửa hoặc xóa chỉ mục cần khởi động lại hệ thống. Một số thay đổi cấu hình cần lập chỉ mục lại để hoạt động đúng.",

    // settings page
    "User settings": "Cài đặt người dùng",
    "Retrieval settings": "Cài đặt truy xuất",
    "Reasoning settings": "Cài đặt suy luận",
    "Reasoning-specific settings": "Cài đặt riêng cho từng kiểu suy luận",
    "Save changes": "Lưu thay đổi",
    "General": "Chung",
    "Reasoning options": "Kiểu suy luận",
    "Reasoning method": "Phương pháp suy luận",
    "Language": "Ngôn ngữ",
    "Max context length (LLM)": "Độ dài context tối đa (LLM)",
    "File loader": "Bộ đọc file",
    "Default (open-source)": "Mặc định (mã nguồn mở)",
    "LLM for relevant scoring": "LLM chấm điểm liên quan",
    "LLM for scoring": "LLM chấm điểm",
    "Number of document chunks to retrieve": "Số đoạn tài liệu cần lấy",
    "Retrieval mode": "Chế độ truy xuất",
    "Prioritize table": "Ưu tiên bảng",
    "Use MMR": "Dùng MMR",
    "Use reranking": "Dùng rerank",
    "Use LLM relevant scoring": "Dùng LLM chấm điểm liên quan",
    "Embedding model": "Mô hình embedding",
    "Size of chunk (number of tokens)": "Kích thước đoạn (số token)",
    "Number of overlapping tokens between chunks": "Số token chồng lấn giữa các đoạn",
    "Max number of files that can be indexed": "Số file tối đa có thể lập chỉ mục",
    "Index batch size (reduce if you have rate limit issues)":
      "Kích thước lô lập chỉ mục (giảm nếu bị giới hạn tốc độ)",
    "Search type": "Kiểu tìm kiếm",
    "Index parser": "Bộ phân tích chỉ mục",
    "Language model": "Mô hình ngôn ngữ",
    "Citation style": "Kiểu trích dẫn",
    "citation: highlight": "trích dẫn: tô sáng",
    "citation: inline": "trích dẫn: trong câu",
    "no citation": "không trích dẫn",
    "Create Mindmap": "Tạo sơ đồ tư duy",
    "Create Embeddings Visualization": "Tạo biểu đồ embedding",
    "Use Multimodal Input": "Dùng đầu vào đa phương thức",
    "System Prompt": "Prompt hệ thống",
    "QA Prompt (contains {context}, {question}, {lang})": "Prompt hỏi đáp (chứa {context}, {question}, {lang})",
    "QA Prompt": "Prompt hỏi đáp",
    "Decompose Prompt": "Prompt tách câu hỏi",
    "Planner Prompt": "Prompt lập kế hoạch",
    "Solver Prompt": "Prompt giải",
    "Number of interactions to include": "Số lượt hội thoại đưa vào",
    "Maximum message length for context rewriting": "Độ dài tin nhắn tối đa để viết lại ngữ cảnh",
    "Maximum number of iterations the LLM can go through": "Số vòng lặp tối đa của LLM",
    "Language model for Planner": "Mô hình ngôn ngữ cho Planner",
    "Language model for Solver": "Mô hình ngôn ngữ cho Solver",
    "Highlight Citation": "Tô sáng trích dẫn",
    "Tools for knowledge retrieval": "Công cụ truy xuất kiến thức",
    "Simple QA": "Hỏi đáp đơn giản",
    "Complex QA": "Hỏi đáp phức tạp",
    "The language model to use for generating the answer. If None, the application default language model will be used.":
      "Mô hình dùng để sinh câu trả lời. Để trống thì dùng mô hình mặc định của ứng dụng.",
    "The maximum length of the message to trigger context addition. Exceeding this length, the message will be used as is.":
      "Tin nhắn ngắn hơn độ dài này sẽ được bổ sung ngữ cảnh; dài hơn thì giữ nguyên.",
    "The maximum number of chat interactions to include in the LLM":
      "Số lượt hội thoại gần nhất gửi kèm cho LLM",
    "The name of embedding model to use.": "Tên mô hình embedding sẽ dùng.",
    "Number of tokens of each text segment. Set 0 to use developer setting.":
      "Số token của mỗi đoạn văn bản. Đặt 0 để dùng cấu hình mặc định.",
    "Number of tokens that consecutive text segments should overlap with each other. Set 0 to use developer setting.":
      "Số token chồng lấn giữa hai đoạn liên tiếp. Đặt 0 để dùng cấu hình mặc định.",
    "The total number of files that can be indexed on the system. Set 0 to disable.":
      "Tổng số file có thể lập chỉ mục trên hệ thống. Đặt 0 để không giới hạn.",
    "The maximum size of file. Set 0 to disable.": "Dung lượng file tối đa. Đặt 0 để không giới hạn.",
    "The file types that can be indexed, separated by comma.":
      "Các loại file được lập chỉ mục, cách nhau bằng dấu phẩy.",
    "If private, files will not be accessible across users.":
      "Nếu riêng tư, người dùng khác không xem được file.",
    "Whether to use local or global search in the graph.":
      "Tìm kiếm cục bộ hay toàn cục trên đồ thị.",

    // first setup page
    "Set up TriNexis-AI": "Thiết lập TriNexis-AI",
    "Ollama (local)": "Ollama (chạy cục bộ)",
    "Skip setup": "Bỏ qua thiết lập",
    "Select your model provider": "Chọn nhà cung cấp mô hình",
    "Note: You can change this later. If you are not sure, go with the first option which fits most normal users.":
      "Lưu ý: bạn có thể đổi sau. Nếu chưa chắc, hãy chọn lựa chọn đầu tiên.",
    "OpenAI API Key": "OpenAI API Key",
    "I am an advance user. Skip this.": "Tôi là người dùng nâng cao. Bỏ qua bước này.",
    "Go to Chat": "Vào trang trò chuyện",
    "Hint": "Mẹo",
    "Logs": "Nhật ký",
  };

  const EN = {};
  for (const [k, v] of Object.entries(VI)) {
    if (k !== v && !(v in EN)) EN[v] = k;
  }

  // never touch chat messages, user input, code or editors
  const SKIP =
    "textarea, input, code, pre, script, style, .message, .message-row, " +
    "[data-testid='bot'], [data-testid='user'], .cm-editor, #trinexis-lang-switch, " +
    ".t-en, .t-vi, .tnx-empty, .tnx-brand, #file_list_view tbody td:nth-child(2), " +
    "#html-info-panel :is(.evidence-content, summary i), #html-info-panel mark";

  let lang = localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "vi";

  function swap(text) {
    const key = text.trim();
    if (!key) return null;
    const dict = lang === "vi" ? VI : EN;
    const repl = dict[key];
    if (repl === undefined) return null;
    return text.replace(key, repl);
  }

  function handleText(node) {
    const parent = node.parentElement;
    if (!parent || parent.closest(SKIP)) return;
    const out = swap(node.nodeValue || "");
    if (out !== null && out !== node.nodeValue) node.nodeValue = out;
  }

  function handleAttrs(el) {
    if (el.closest && el.closest("#trinexis-lang-switch button")) return;
    for (const attr of ["placeholder", "title", "aria-label"]) {
      const val = el.getAttribute && el.getAttribute(attr);
      if (!val) continue;
      const out = swap(val);
      if (out !== null && out !== val) el.setAttribute(attr, out);
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) return handleText(root);
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    handleAttrs(root);
    const tw = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT
    );
    let n;
    while ((n = tw.nextNode())) {
      if (n.nodeType === Node.TEXT_NODE) handleText(n);
      else handleAttrs(n);
    }
  }

  function placeSwitch() {
    const preferences = document.getElementById("tnx-preferences");
    const box = document.getElementById("trinexis-lang-switch");
    if (preferences && box && box.parentElement !== preferences) preferences.prepend(box);
  }

  function renderButton() {
    let box = document.getElementById("trinexis-lang-switch");
    if (!box) {
      box = document.createElement("div");
      box.id = "trinexis-lang-switch";
      box.setAttribute("role", "group");
      box.setAttribute("aria-label", "Interface language");
      box.innerHTML =
        '<button type="button" data-lang="en" lang="en" aria-label="English">EN</button>' +
        '<button type="button" data-lang="vi" lang="vi" aria-label="Tiếng Việt">VI</button>';
      box.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-lang]");
        if (!btn || btn.dataset.lang === lang) return;
        lang = btn.dataset.lang;
        localStorage.setItem(STORAGE_KEY, lang);
        renderButton();
        walk(document.body);
      });
      document.body.appendChild(box);
    }
    box.querySelectorAll("button").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang))
    );
    placeSwitch();
    document.documentElement.lang = lang;
  }

  function start() {
    renderButton();
    walk(document.body);
    new MutationObserver((mutations) => {
      placeSwitch();
      for (const m of mutations) {
        if (m.type === "characterData") handleText(m.target);
        else if (m.type === "attributes") handleAttrs(m.target);
        else m.addedNodes.forEach(walk);
      }
    }).observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["placeholder", "title", "aria-label"],
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
