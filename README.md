# NAU Timeline

Website tĩnh kể lại một ngày sinh hoạt của sinh viên Trường Đại học Nghệ An (NAU), qua 5 mốc giờ: 06:30, 09:00, 12:00, 15:30 và 19:00. Dự án được thực hiện cho môn Thiết kế Web.

## Các trang

- `index.html`: trang chủ, có carousel ảnh nổi bật tự chuyển sau 2 giây, phần giới thiệu.
- `moc-thoi-gian.html`: chọn mốc giờ hoặc ảnh, xem trước thẻ mốc thời gian và tải thẻ về dạng JPEG. Có ô tìm kiếm ảnh (không phân biệt dấu) và phân trang, 6 ảnh mỗi trang.
- `anh.html?id=...`: xem chi tiết một ảnh. Ví dụ: `anh.html?id=0630-01`.
- `nha-phat-trien.html`: thông tin về việc xây dựng website.
- `404.html`: trang báo lỗi khi không tìm thấy đường dẫn.

## Cấu trúc thư mục

```
css/styles.css            Giao diện chung, biến màu sáng/tối
js/scripts.js             Logic chính: carousel, mốc giờ, tìm kiếm, thẻ tải về, menu
js/motion.js              Hiệu ứng chuyển động
js/hero-3d.js             Nền hạt 3D trên trang chủ (Babylon.js)
js/image-3d.js            Hiệu ứng nghiêng 3D cho ảnh
js/vendor/babylon.min.js  Babylon.js 9.38.1, nạp cục bộ
assets/                   Ảnh và logo
design/mockup/            Bản mẫu thiết kế
BAO-CAO.md                Báo cáo của dự án
```

## Chạy dự án

Phải chạy qua máy chủ HTTP, không mở trực tiếp bằng `file://`. Khi mở bằng `file://`, các module JavaScript không nạp được và carousel, tìm kiếm, xem trước thẻ không hoạt động.

Cách 1: dùng VS Code với tiện ích **Live Server**, mở thư mục dự án, bấm "Go Live". Trang sẽ chạy tại `http://127.0.0.1:5501/`.

Cách 2: dùng Python từ thư mục dự án:

```
python -m http.server 8000
```

Sau đó mở `http://localhost:8000/`.

## Ghi chú kỹ thuật

- Không dùng CDN, không dùng localStorage hay sessionStorage. Babylon.js được nạp từ `js/vendor/`.
- Màu sắc đặt bằng biến CSS trong `:root`, có bản cho chế độ tối.
- Tôn trọng `prefers-reduced-motion`: khi bật, hiệu ứng chuyển động và nghiêng 3D bị tắt.
- Tệp tải về JPEG có viền đen và chân thẻ trắng; khung xem trước dùng viền mỏng hơn.

## Đã kiểm tra

Kiểm tra bằng Microsoft Edge trên Windows, ở hai cỡ màn hình 390 px và 1440 px, cả giao diện sáng và tối: không lỗi console, không tràn ngang. Chưa kiểm tra trên Firefox, Safari và điện thoại thật.

## Lưu ý

- Dung lượng: khoảng 10,6 MiB ảnh và khoảng 8,5 MB cho Babylon.js. Trang Mốc thời gian dùng lazy loading để giảm tải ban đầu.
- Dự án chưa có giấy phép mã nguồn.