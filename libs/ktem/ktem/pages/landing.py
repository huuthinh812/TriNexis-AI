"""Public introduction and the sign-in presentation."""

from html import escape

from ktem.pages.brand import t


def cover_art(base_path, *, eager=False):
    src = escape(
        f"{base_path.rstrip('/')}/file=libs/ktem/ktem/assets/img/"
        "source-study.webp",
        quote=True,
    )
    priority = 'fetchpriority="high"' if eager else 'loading="lazy"'
    return f'<img src="{src}" alt="" width="1440" height="960" {priority}>'


def introduction(base_path):
    return f"""
<main class="tnx-public" aria-labelledby="tnx-introduction-title">
  <section class="tnx-introduction">
    <div class="tnx-introduction-copy">
      <h1 id="tnx-introduction-title" tabindex="-1">
        {t("Ask your documents.", "Hỏi tài liệu.")}
        <em>{t("Find the exact passage.", "Mở đúng đoạn trích.")}</em>
      </h1>
      <p>{t(
          "Upload your files, ask a question, and follow the citations "
          "back to the original passages.",
          "Tải tài liệu lên, đặt câu hỏi và mở trích dẫn để đọc lại "
          "đúng đoạn văn bản gốc.",
      )}</p>
      <a class="tnx-public-action" href="#tnx-example">
        {t("See an example", "Xem một ví dụ")}
        <span aria-hidden="true">↓</span>
      </a>
    </div>
    <div class="tnx-hero-art">{cover_art(base_path, eager=True)}</div>
  </section>
  <section id="tnx-example" class="tnx-example"
    aria-labelledby="tnx-example-title">
    <div class="tnx-example-intro">
      <h2 id="tnx-example-title" tabindex="-1">
        {t("From answer to source", "Từ câu trả lời đến tài liệu gốc")}
      </h2>
      <p>{t(
          "Open the citation in this example from the TriNexis-AI guide.",
          "Bấm vào trích dẫn trong ví dụ từ hướng dẫn TriNexis-AI.",
      )}</p>
    </div>
    <div class="tnx-example-thread">
      <p class="tnx-example-question">{t(
          "How do I choose which files to ask about?",
          "Làm sao để chỉ hỏi trên những tệp mình chọn?",
      )}</p>
      <p class="tnx-example-answer">{t(
          "In Chat, use <strong>Sources</strong> to choose the files "
          "you want to search.",
          "Trong Trò chuyện, chọn những tệp bạn muốn tìm ở cột "
          "<strong>Tài liệu nguồn</strong>.",
      )}</p>
      <details class="tnx-example-source">
        <summary><span class="tnx-citation-index">1</span>
          {t("Read the cited passage", "Đọc đoạn trích")}
          <span class="tnx-example-chevron" aria-hidden="true">⌄</span>
        </summary>
        <div class="tnx-example-excerpt">
          <strong>{t(
              "TriNexis-AI usage guide · Chat with your documents",
              "Hướng dẫn TriNexis-AI · Hỏi đáp tài liệu",
          )}</strong>
          <blockquote lang="en">Open <b>Chat</b> and use <b>Sources</b>
            to search all indexed documents or choose specific files.
            On a small screen, open <b>Sources</b> with the sidebar
            button.</blockquote>
        </div>
      </details>
    </div>
  </section>
</main>
"""


def sign_in_art(base_path):
    return f'<div class="tnx-sign-in-art">{cover_art(base_path)}</div>'


LOGIN_CARD_HEAD_HTML = f"""
<a class="tnx-login-back" href="#tnx-introduction">
  <span aria-hidden="true">←</span>{t("Introduction", "Trang giới thiệu")}
</a>
<h1 id="tnx-sign-in-title" class="tnx-login-title" tabindex="-1">
  {t("Sign in", "Đăng nhập")}
</h1>
<p class="tnx-login-description">{t(
    "Use your TriNexis-AI account to open your workspace.",
    "Dùng tài khoản TriNexis-AI để mở không gian làm việc.",
)}</p>
"""

PASSWORD_TOGGLE_HTML = f"""
<button type="button" class="tnx-password-toggle" data-tnx-password-toggle
  aria-controls="tnx-sign-in-password" aria-pressed="false">
  {t("Show password", "Hiện mật khẩu")}
</button>
"""

MISSING_LOGIN_FIELDS = t(
    "Enter your username and password.",
    "Nhập tên đăng nhập và mật khẩu.",
)

INVALID_LOGIN = t(
    "Your username or password is incorrect. Please try again.",
    "Tên đăng nhập hoặc mật khẩu chưa đúng. Hãy thử lại.",
)
