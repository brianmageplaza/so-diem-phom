# Sổ điểm Phỏm

App ghi và tính điểm cho đội chơi phỏm (tá lả) ở nhà. Người dùng nói tiếng Việt — trả lời bằng tiếng Việt, dễ hiểu với người không làm kỹ thuật. Với thay đổi lớn: phân tích và xác nhận với người dùng trước khi sửa code.

## Cấu trúc
- `index.html` — toàn bộ app (HTML + CSS + JS thuần, không build, không thư viện ngoài, chạy không cần mạng).
- `sw.js` — service worker: ưu tiên mạng (timeout 4s), mất mạng thì dùng bản cache. Đổi danh sách file thì cập nhật `FILES`.
- `manifest.webmanifest`, `icons/` — để cài app lên màn hình chính (Android có nút "Cài app", iPhone hiện hướng dẫn).
- `CNAME` — tên miền riêng do người dùng gắn. **Không được xóa.**

## Triển khai
- GitHub Pages từ nhánh `main`, thư mục gốc. Đẩy lên `main` là ~1 phút sau trang tự cập nhật.
- Link chính: **https://tala.wpplaza.io** (repo: github.com/brianmageplaza/so-diem-phom).
- Luôn `git pull --rebase` trước khi đẩy (người dùng có thể sửa trực tiếp trên GitHub).
- **Không đổi tên miền/đường dẫn**: dữ liệu nằm trong localStorage của trình duyệt (key `so-diem-phom-v1`), gắn với origin `https://tala.wpplaza.io`. Đổi origin = người dùng không thấy dữ liệu cũ.
- Dữ liệu cũ phải luôn đọc được: thêm trường mới thì cho giá trị mặc định trong `migrate()`; không đổi ý nghĩa trường cũ.

## Luật tính điểm đã chốt (mặc định, chỉnh được trong app)
- Bàn 4 người: Nhì trả Nhất 1, Ba 2, Bét 3. Bàn 3 người: Nhì 1, Ba 2 (không có Bét). Bàn 2 người: Nhì 1.
- Cháy (móm) trả Nhất 4. Cả làng cháy: người cháy đầu tiên làm Nhất, những người còn lại trả như cháy; thống kê vẫn ghi người đó 1 lần cháy (không tính 1 lần Nhất).
- Ăn cây thường: không tính, không ghi. Bị ăn chốt: trả người ăn 4 (tính cả trong ván ù/đền làng). Ô chọn người ăn chốt hiện sẵn; có nhập thì tính, không nhập thì thôi.
- Ù (thường/tròn/khan như nhau): mỗi người trả 5. Ù đền: người đền trả thay cả làng.
- Đền làng (rút thừa bài, chia sai, đánh 2 lần...; ván bị hủy): người phạm lỗi trả mỗi người còn lại = điểm ù (`denlang: null` = theo điểm ù; có thể đặt riêng). Một ván chỉ một người phạm lỗi. Coi như chia lại — người đánh trước giữ nguyên.
- 1 điểm = 10.000đ.

## Tính năng khác
- Nhiều buổi chơi, tên tự đặt theo ngày giờ bắt đầu. Tối đa 4 người; chọn người không cần theo thứ tự (app không theo dõi chỗ ngồi/chiều đánh — người dùng đã quyết định chỉ ghi điểm).
- Người vào/ra giữa buổi: điểm tính riêng từng người, quay lại thì cộng tiếp.
- App lưu diễn biến từng ván (event), điểm luôn tính lại từ đó → sửa ván cũ hoặc đổi luật đều tính lại đúng.
- Thống kê buổi (xem cả khi đang chơi), thống kê tổng theo tháng/năm, hồ sơ người chơi, "ai trả ai", xuất chữ/ảnh để gửi Zalo, sao lưu/khôi phục file JSON.

## Kiểm tra trước khi đẩy
- Chạy thử bằng một server tĩnh (ví dụ `npx serve` hoặc `python -m http.server`) và trình duyệt cỡ điện thoại (375px), cả giao diện sáng/tối.
- Kiểm tra tổng điểm mỗi ván = 0 với các trường hợp: ván thường, có cháy, cả làng cháy, ù, ù đền, đền làng, ăn chốt, bàn 3 người, người ra/vào giữa buổi.
- Không dùng tên hàm/biến toàn cục trùng thuộc tính `window` (từng lỗi vì đặt hàm tên `top`).
- Dọn dữ liệu thử (localStorage, service worker, cache) sau khi test.
