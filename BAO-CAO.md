# Nâng cấp NAU Timeline

Nhánh `feat/nang-cap-trai-nghiem`, tạo từ main. Kiểm tra bằng trình duyệt qua HTTP ở 1440 px và 390 px.

## Skill

Đã đọc 117 tệp, mỗi đường dẫn một lần, theo thứ tự kiểm kê.

codex-ppt, find-skills, skill-creator, computer-use, visualize, ads-manager-account-admin, ads-manager-actionable-review, ads-manager-ad-creation, ads-manager-business-agent-setup, ads-manager-delivery-recovery, ads-manager-entity-management, ads-manager-feed-setup, ads-manager-help, ads-manager-insights, ads-manager-onboarding, ads-manager-review, ads-manager-setup, ads-manager-start-agent, ads-manager-starter-campaign, draft-business-agent, canva-agent-guide, canva-autofill, canva-brand-check, canva-bulk-create, canva-cli, canva-create-flyer, canva-design-feedback, canva-edit-design, canva-implement-feedback, canva-instagram-post, canva-product-ad, canva-resize-for-social-media, canva-social-media-campaign, canva-thumbnail-maker, figma-3d-transforms, figma-code-connect, figma-code-workflows, figma-create-new-file, figma-design-to-code, figma-generate-design, figma-generate-diagram, figma-generate-library, figma-generative-plugins, figma-implement-motion, figma-shaders, figma-spec, figma-swiftui, figma-use, figma-use-figjam, figma-use-motion, figma-use-slides, figma-weave-workflows, google-docs, google-drive, google-drive-comments, google-sheets, google-slides, artifact-template-analytics-dashboard, artifact-template-business-review, artifact-template-design-report, artifact-template-experiment-analysis, artifact-template-financial-budget, artifact-template-investment-committee-memo, artifact-template-legal-memorandum, artifact-template-market-trends-report, artifact-template-minimal-letterhead, artifact-template-operating-calendar, artifact-template-operating-review, artifact-template-project-kickoff, artifact-template-project-tracker, artifact-template-sales-pipeline, artifact-template-simple-dark-mode, artifact-template-simple-light-mode, artifact-template-strategy-memorandum, artifact-template-system-design, artifact-template-team-alignment, artifact-template-three-statement-forecast, maintain-space, manage-schedules, organize-space, write-page, starter-workflow, create-plugin, prepare-plugin-submission, update-plugin, plugin-management, remotion-best-practices, remotion-captions, remotion-create, remotion-docs, remotion-interactivity, remotion-maps, remotion-markup, remotion-multimedia, remotion-render, remotion-saas, remotion-studio, remotion-upgrade, sites, sites-remix, visualize, create-pet, pets, update-pet, documents, pdf, Presentations, excel-live-control, Spreadsheets, template-creator, create-statusline, imagegen, openai-docs, review-agent, skill-creator, skill-installer, cyber-ppt

Áp dụng: documents (giai đoạn 0, đối chiếu tài liệu), sites (giai đoạn 0–4 và 6, website cục bộ).

## Đối chiếu tài liệu

Bản 1.0 mô tả hành vi ở mục 4–7 nhưng không có bảng đánh số FR-01–FR-12. Phạm vi kiểm tra hồi quy gồm điều hướng, menu, danh sách ảnh, chi tiết và quay lại, ảnh nổi bật, dữ liệu liên hệ, tạo JPEG, chia sẻ và giảm chuyển động.

## Giai đoạn 0 · Đạt

8 ảnh PNG đầy trang lưu ngoài Git trong `%TEMP%/NAU-baseline-1440-4gnE7C` và `%TEMP%/NAU-baseline-390-b0keWP`. Trang chủ, mốc thời gian, chi tiết 0630-01 và giới thiệu đều có 0 lỗi console tại cả hai kích thước. Grep chú thích rỗng. Tệp đổi: `BAO-CAO.md`.

## Giai đoạn 1 · Đạt

