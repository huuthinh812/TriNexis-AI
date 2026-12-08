"""Shared brand and bilingual copy for the Gradio workspace."""


def t(en: str, vi: str) -> str:
    return f'<span class="t-en">{en}</span><span class="t-vi">{vi}</span>'


def logo_mark(size: int = 32) -> str:
    return (
        f'<svg class="tnx-mark" width="{size}" height="{size}" '
        'viewBox="0 0 32 32" '
        'xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
        '<rect width="32" height="32" rx="8" fill="currentColor"/>'
        '<path d="M16 7.5 24 22H8Z M16 7.5V17 M8 22l8-5 8 5" '
        'stroke="#fff" stroke-width="1.4" fill="none"/>'
        '<g fill="#fff"><circle cx="16" cy="7.5" r="2"/>'
        '<circle cx="8" cy="22" r="2"/><circle cx="24" cy="22" r="2"/>'
        '<circle cx="16" cy="17" r="1.75"/></g></svg>'
    )


SIDEBAR_ICON = (
    '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" '
    'stroke="currentColor" stroke-width="1.6" aria-hidden="true">'
    '<rect x="3" y="5" width="18" height="14" rx="2"/>'
    '<path d="M9 5v14"/></svg>'
)
SUN_ICON = (
    '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" '
    'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" '
    'aria-hidden="true">'
    '<circle cx="12" cy="12" r="4"/>'
    '<path d="M12 2v2m0 16v2M2 12h2m16 0h2'
    'M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></svg>'
)

APP_HEADER_HTML = (
    '<header class="tnx-header">'
    '<a class="tnx-skip" href="#chat-input" hidden>Skip to question</a>'
    f'<span class="tnx-brand">{logo_mark()}<strong>TriNexis-AI</strong></span>'
    '<div id="tnx-preferences">'
    '<button type="button" id="toggle-dark-button" aria-label="Dark mode" '
    f'aria-pressed="false">{SUN_ICON}</button>'
    '<a id="tnx-intro-login" href="#tnx-login-shell" hidden>'
    + t("Sign in", "Đăng nhập")
    + '<span aria-hidden="true">↗</span></a></div></header>'
)

CHAT_TOOLBAR_HTML = (
    '<div class="tnx-chat-toolbar">'
    '<button type="button" id="tnx-sidebar-toggle" aria-expanded="false" '
    'aria-controls="conv-settings-panel">'
    '<span class="tnx-sr-only">' + t("Document sources", "Tài liệu nguồn")
    + "</span>"
    f"{SIDEBAR_ICON}</button>"
    '<h1 class="tnx-chat-label">' + t("Document chat", "Hỏi đáp tài liệu")
    + "</h1>"
    '<button type="button" id="tnx-source-toggle" '
    'aria-controls="chat-info-panel" aria-expanded="false">'
    + t("Citations", "Trích dẫn")
    + "</button></div>"
)

SIDEBAR_HEADER_HTML = (
    '<div class="tnx-drawer-heading">'
    '<h2 id="tnx-library-heading">' + t("Sources", "Tài liệu nguồn") + "</h2>"
    '<button type="button" class="tnx-close" data-tnx-close="sidebar" '
    'aria-label="Close sidebar">&times;</button></div>'
)

SOURCE_HEADER_HTML = (
    '<div class="tnx-drawer-heading">'
    '<h2 id="tnx-sources-heading">' + t("Citations", "Trích dẫn") + "</h2>"
    '<button type="button" class="tnx-close" data-tnx-close="sources" '
    'aria-label="Close sources">&times;</button></div>'
)

SOURCE_EMPTY_HTML = (
    '<div id="tnx-evidence-empty">'
    + t(
        "Select a citation in an answer to read its original passage here.",
        "Bấm vào trích dẫn trong câu trả lời để đọc đoạn gốc tại đây.",
    )
    + "</div>"
)

SIDEBAR_NAV_HTML = """
<nav class="tnx-sidebar-nav" aria-label="Workspace">
  <button type="button" data-tnx-tab="indices-tab" hidden>Files</button>
  <button type="button" data-tnx-tab="settings-tab" hidden>Settings</button>
  <button type="button" data-tnx-tab="resources-tab"
    hidden>Resources</button>
  <button type="button" data-tnx-tab="help-tab" hidden>Help</button>
</nav>
"""


def _suggestion(label_en: str, label_vi: str, en: str, vi: str) -> str:
    return (
        '<button type="button" class="tnx-suggest">'
        f'{t(label_en, label_vi)}'
        f'<span class="tnx-suggest-text" hidden>{t(en, vi)}</span>'
        '</button>'
    )


CHAT_EMPTY_HTML = (
    f'<div class="tnx-empty">{logo_mark(40)}<h1>'
    + t("Read and ask", "Đọc và hỏi tài liệu")
    + "</h1><p>"
    + t(
        "Add sources, then ask a question about them.",
        "Thêm tài liệu nguồn rồi đặt câu hỏi về nội dung.",
    )
    + '</p><div class="tnx-empty-actions">'
    '<button type="button" class="tnx-start-upload" hidden>'
    + t("Attach a file", "Đính kèm tệp")
    + '<span aria-hidden="true">＋</span></button>'
    '<div class="tnx-suggestions">'
    + _suggestion(
        "Summarize", "Tóm tắt",
        "Summarize this document and list its main points.",
        "Hãy tóm tắt tài liệu này và liệt kê các ý chính.",
    )
    + _suggestion(
        "Find important dates", "Tìm mốc thời gian",
        "What are the important dates, and what happens on each date?",
        "Tài liệu nêu những mốc thời gian nào và mỗi mốc có sự kiện gì?",
    )
    + "</div></div></div>"
)
