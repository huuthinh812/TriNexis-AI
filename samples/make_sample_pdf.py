"""Build samples/so-tay-nhan-vien.pdf, a fictional employee handbook for testing.

Writes samples/so-tay-nhan-vien.html, then prints it to PDF with headless
Microsoft Edge (or Chrome). Run from the repo root:

    .venv/Scripts/python samples/make_sample_pdf.py
"""

import shutil
import subprocess
from pathlib import Path

HERE = Path(__file__).parent
HTML = HERE / "so-tay-nhan-vien.html"
OUT = HERE / "so-tay-nhan-vien.pdf"

BROWSERS = [
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    shutil.which("msedge") or "",
    shutil.which("google-chrome") or "",
    shutil.which("chromium") or "",
]

CSS = """
@page { size: A4; margin: 20mm 20mm 18mm; }
body { font-family: Arial, "Segoe UI", sans-serif; font-size: 11pt; line-height: 1.5; color: #1e293b; }
h1 { font-size: 22pt; color: #4f46e5; margin-bottom: 4pt; }
h2 { font-size: 15pt; color: #4f46e5; margin-top: 10pt; margin-bottom: 4pt; }
h3 { font-size: 12pt; color: #0f172a; margin-top: 8pt; margin-bottom: 2pt; }
p { margin-top: 3pt; margin-bottom: 3pt; text-align: justify; }
.note { color: #64748b; font-size: 9.5pt; }
table { border-collapse: collapse; width: 100%; margin-top: 6pt; }
th { background-color: #eef2ff; font-weight: bold; }
th, td { border: 1px solid #94a3b8; padding: 4pt; font-size: 10pt; }
.page { page-break-after: always; }
.page:last-child { page-break-after: auto; }
"""