Hai kích thước: trạng thái trống, cập nhật tên và ghi chú, Canvas 360 px, tải JPEG đúng tên, điều hướng bằng phím và giới hạn đầu/cuối đạt. Vuốt thật qua sự kiện cảm ứng trên Chrome 390 px đổi đúng ảnh. Bốn trang có 0 lỗi console trong lượt kiểm tra lại; grep rỗng. Tệp đổi: `anh.html`, `moc-thoi-gian.html`, `js/scripts.js`, `css/styles.css`, `BAO-CAO.md`.

## Giai đoạn 2 · Đạt

1440 và 390 px: chip 09:00 cho 3 ảnh, chọn tiếp một ảnh cho 1, Tất cả khôi phục 18. Thanh mốc nằm bên phải hoặc sát đáy, cập nhật `aria-current` khi cuộn và lọc. Không có nhãn lúc 05:59; lúc 15:45 cả chip và tiêu đề 15:30 có nhãn. Console 0, grep rỗng. Tệp đổi: `moc-thoi-gian.html`, `css/styles.css`, `js/scripts.js`, `BAO-CAO.md`.

## Giai đoạn 3 · Đạt

Tìm kiếm kết hợp chip, chuẩn hóa dấu và chữ hoa, bộ đếm, trạng thái rỗng và xóa lọc đạt. Ảnh nổi bật dùng hạt giống theo ngày, chọn 6/17 ảnh và loại 1200-01. Ảnh danh sách tải lười với tỉ lệ 16:9; kích thước khung không đổi khi ảnh tải. Ở 1440 px và 390 px, kiểm tra tìm kiếm, tải lại cùng ngày và bốn trang có 0 lỗi console. Grep chú thích rỗng. Tệp đổi: `moc-thoi-gian.html`, `js/scripts.js`, `css/styles.css`, `BAO-CAO.md`.

## Giai đoạn 4 · Đạt

Chế độ sáng/tối hoạt động ở 1440 px và 390 px. Tỷ lệ tương phản đo được trong tối là 15,71:1 cho chữ chính, 10,21:1 chữ phụ, 8,99:1 liên kết, 8,16:1 nút và 7,76:1 chữ đỏ. Chia sẻ trên điện thoại gọi Web Share API; khi API hoặc sao chép lỗi, liên kết ở lại trong trang. Ảnh ngẫu nhiên chọn từ 17 ảnh. Trang 404, lên đầu trang, dialog với Esc/nút/nền và trả focus, mailto góp ý đạt. Thêm cấu hình `404-page` cho Workers; chưa phát hành lên Cloudflare. Console 0 tại cả hai kích thước, grep rỗng. Tệp đổi: `404.html`, `wrangler.jsonc`, `index.html`, `moc-thoi-gian.html`, `anh.html`, `nha-phat-trien.html`, `js/scripts.js`, `css/styles.css`, `BAO-CAO.md`.

## Giai đoạn 5 · Bỏ qua

Bỏ qua giai đoạn 5: chưa được phép localStorage. Mục 1.3 cấm lưu trữ trình duyệt, mục 5 ghi dữ liệu người dùng chỉ nằm trong bộ nhớ trang. Tệp đổi: `BAO-CAO.md`.

## Giai đoạn 6 · Đạt

Thêm module motion ES, token thời lượng/đường cong và hiệu ứng có thể hủy, thay thế; giảm chuyển động cập nhật trực tiếp, tab ẩn và phần tử bị gỡ không tiếp tục chạy. Kiểm tra nhấn 90 ms, giới hạn 420 ms, dialog, chip, trục thời gian, ảnh, toast, vào/rời trang và pageshow.

1440 px và 390 px: năm trang không tràn ngang, không lỗi console; hồi quy tìm kiếm, lọc, ảnh nổi bật/ngẫu nhiên, phím và vuốt ảnh, chia sẻ, quay lại và dialog đạt. Vùng bấm đạt tối thiểu 44 px. Đo khi cuộn tải ảnh không có layout shift mới; grep chú thích rỗng.

Tệp đổi: `404.html`, `anh.html`, `css/styles.css`, `index.html`, `js/motion.js`, `js/scripts.js`, `moc-thoi-gian.html`, `nha-phat-trien.html`, `BAO-CAO.md`.