PAGES = [
    # page 1
    """
<h1>SỔ TAY NHÂN VIÊN</h1>
<p><b>Công ty TNHH Nexa Demo</b> (doanh nghiệp giả định, dùng để thử nghiệm TriNexis-AI)</p>
<p>Phiên bản 3.2, có hiệu lực từ ngày 01/01/2026.</p>
<p class="note">Tài liệu này là dữ liệu mẫu. Tên công ty, con số và quy định đều được tạo ra
để kiểm tra khả năng hỏi đáp trên tài liệu, không phản ánh doanh nghiệp có thật.</p>
<h2>1. Giới thiệu chung</h2>
<p>Nexa Demo được thành lập năm 2018 tại Hà Nội, hoạt động trong lĩnh vực phát triển phần mềm
quản lý cho doanh nghiệp vừa và nhỏ. Tính đến tháng 12/2025, công ty có 186 nhân viên tại hai
văn phòng: Hà Nội (124 người) và Đà Nẵng (62 người).</p>
<p>Sổ tay này quy định quyền lợi và nghĩa vụ của người lao động, áp dụng cho nhân viên chính
thức, nhân viên thử việc và thực tập sinh. Trường hợp sổ tay khác với hợp đồng lao động, điều
khoản có lợi hơn cho người lao động sẽ được áp dụng.</p>
<h2>2. Giá trị cốt lõi</h2>
<p><b>Minh bạch:</b> thông tin về lương, đánh giá và thăng tiến được công bố rõ ràng.</p>
<p><b>Trách nhiệm:</b> mỗi nhân viên chịu trách nhiệm về kết quả công việc được giao.</p>
<p><b>Học hỏi:</b> công ty dành ngân sách đào tạo 8.000.000 đồng mỗi người mỗi năm.</p>
""",
    # page 2
    """
<h2>3. Thời gian làm việc</h2>
<p>Thời gian làm việc tiêu chuẩn là 40 giờ mỗi tuần, từ thứ Hai đến thứ Sáu. Giờ làm việc
linh hoạt: nhân viên bắt đầu trong khoảng 8:00 đến 9:30 và làm đủ 8 giờ mỗi ngày, trong đó
có 1 giờ nghỉ trưa không tính vào giờ làm.</p>
<p>Giờ cốt lõi bắt buộc có mặt (trực tiếp hoặc trực tuyến) là từ 10:00 đến 16:00.</p>
<h3>3.1. Làm việc từ xa</h3>
<p>Nhân viên chính thức được làm việc từ xa tối đa 2 ngày mỗi tuần, cần đăng ký trên hệ thống
nhân sự trước 17:00 của ngày làm việc liền trước. Nhân viên thử việc không áp dụng chế độ
làm việc từ xa.</p>
<h3>3.2. Làm thêm giờ</h3>
<p>Làm thêm giờ phải được quản lý trực tiếp phê duyệt trước. Mức chi trả:</p>
<table>
<tr><th>Thời điểm làm thêm</th><th>Hệ số lương</th></tr>
<tr><td>Ngày thường</td><td>150%</td></tr>
<tr><td>Ngày nghỉ hằng tuần</td><td>200%</td></tr>
<tr><td>Ngày lễ, Tết</td><td>300%</td></tr>
</table>
<p>Tổng số giờ làm thêm không vượt quá 40 giờ mỗi tháng và 200 giờ mỗi năm.</p>
""",
    # page 3
    """
<h2>4. Chế độ nghỉ phép</h2>
<h3>4.1. Phép năm</h3>
<p>Nhân viên chính thức được nghỉ <b>12 ngày phép năm có hưởng lương</b>. Cứ đủ 5 năm làm việc
liên tục tại công ty, số ngày phép năm được cộng thêm 1 ngày. Nhân viên làm chưa đủ 12 tháng
được tính phép theo tỷ lệ số tháng thực tế làm việc.</p>
<p>Đơn xin nghỉ phép phải gửi trên hệ thống nhân sự trước ít nhất <b>3 ngày làm việc</b> đối với
nghỉ từ 1 đến 2 ngày, và trước ít nhất <b>10 ngày làm việc</b> đối với nghỉ từ 3 ngày trở lên.</p>
<p>Số ngày phép chưa dùng hết trong năm được chuyển sang năm sau tối đa 5 ngày và phải dùng
trước ngày 31/03 của năm sau. Phần vượt quá 5 ngày được thanh toán bằng tiền theo lương cơ bản.</p>
<h3>4.2. Nghỉ ốm</h3>
<p>Nhân viên được nghỉ ốm có hưởng lương tối đa 5 ngày mỗi năm. Nghỉ ốm từ 2 ngày liên tiếp
trở lên cần nộp giấy xác nhận của cơ sở y tế trong vòng 5 ngày làm việc kể từ khi đi làm lại.</p>
<h3>4.3. Nghỉ việc riêng có hưởng lương</h3>
<p>Kết hôn: 3 ngày. Con kết hôn: 1 ngày. Bố, mẹ, vợ hoặc chồng, con mất: 3 ngày.</p>
""",
    # page 4
    """
<h2>4. Chế độ nghỉ phép (tiếp theo)</h2>
<h3>4.4. Bảng tổng hợp số ngày phép năm theo thâm niên</h3>
<table>
<tr><th>Thâm niên</th><th>Phép năm</th><th>Được chuyển sang năm sau</th></tr>
<tr><td>Dưới 5 năm</td><td>12 ngày</td><td>Tối đa 5 ngày</td></tr>
<tr><td>Từ 5 đến dưới 10 năm</td><td>13 ngày</td><td>Tối đa 5 ngày</td></tr>
<tr><td>Từ 10 đến dưới 15 năm</td><td>14 ngày</td><td>Tối đa 5 ngày</td></tr>
<tr><td>Từ 15 năm trở lên</td><td>15 ngày</td><td>Tối đa 5 ngày</td></tr>
</table>
<h3>4.5. Nghỉ thai sản</h3>
<p>Lao động nữ được nghỉ thai sản 6 tháng theo quy định của pháp luật. Ngoài khoản trợ cấp
của bảo hiểm xã hội, công ty hỗ trợ thêm 5.000.000 đồng khi sinh con. Lao động nam được nghỉ
5 ngày làm việc khi vợ sinh con, 7 ngày nếu vợ sinh mổ.</p>
<h3>4.6. Nghỉ không lương</h3>
<p>Nhân viên có thể xin nghỉ không lương tối đa 30 ngày mỗi năm, cần được Giám đốc bộ phận và
phòng Nhân sự phê duyệt.</p>
""",
    # page 5
    """
<h2>5. Lương, thưởng và phúc lợi</h2>
<p>Lương được trả vào <b>ngày 5 hằng tháng</b> qua chuyển khoản. Nếu ngày 5 rơi vào ngày nghỉ,
lương được trả vào ngày làm việc liền trước.</p>
<p>Công ty xét tăng lương mỗi năm một lần vào tháng 4, dựa trên kết quả đánh giá hiệu suất.
Thưởng tháng lương thứ 13 được chi trước Tết Nguyên đán, cho nhân viên làm đủ 12 tháng.</p>
<h3>5.1. Phụ cấp</h3>
<table>
<tr><th>Khoản phụ cấp</th><th>Mức hằng tháng</th><th>Điều kiện</th></tr>
<tr><td>Ăn trưa</td><td>880.000 đồng</td><td>Tất cả nhân viên</td></tr>
<tr><td>Gửi xe</td><td>150.000 đồng</td><td>Làm việc tại văn phòng</td></tr>
<tr><td>Điện thoại</td><td>300.000 đồng</td><td>Trưởng nhóm trở lên</td></tr>
<tr><td>Làm việc từ xa</td><td>200.000 đồng</td><td>Nhân viên chính thức</td></tr>
</table>
<h3>5.2. Bảo hiểm sức khỏe</h3>
<p>Nhân viên chính thức được mua bảo hiểm sức khỏe nâng cao với hạn mức 60.000.000 đồng mỗi
năm. Người thân (vợ hoặc chồng, con dưới 18 tuổi) được mua cùng gói với mức hỗ trợ 50% phí.</p>
""",
    # page 6
    """
<h2>6. Kỷ luật lao động</h2>
<p>Các vi phạm được xử lý theo bậc: nhắc nhở, khiển trách bằng văn bản, kéo dài thời hạn
nâng lương tối đa 6 tháng, và sa thải.</p>
<table>
<tr><th>Hành vi vi phạm</th><th>Mức xử lý lần đầu</th><th>Tái phạm</th></tr>
<tr><td>Đi muộn quá 30 phút trong giờ cốt lõi, từ 3 lần/tháng</td><td>Nhắc nhở</td><td>Khiển trách bằng văn bản</td></tr>
<tr><td>Nghỉ không báo trước 1 ngày</td><td>Khiển trách bằng văn bản</td><td>Kéo dài nâng lương 3 tháng</td></tr>
<tr><td>Làm lộ dữ liệu khách hàng</td><td>Kéo dài nâng lương 6 tháng</td><td>Sa thải</td></tr>
<tr><td>Tự ý nghỉ 5 ngày cộng dồn trong 30 ngày</td><td>Sa thải</td><td>(không áp dụng)</td></tr>
</table>
<h2>7. An toàn thông tin</h2>
<p>Mật khẩu tài khoản công ty phải có ít nhất 12 ký tự và được đổi mỗi 90 ngày. Bật xác thực
hai lớp là bắt buộc với email và hệ thống quản lý mã nguồn.</p>
<p>Sự cố mất thiết bị hoặc nghi ngờ lộ dữ liệu phải báo cho bộ phận IT qua địa chỉ nội bộ
it-helpdesk@nexa-demo.local trong vòng <b>2 giờ</b> kể từ khi phát hiện.</p>
<h2>8. Liên hệ</h2>
<p>Phòng Nhân sự: tầng 6, văn phòng Hà Nội, máy lẻ 106. Giờ tiếp nhận: 9:00 đến 17:00 các ngày
làm việc.</p>
""",
]


def main():
    body = "".join(f'<div class="page">{page}</div>' for page in PAGES)
    HTML.write_text(
        "<!DOCTYPE html><html lang='vi'><head><meta charset='utf-8'>"
        "<title>Sổ tay nhân viên - Nexa Demo (mẫu)</title>"
        f"<style>{CSS}</style></head><body>{body}</body></html>",
        encoding="utf-8",
    )
    browser = next((b for b in BROWSERS if b and Path(b).exists()), None)
    if browser is None:
        raise SystemExit(f"Wrote {HTML}. No Edge/Chrome found: open it and print to PDF.")
    subprocess.run(
        [
            browser,
            "--headless=new",
            "--disable-gpu",
            "--no-pdf-header-footer",
            f"--print-to-pdf={OUT.resolve()}",
            HTML.resolve().as_uri(),
        ],
        timeout=120,
        check=False,
    )
    print(f"wrote {OUT} ({OUT.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
