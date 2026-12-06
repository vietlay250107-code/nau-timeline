import {
  animateChipSelection,
  animateDialogClose,
  animateDialogOpen,
  animateElement,
  animateImageReveal,
  animatePageEnter,
  animatePageLeave,
  animateTimelineIndicator,
  animateToast,
  isReducedMotionPreferred,
  pressFeedback,
  readMotionToken,
  revealOnScroll
} from "./motion.js";

document.documentElement.classList.add("motion-enabled");

{
  const TIMELINE_SEARCH_PAGE_SIZE = 6;

  const eventData = Object.freeze({
    "0630-01": {
      title: "Chào đón tân sinh viên Khoa Công nghệ thông tin",
      intro: "Ảnh chụp trên sân khấu chương trình chào đón tân sinh viên của Khoa Công nghệ thông tin, Trường Đại học Nghệ An. Phông nền có logo NAU, dòng chữ “Từ hôm nay – Chúng ta là NAU”, tiêu đề song ngữ “Welcome new IT students! – Chào đón tân sinh viên CNTT!” cùng thông điệp “Thái độ đúng – Năng lực thật – Giá trị thực”. Bên trái phông là hình robot hoạt hình, bên phải có chữ AI, và giữa phông có dòng mã lệnh in lời chào. Năm người ngồi trên ghế mây quanh một bàn nhỏ trang trí hoa, bố trí như một buổi giao lưu, trò chuyện với tân sinh viên."
    },
    "0630-02": {
      title: "Hội chợ chào tân sinh viên năm 2026",
      intro: "Đây là áp phích của Hội chợ chào tân sinh viên năm 2026 của Trường Đại học Nghệ An, với chủ đề “Explore – Connect – Experience” (Khám phá – Kết nối – Trải nghiệm). Áp phích ghi thời gian ngày 15/10/2026, địa điểm Quảng trường Cơ sở 1 của trường, kèm website nau.edu.vn và trang Facebook của trường. Hình minh họa vẽ các tân sinh viên đang tìm hiểu những gian hàng như Đoàn – Hội sinh viên, Câu lạc bộ – Đội – Nhóm, điểm check-in và vòng quay may mắn, bên cạnh tòa nhà của trường. Thông điệp “Thái độ đúng – Năng lực thật – Giá trị thực” nằm ở cuối áp phích. Chương trình cùng ngày và cùng địa điểm với Đêm nhạc hội chào tân sinh viên năm 2026."
    },
    "0630-03": {
      title: "Hội thảo hợp tác Trường Đại học Nghệ An với doanh nghiệp",
      intro: "Ảnh ghi lại hội thảo “Hợp tác Trường Đại học Nghệ An với doanh nghiệp” diễn ra ngày 10 tháng 10 năm 2026 tại Nghệ An. Phông sân khấu nêu chủ đề đổi mới mô hình đào tạo gắn kết cung – cầu nguồn nhân lực chất lượng cao trong bối cảnh hội nhập toàn cầu, kèm tên Ủy ban nhân dân tỉnh Nghệ An và Trường Đại học Nghệ An. Các đại biểu ngồi thành hàng trên ghế đặt trước bàn trà có hoa, có đại biểu đang cầm micro phát biểu. Phía trên sân khấu có băng rôn đỏ của hội trường."
    },
    "0630-04": {
      title: "Lễ khai giảng lớp bồi dưỡng nhận thức về Đảng khóa VI năm 2026",
      intro: "Ảnh chụp lễ khai giảng lớp bồi dưỡng nhận thức về Đảng khóa VI năm 2026, ghi tên Đảng bộ Ủy ban nhân dân tỉnh Nghệ An, ngày 03 tháng 10 năm 2026 tại Nghệ An. Phông sân khấu có cờ Đảng, tượng bán thân đặt trang trọng cùng lẵng hoa, và hàng hoa trang trí phía trước. Một diễn giả đứng ở bục phát biểu bên phải; hội trường có rèm đỏ và băng rôn đỏ phía trên."
    },
    "0630-05": {
      title: "Talkshow Từ giảng đường đến hành trình khởi nghiệp",
      intro: "Ảnh chụp talkshow “Từ giảng đường đến hành trình khởi nghiệp” ngày 15 tháng 9 năm 2026 tại Nghệ An. Chủ đề ghi trên phông là “Khơi nguồn ý tưởng – Đổi mới sáng tạo – Làm chủ AI, kiến tạo giá trị”. Phông sân khấu có tên các đơn vị liên quan gồm Ủy ban MTTQ Việt Nam tỉnh Nghệ An, Trung tâm Văn hóa và Thể thao thanh thiếu nhi, UBND tỉnh Nghệ An và Trường Đại học Nghệ An, cùng hình minh họa sinh viên tốt nghiệp, bóng đèn mang chữ AI và tên lửa. Một diễn giả đang phát biểu tại bục gỗ."
    },
    "0630-06": {
      title: "Sinh viên mang hành lý qua đường",
      intro: "Ảnh chụp một nhóm người, trong đó có người đeo ba lô và người kéo vali, mang túi, đang băng qua đường có vạch kẻ cho người đi bộ. Phía sau là hàng cây xanh, một tòa nhà mái xanh và bầu trời trong. Ảnh có gắn logo NAU ở góc trên bên trái và dòng chữ “Great Student – Great University” ở góc trên bên phải. [Placeholder] Bổ sung bối cảnh và địa điểm chụp ảnh – chủ dự án cung cấp."
    },
    "0630-07": {
      title: "Múa lân tại điểm check-in tân sinh viên NAU",
      intro: "Ảnh chụp màn múa lân với hai chú lân đỏ và vàng trước một tòa nhà trang trí cờ đỏ sao vàng và dây cờ nhỏ. Phía sau là phông “Tân sinh viên check in NAU” có logo của trường, bên cạnh có người mặc trang phục truyền thống, cùng các trống đặt trên giá trang trí đỏ – vàng quanh sân. Biển “Trung tâm Tuyển sinh và Truyền thông – Trường Đại học Nghệ An” treo trên tường tòa nhà."
    },
    "0900-01": {
      title: "Giải bóng chuyền nam, nữ sinh viên mở rộng năm 2026",
      intro: "Đây là áp phích Giải bóng chuyền nam, nữ sinh viên mở rộng năm 2026 của Trường Đại học Nghệ An với khẩu hiệu “Đoàn kết bứt phá vươn cao”. Áp phích ghi khai mạc ngày 29/9/2026 tại sân ký túc xá Cơ sở 1 của trường. Hình minh họa là các vận động viên mặc áo thi đấu trắng và xanh đậm đang đập bóng và chắn bóng bên lưới, phía sau là khán giả. Cuối áp phích có thông điệp “Thái độ đúng – Năng lực thật – Giá trị thực”, website nau.edu.vn, trang Facebook và mã QR của trường."
    },
    "0900-02": {
      title: "Hội thảo hợp tác đại học với doanh nghiệp và nhà tuyển dụng, Tiểu ban 3",
      intro: "Ảnh chụp Tiểu ban 3, Khối ngành Kinh tế – Quản trị kinh doanh, trong hội thảo “Hợp tác Trường Đại học Nghệ An với doanh nghiệp và nhà tuyển dụng năm 2026”, ngày 10 tháng 10 năm 2026 tại Nghệ An. Phông sân khấu nêu các thông điệp “Thực tế – Đón đầu – Hội nhập” và “Thái độ đúng – Năng lực thật – Giá trị thực”. Một diễn giả phát biểu tại bục có hoa, người dự ngồi quay lưng ở phía trước. Ngày tổ chức trùng với ngày hội thảo hợp tác với doanh nghiệp ở ảnh “Hội thảo hợp tác Trường Đại học Nghệ An với doanh nghiệp”."
    },
    "0900-03": {
      title: "Sinh viên đọc sách trong không gian đọc",
      intro: "Ảnh chụp một không gian đọc sách rộng rãi, sáng sủa với kệ gỗ, rèm cửa và nhiều quạt trần. Sinh viên mặc áo sáng màu ngồi đọc sách ở bàn và ở các bậc ngồi; sách được bày thành hàng trên bàn giữa phòng. [Placeholder] Bổ sung tên địa điểm và bối cảnh chụp ảnh – chủ dự án cung cấp."
    },
    "1200-01": {
      title: "Một góc quán giờ nghỉ trưa",
      intro: "Ảnh chụp bên trong một quán nhỏ, nơi một người ngồi ở bàn gỗ và đang nghe điện thoại. Xung quanh là kệ bày hàng, thùng hàng và sàn gạch; qua cửa mở có thể thấy xe máy đỗ bên ngoài. [Placeholder] Bổ sung bối cảnh chụp ảnh – chủ dự án cung cấp."
    },
    "1530-01": {
      title: "Trận bóng đá trên sân cỏ nhân tạo",
      intro: "Ảnh chụp một trận bóng đá trên sân cỏ nhân tạo. Các cầu thủ mặc áo trắng và xanh đang di chuyển trên sân, bên phải là khung thành có lưới. Xung quanh có cột đèn chiếu sáng, hàng cây và các tòa nhà thấp tầng, bầu trời nhiều mây. [Placeholder] Bổ sung tên giải đấu, địa điểm và bối cảnh – chủ dự án cung cấp."
    },
    "1530-02": {
      title: "Refreshing Day: trò chơi vận động ngoài trời",
      intro: "Ảnh chụp hoạt động ngoài trời trong chương trình “Refreshing Day”, có cổng hơi ghi tên chương trình cùng lời chào đón sinh viên. Các bạn mặc áo thun trắng cổ viền đỏ, đội mũ lưỡi trai, xếp thành hàng trên bãi cỏ, vừa cúi người vừa ôm những quả bóng lớn màu xanh lá và đen trong một trò chơi vận động tập thể. Phía sau có lều đỏ, dây cờ nhỏ và nhiều bạn mặc áo tình nguyện xanh, áo phản quang."
    },
    "1900-01": {
      title: "Sinh viên học và làm việc với máy tính buổi tối",
      intro: "Ảnh chụp một không gian có tường gạch trang trí, cửa kính lớn, bàn gỗ và ghế da nâu. Nhiều bạn trẻ ngồi sử dụng máy tính xách tay, một bạn đeo tai nghe. Ánh đèn ấm tạo không khí yên tĩnh, thích hợp cho việc học và làm việc buổi tối. [Placeholder] Bổ sung tên địa điểm và bối cảnh chụp ảnh – chủ dự án cung cấp."
    },
    "1900-02": {
      title: "Biển tên Trường Đại học Nghệ An về đêm",
      intro: "Ảnh chụp biển tên là một khối đá lớn mang logo NAU và dòng chữ “Trường Đại học Nghệ An – Nghe An University”, được chiếu sáng giữa đêm. Phía trước là thảm cây xanh; phía sau là con đường có vạch kẻ cho người đi bộ, hàng cây và một tòa nhà sáng đèn ở bên phải."
    },
    "1900-03": {
      title: "Halloween Party NAU",
      intro: "Đây là hình ảnh truyền thông của chương trình Halloween Party gắn với Trường Đại học Nghệ An. Chương trình bắt đầu lúc 19h30 thứ Năm, ngày 29/10/2026, tại Hội trường A1 của trường, số 51 Lý Tự Trọng, phường Vinh Phú, Nghệ An. Hình minh họa mang không khí lễ hội với trăng tròn có logo NAU, phù thủy bay trên chổi, lâu đài, bóng ma, dơi, mạng nhện, nến và những quả bí ngô thắp sáng."
    },
    "1900-04": {
      title: "Đêm hội trăng rằm",
      intro: "Ảnh chụp chương trình “Đêm hội Trăng rằm” ngày 25 tháng 9 năm 2026 của Công đoàn – Đoàn Thanh niên Trường Đại học Nghệ An. Phông sân khấu có hình trăng tròn, đầu lân và các nhân vật hoạt hình. Nhiều em nhỏ mặc trang phục nhiều màu sắc đứng thành hàng trên sân khấu; một người mặc trang phục vàng cầm micro ở bên phải và một người mặc trang phục nâu ở bên trái."
    },
    "1900-05": {
      title: "Đêm nhạc hội chào tân sinh viên năm 2026",
      intro: "Đây là áp phích Đêm nhạc hội chào tân sinh viên năm 2026 của Trường Đại học Nghệ An, với thông điệp “Shine your way – Tỏa sáng • Cháy hết mình”. Áp phích ghi thời gian ngày 15/10/2026, địa điểm Quảng trường Cơ sở 1, cùng ngày và địa điểm với Hội chợ chào tân sinh viên. Hình minh họa là sân khấu ánh sáng trước tòa nhà của trường, phía dưới là đám đông khán giả giơ gậy phát sáng. Cuối áp phích có thông điệp “Thái độ đúng – Năng lực thật – Giá trị thực”, website nau.edu.vn và trang Facebook của trường."
    }
  });

  const photoDimensions = Object.freeze({
    "0630-01": [2048, 1366],
    "0630-02": [1254, 1254],
    "0630-03": [2048, 1365],
    "0630-04": [2048, 1365],
    "0630-05": [2048, 1365],
    "0630-06": [2048, 1536],
    "0630-07": [2048, 1365],
    "0900-01": [1254, 1254],
    "0900-02": [2048, 1365],
    "0900-03": [1200, 674],
    "1200-01": [1920, 2560],
    "1530-01": [2048, 1153],
    "1530-02": [2048, 1365],
    "1900-01": [2560, 1707],
    "1900-02": [2048, 1536],
    "1900-03": [1672, 941],
    "1900-04": [2048, 1365],
    "1900-05": [1254, 1254]
  });

  const contactData = Object.freeze({
    hotline: "0335677314",
    email: "vietlay20107@gmail.com",
    facebook: Object.freeze({
      href: "https://www.facebook.com/hoang.viet.488595",
      label: "Facebook",
      ariaLabel: "Facebook của Nguyễn Hoàng Việt"
    }),
    instagram: Object.freeze({
      href: "https://www.instagram.com/nhv2501/",
      label: "Instagram",
      ariaLabel: "Instagram của Nguyễn Hoàng Việt"
    }),
    tiktok: Object.freeze({
      href: "https://www.tiktok.com/@hviet2501",
      label: "TikTok",
      ariaLabel: "TikTok của Nguyễn Hoàng Việt"
    })
  });

  function getPhotoData(id) {
    const match = /^(0630|0900|1200|1530|1900)-(0[1-9])$/.exec(id || "");
    if (!match || !Object.hasOwn(eventData, id)) return null;

    const folder = match[1];
    const number = match[2];
    return {
      folder,
      number,
      time: `${folder.slice(0, 2)}:${folder.slice(2)}`,
      src: `./assets/img/su-kien/${folder}/${number}.jpg`
    };
  }

  function detailHref(id) {
    return `./anh.html?id=${encodeURIComponent(id)}`;
  }

  function fileNameFromTitle(title) {
    return title.toLowerCase()
      .replace(/đ/g, "d")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[,:]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") + ".jpg";
  }

  function splitWideWord(context, word, maximumWidth, lines) {
    let fragment = "";
    for (const character of word) {
      if (fragment && context.measureText(fragment + character).width > maximumWidth) {
        lines.push(fragment);
        fragment = "";
      }
      fragment += character;
    }
    return fragment;
  }

  function wrapParagraph(context, paragraph, maximumWidth) {
    const lines = [];
    let currentLine = "";
    for (const word of paragraph.trim().split(/\s+/)) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (context.measureText(candidate).width <= maximumWidth) {
        currentLine = candidate;
        continue;
      }
      if (currentLine) lines.push(currentLine);
      currentLine = splitWideWord(context, word, maximumWidth, lines);
    }
    return [...lines, currentLine];
  }

  function wrapCanvasText(context, text, maximumWidth) {
    return text.split(/\r?\n/).flatMap((paragraph) => wrapParagraph(context, paragraph, maximumWidth));
  }

  async function loadNotoSans() {
    if (!document.fonts || typeof document.fonts.load !== "function") {
      throw new Error("Không tải được phông Noto Sans.");
    }

    const sample = "Tên mốc giờ ghi chú";
    const [regular, bold] = await Promise.all([
      document.fonts.load('400 32px "Noto Sans"', sample),
      document.fonts.load('700 32px "Noto Sans"', sample)
    ]);
    await document.fonts.ready;

    if (!regular.length || !bold.length || [...regular, ...bold].some((face) => face.status !== "loaded")) {
      throw new Error("Không tải được phông Noto Sans.");
    }
  }

  function loadSourceImage(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Không tải được ảnh gốc."));
      image.src = src;
    });
  }

  function drawLines(context, lines, x, y, lineHeight) {
    for (const line of lines) {
      if (line) context.fillText(line, x, y);
      y += lineHeight;
    }
    return y;
  }

  function createCardAssetLoader() {
    const images = new Map();
    let fonts;
    return async (photo) => {
      fonts ??= loadNotoSans().catch(() => {
        fonts = undefined;
        throw new Error("Không tải được phông Noto Sans.");
      });
      if (!images.has(photo.src)) {
        images.set(photo.src, loadSourceImage(photo.src).catch((error) => {
          images.delete(photo.src);
          throw error;
        }));
      }
      const [image] = await Promise.all([images.get(photo.src), fonts]);
      return image;
    };
  }

  function measureCardLayout(context, { image, name, note }) {
    const width = image.naturalWidth;
    const paddingX = Math.round(width * 0.05);
    const paddingY = Math.round(width * 0.04);
    const textWidth = width - paddingX * 2;
    const fontSize = Math.min(56, Math.max(32, Math.round(width * 0.032)));
    const timeFontSize = Math.round(fontSize * 1.18);
    const lineHeight = Math.round(fontSize * 1.42);
    const timeLineHeight = Math.round(timeFontSize * 1.42);
    const gap = Math.round(fontSize * 0.55);
    context.font = `700 ${fontSize}px "Noto Sans"`;
    const nameLines = name ? wrapCanvasText(context, name, textWidth) : [];
    context.font = `400 ${fontSize}px "Noto Sans"`;
    const noteLines = note ? wrapCanvasText(context, note, textWidth) : [];
    const nameHeight = nameLines.length ? gap + nameLines.length * lineHeight : 0;
    const noteHeight = noteLines.length ? gap + noteLines.length * lineHeight : 0;
    const height = image.naturalHeight + paddingY * 2 + nameHeight + timeLineHeight + noteHeight;
    return { width, height, paddingX, paddingY, fontSize, timeFontSize, lineHeight, timeLineHeight, gap, nameLines, noteLines };
  }

  function renderTimelineCard(context, options) {
    if (!context) throw new Error("Không thể tạo ảnh.");
    const { image, time, width } = options;
    const rootStyle = getComputedStyle(document.documentElement);
    const layout = measureCardLayout(context, options);
    const scale = width / layout.width;
    context.canvas.width = width;
    context.canvas.height = Math.ceil(layout.height * scale);
    context.scale(scale, scale);
    context.fillStyle = rootStyle.getPropertyValue("--color-surface").trim();
    context.fillRect(0, 0, layout.width, context.canvas.height / scale);
    context.drawImage(image, 0, 0, layout.width, image.naturalHeight);
    context.textBaseline = "top";
    let position = image.naturalHeight + layout.paddingY;
    if (layout.nameLines.length) {
      context.font = `700 ${layout.fontSize}px "Noto Sans"`;
      context.fillStyle = rootStyle.getPropertyValue("--color-text").trim();
      position = drawLines(context, layout.nameLines, layout.paddingX, position, layout.lineHeight) + layout.gap;
    }
    context.font = `700 ${layout.timeFontSize}px "Noto Sans"`;
    context.fillStyle = rootStyle.getPropertyValue("--color-primary").trim();
    context.fillText(time, layout.paddingX, position);
    context.font = `400 ${layout.fontSize}px "Noto Sans"`;
    context.fillStyle = rootStyle.getPropertyValue("--color-text-muted").trim();
    drawLines(context, layout.noteLines, layout.paddingX, position + layout.timeLineHeight + layout.gap, layout.lineHeight);
  }

  async function createDownload(options, title) {
    const canvas = document.createElement("canvas");
    renderTimelineCard(canvas.getContext("2d"), { ...options, width: options.image.naturalWidth });
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Không thể xuất ảnh JPEG.")), "image/jpeg", 0.95);
    });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = fileNameFromTitle(title);
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 3000);
  }

  function displayStatus(element, message) {
    element.textContent = message;
    element.hidden = !message;
  }

  function setupCardPreview(form, selectedPhoto, readCardOptions) {
    const canvas = form.querySelector("#card-preview");
    const status = form.querySelector("#preview-status");
    let timeout;
    let revision = 0;
    const refresh = async (version, photo) => {
      try {
        const options = await readCardOptions(photo);
        if (version !== revision) return;
        renderTimelineCard(canvas.getContext("2d"), { ...options, width: 360 });
        canvas.setAttribute("aria-label", [options.name, options.time, options.note].filter(Boolean).join(" · "));
        canvas.hidden = false;
        displayStatus(status, "");
      } catch {
        if (version !== revision) return;
        canvas.hidden = true;
        displayStatus(status, "Không thể xem trước. Vui lòng kiểm tra ảnh và phông chữ rồi thử lại.");
      }
    };
    const schedule = () => {
      const version = ++revision;
      clearTimeout(timeout);
      const photo = selectedPhoto();
      if (!photo) {
        canvas.hidden = true;
        displayStatus(status, "Chọn mốc giờ và ảnh để xem trước");
        return;
      }
      timeout = setTimeout(() => refresh(version, photo), 250);
    };
    form.addEventListener("input", schedule);
    form.addEventListener("change", schedule);
    schedule();
  }

  function setupCardDownload(form, requiredPhoto, readCardOptions, setError) {
    const button = form.querySelector("#save-image");
    button.addEventListener("click", async () => {
      setError("");
      const photo = requiredPhoto();
      if (!photo) return;
      button.disabled = true;
      try {
        const options = await readCardOptions(photo);
        await createDownload(options, eventData[`${photo.folder}-${photo.number}`].title);
      } catch {
        setError("Không thể lưu ảnh. Vui lòng kiểm tra ảnh và phông chữ rồi thử lại.");
      } finally {
        button.disabled = false;
      }
    });
  }

  function showShareFallback(form, href, message) {
    form.querySelector("#share-link").value = href;
    form.querySelector("#share-fallback").hidden = false;
    const status = form.querySelector("#share-status");
    status.textContent = message;
    status.hidden = false;
    animateToast(status, true);
  }

  async function copyShareLink(form) {
    const input = form.querySelector("#share-link");
    const status = form.querySelector("#share-status");
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") throw new Error();
      await navigator.clipboard.writeText(input.value);
      status.textContent = "Đã sao chép liên kết.";
    } catch {
      input.focus();
      input.select();
      status.textContent = "Không thể tự sao chép. Hãy chọn và sao chép đường liên kết.";
    }
    status.hidden = false;
    animateToast(status, true);
  }

  function setupCardShare(form, requiredPhoto) {
    const fallback = form.querySelector("#share-fallback");
    form.querySelector("#copy-share-link").addEventListener("click", () => copyShareLink(form));
    form.querySelector("#share-image").addEventListener("click", async () => {
      const photo = requiredPhoto();
      if (!photo) return;
      const href = new URL(detailHref(`${photo.folder}-${photo.number}`), location.href).href;
      if (typeof navigator.share === "function" && matchMedia("(max-width: 767px)").matches) {
        try {
          await navigator.share({ title: "NAU Timeline", url: href });
          return;
        } catch {
          showShareFallback(form, href, "Chia sẻ không hoàn tất. Bạn có thể sao chép liên kết bên dưới.");
          return;
        }
      }
      showShareFallback(form, href, "Sao chép liên kết ảnh để chia sẻ.");
      fallback.scrollIntoView({ block: "nearest" });
    });
  }

  function setupCardCreator(form, selectedPhoto) {
    const loadImage = createCardAssetLoader();
    const readCardOptions = async (photo) => ({
      name: form.querySelector("#visitor-name").value.trim().slice(0, 60),
      note: form.querySelector("#visitor-note").value.trim().slice(0, 300),
      time: photo.time,
      image: await loadImage(photo)
    });
    const setError = (message) => displayStatus(form.querySelector("#save-error"), message);
    const requiredPhoto = () => {
      const photo = selectedPhoto();
      if (!photo) setError("Vui lòng chọn mốc giờ và ảnh.");
      return photo;
    };
    form.addEventListener("submit", (event) => event.preventDefault());
    form.addEventListener("change", () => setError(""));
    setupCardPreview(form, selectedPhoto, readCardOptions);
    setupCardDownload(form, requiredPhoto, readCardOptions, setError);
    setupCardShare(form, requiredPhoto);
  }

  function setupLazyImages() {
    document.querySelectorAll(".photo-card__media img, .timeline-main .photo-card > img, .developer-card__media img").forEach((image) => {
      if (image.loading !== "eager") image.loading = "lazy";
      image.decoding = "async";
      const setLoaded = () => animateImageReveal(image);
      image.addEventListener("load", setLoaded, { once: true });
      if (image.complete && image.naturalWidth) setLoaded();
    });
  }

  function setupMobileMenu() {
    const menu = document.querySelector(".mobile-menu");
    if (!menu) return;

    const button = menu.querySelector(".mobile-menu-toggle");
    const panel = menu.querySelector(".mobile-menu-panel");
    if (!button || !panel) return;

    const setOpen = (open) => {
      menu.classList.toggle("is-open", open);
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Đóng menu" : "Mở menu");
    };

    button.addEventListener("click", () => setOpen(!menu.classList.contains("is-open")));
    panel.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });
  }

  function populateTimelineCard(card) {
    const title = eventData[card.dataset.photoId]?.title;
    if (!title) return;
    card.dataset.eventTitle = title;
    card.querySelector(".photo-card__event").textContent = title;
    card.querySelector("img").alt = title;
    card.href = detailHref(card.dataset.photoId);
    card.setAttribute("aria-label", `Xem chi tiết: ${title}`);
  }

  function findTimelinePhoto(cards, time, eventTitle) {
    if (!eventTitle) return null;
    const matchingCard = cards.find((card) => card.dataset.time === time && card.dataset.eventTitle === eventTitle);
    return matchingCard ? getPhotoData(matchingCard.dataset.photoId) : null;
  }

  function updatePhotoOptions(photoSelect, time, cards) {
    const previousTitle = photoSelect.value;
    const timeCards = cards.filter((card) => card.dataset.time === time);
    photoSelect.replaceChildren(new Option("Chọn ảnh", ""));
    photoSelect.disabled = !time;
    timeCards.forEach((card) => {
      const eventTitle = card.dataset.eventTitle;
      if (!eventTitle) return;
      const option = new Option(eventTitle, eventTitle);
      option.dataset.eventTitle = eventTitle;
      option.setAttribute("aria-label", eventTitle);
      option.title = eventTitle;
      photoSelect.add(option);
    });
    const previousTitleExists = timeCards.some((card) => card.dataset.eventTitle === previousTitle);
    photoSelect.value = previousTitleExists ? previousTitle : timeCards[0]?.dataset.eventTitle || "";
    photoSelect.title = photoSelect.value;
  }

  function normalizeSearchText(value) {
    return value.toLocaleLowerCase("vi").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function filterTimelinePhotos(cards, groups, time, selectedEventTitle, query) {
    const normalizedQuery = normalizeSearchText(query);
    const visibleCards = cards.filter((card) => {
      const title = card.dataset.eventTitle || "";
      const intro = eventData[card.dataset.photoId]?.intro || "";
      const searchText = normalizeSearchText(title + " " + intro);
      const visible = card.dataset.time === time
        && (!selectedEventTitle || card.dataset.eventTitle === selectedEventTitle)
        && searchText.includes(normalizedQuery);
      card.parentElement.hidden = !visible;
      return visible;
    });
    groups.forEach((group) => {
      group.hidden = !visibleCards.some((card) => group.contains(card));
    });
    return visibleCards;
  }

  function fadeSelectedPhotos(visibleCards) {
    for (const card of visibleCards) {
      const image = card.querySelector("img");
      if (!image.classList.contains("loaded") || image.hasAttribute("data-tilt-active")) continue;
      animateElement(image, [
        { opacity: 0.72 },
        { opacity: 1 }
      ], { duration: readMotionToken("--motion-quick") });
    }
  }
  function filterTimelineSearchItems(cards, query) {
    const normalizedQuery = normalizeSearchText(query);
    return Object.entries(eventData).map(([photoId, event]) => {
      const matchingCard = cards.find((card) => card.dataset.photoId === photoId);
      const image = matchingCard?.querySelector("img");
      const photo = getPhotoData(photoId);
      if (!matchingCard || !image || !photo) return null;
      const searchText = normalizeSearchText(event.title + " " + event.intro);
      if (!searchText.includes(normalizedQuery)) return null;
      return {
        photoId,
        time: photo.time,
        timeId: matchingCard.dataset.time,
        eventTitle: event.title,
        imageSource: image.currentSrc || image.src
      };
    }).filter(Boolean);
  }

  function getTimelinePaginationItems(totalPages, currentPage) {
    if (totalPages < 1) return [];
    const boundedPage = Math.min(totalPages, Math.max(1, currentPage));
    const candidatePages = [1, 2, 3, totalPages - 2, totalPages - 1, totalPages, boundedPage - 2, boundedPage - 1, boundedPage, boundedPage + 1, boundedPage + 2];
    const pageNumbers = [...new Set(candidatePages.filter((pageNumber) => pageNumber >= 1 && pageNumber <= totalPages))].sort((leftPage, rightPage) => leftPage - rightPage);
    return pageNumbers.reduce((items, pageNumber, pageIndex) => {
      if (pageIndex > 0 && pageNumber - pageNumbers[pageIndex - 1] > 1) items.push("ellipsis");
      items.push(pageNumber);
      return items;
    }, []);
  }

  function createTimelineSearchResultButton(item, selectedTime, selectedEventTitle) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "timeline-search-result";
    button.dataset.searchPhotoId = item.photoId;
    button.setAttribute("aria-label", "Chọn ảnh: " + item.eventTitle + ", mốc " + item.time);
    if (item.timeId === selectedTime && item.eventTitle === selectedEventTitle) button.setAttribute("aria-current", "true");
    const image = document.createElement("img");
    image.className = "timeline-search-result__image";
    image.src = item.imageSource;
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.setAttribute("data-no-tilt", "");
    const title = document.createElement("span");
    title.className = "timeline-search-result__title";
    title.textContent = item.eventTitle;
    const time = document.createElement("span");
    time.className = "timeline-search-result__time";
    time.textContent = item.time;
    button.append(image, title, time);
    return button;
  }

  function createTimelinePageButton(label, pageNumber, accessibleLabel, isCurrentPage) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "timeline-page-button";
    button.dataset.pageNumber = String(pageNumber);
    button.textContent = label;
    button.setAttribute("aria-label", accessibleLabel);
    if (isCurrentPage) button.setAttribute("aria-current", "page");
    return button;
  }

  function renderTimelinePagination(paginationElement, totalPages, currentPage) {
    paginationElement.replaceChildren();
    paginationElement.hidden = totalPages <= 1;
    if (paginationElement.hidden) return;
    const previousButton = createTimelinePageButton("Trở về", currentPage - 1, "Trở về", false);
    previousButton.disabled = currentPage === 1;
    paginationElement.append(previousButton);
    getTimelinePaginationItems(totalPages, currentPage).forEach((pageItem) => {
      if (pageItem === "ellipsis") {
        const ellipsis = document.createElement("span");
        ellipsis.className = "timeline-pagination-ellipsis";
        ellipsis.textContent = "…";
        ellipsis.setAttribute("aria-hidden", "true");
        paginationElement.append(ellipsis);
        return;
      }
      const pageNumber = Number(pageItem);
      const pageButton = createTimelinePageButton(String(pageNumber), pageNumber, "Trang " + pageNumber, pageNumber === currentPage);
      paginationElement.append(pageButton);
    });
    const nextButton = createTimelinePageButton("Trang tiếp", currentPage + 1, "Trang tiếp", false);
    nextButton.disabled = currentPage === totalPages;
    paginationElement.append(nextButton);
  }

  function renderTimelineSearchPage(state, resultsElement, paginationElement) {
    const firstItemIndex = (state.currentPage - 1) * TIMELINE_SEARCH_PAGE_SIZE;
    const pageItems = state.matchingItems.slice(firstItemIndex, firstItemIndex + TIMELINE_SEARCH_PAGE_SIZE);
    const buttons = pageItems.map((item) => createTimelineSearchResultButton(item, state.selectedTime, state.selectedEventTitle));
    resultsElement.replaceChildren(...buttons);
    renderTimelinePagination(paginationElement, Math.ceil(state.matchingItems.length / TIMELINE_SEARCH_PAGE_SIZE), state.currentPage);
  }

  function handleTimelinePaginationClick(event, state, resultsElement, paginationElement) {
    const pageButton = event.target.closest("button[data-page-number]");
    if (!pageButton || pageButton.disabled) return;
    const requestedPage = Number(pageButton.dataset.pageNumber);
    const totalPages = Math.ceil(state.matchingItems.length / TIMELINE_SEARCH_PAGE_SIZE);
    if (!Number.isInteger(requestedPage) || requestedPage < 1 || requestedPage > totalPages) return;
    state.currentPage = requestedPage;
    renderTimelineSearchPage(state, resultsElement, paginationElement);
    paginationElement.querySelector("[aria-current=\"page\"]")?.focus();
  }

  function handleTimelineSearchResultClick(event, selectPhoto) {
    const resultButton = event.target.closest("button[data-search-photo-id]");
    if (!resultButton) return;
    selectPhoto(resultButton.dataset.searchPhotoId);
  }

  function setupTimelineSearchResults(cards, resultsElement, paginationElement, resultCount, emptyState, selectPhoto) {
    const state = { currentPage: 1, matchingItems: [], selectedTime: "", selectedEventTitle: "" };
    const update = (query, time, eventTitle, resetCurrentPage = false) => {
      if (resetCurrentPage) state.currentPage = 1;
      state.matchingItems = filterTimelineSearchItems(cards, query);
      state.selectedTime = time;
      state.selectedEventTitle = eventTitle;
      const totalPages = Math.ceil(state.matchingItems.length / TIMELINE_SEARCH_PAGE_SIZE);
      state.currentPage = Math.min(state.currentPage, Math.max(1, totalPages));
      resultCount.textContent = "Tìm thấy " + state.matchingItems.length + " ảnh";
      emptyState.hidden = state.matchingItems.length > 0;
      renderTimelineSearchPage(state, resultsElement, paginationElement);
    };
    paginationElement.addEventListener("click", (event) => handleTimelinePaginationClick(event, state, resultsElement, paginationElement));
    resultsElement.addEventListener("click", (event) => handleTimelineSearchResultClick(event, selectPhoto));
    return { update };
  }

  function setupTimelineSearch(searchInput, clearButton, selectTime, refreshSearchResults, firstTime) {
    if (!searchInput || !clearButton) return;
    searchInput.addEventListener("input", refreshSearchResults);
    clearButton.addEventListener("click", () => {
      searchInput.value = "";
      refreshSearchResults();
      selectTime(firstTime);
      searchInput.focus();
    });
  }

  function refreshTimeline(cards, groups, photoSelect, searchInput, clearButton, searchResults, state) {
    const visibleCards = filterTimelinePhotos(cards, groups, state.selectedTime, photoSelect.value, "");
    searchResults.update(searchInput?.value || "", state.selectedTime, photoSelect.value);
    clearButton.hidden = !searchInput?.value && !photoSelect.value;
    fadeSelectedPhotos(visibleCards);
    document.querySelectorAll(".timeline-rail [data-rail-time]").forEach((button) => {
      const hasResults = visibleCards.some((card) => card.dataset.time === button.dataset.railTime);
      button.disabled = !hasResults;
    });
    if (!state.isInitializing && !state.isSelectingSearchResult) {
      document.dispatchEvent(new CustomEvent("timeline:imagechange", {
        detail: { time: state.selectedTime, eventTitle: photoSelect.value }
      }));
    }
  }

  function selectTimelineTime(time, chips, firstChip, chipIndicator, photoSelect, cards, state) {
    const selectedChip = chips.find((chip) => chip.dataset.filterTime === time) || firstChip;
    state.selectedTime = selectedChip.dataset.filterTime;
    chips.forEach((chip) => chip.setAttribute("aria-pressed", String(chip === selectedChip)));
    animateChipSelection(chipIndicator, selectedChip);
    updatePhotoOptions(photoSelect, state.selectedTime, cards);
    photoSelect.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function keepTimelinePhotoBelowHeader(photoCard) {
    const headerBottom = document.querySelector(".site-header")?.getBoundingClientRect().bottom || 0;
    const minimumTop = headerBottom + 12;
    const photoTop = photoCard.getBoundingClientRect().top;
    if (photoTop < minimumTop) window.scrollBy({ top: photoTop - minimumTop, behavior: "auto" });
  }

  function handleTimelineSearchPhotoSelection(photoId, cards, photoSelect, state, selectTime) {
    const selectedCard = cards.find((card) => card.dataset.photoId === photoId);
    if (!selectedCard) return;
    state.isSelectingSearchResult = true;
    try {
      selectTime(selectedCard.dataset.time);
    } finally {
      state.isSelectingSearchResult = false;
    }
    photoSelect.value = selectedCard.dataset.eventTitle;
    photoSelect.dispatchEvent(new Event("change", { bubbles: true }));
    selectedCard.scrollIntoView({ behavior: "auto", block: "start" });
    selectedCard.focus({ preventScroll: true });
    keepTimelinePhotoBelowHeader(selectedCard);
  }

  function setupTimeline() {
    const form = document.querySelector(".creator-panel");
    if (!form) return;
    const chips = Array.from(form.querySelectorAll("[data-filter-time]"));
    if (!chips.length) return;
    const firstChip = chips[0];
    const firstTime = firstChip.dataset.filterTime;
    const chipIndicator = form.querySelector(".time-chip-indicator");
    const photoSelect = form.querySelector("#photo-select");
    const cards = Array.from(document.querySelectorAll(".photo-card[data-time][data-photo-id]"));
    const groups = Array.from(document.querySelectorAll(".time-group"));
    const searchInput = document.querySelector("#timeline-search");
    const clearButton = document.querySelector("#clear-timeline-filters");
    const state = { selectedTime: firstTime, isInitializing: true, isSelectingSearchResult: false };
    cards.forEach(populateTimelineCard);
    const searchResultsElement = document.querySelector("#timeline-search-results");
    const paginationElement = document.querySelector("#timeline-search-pagination");
    const searchResults = setupTimelineSearchResults(cards, searchResultsElement, paginationElement, document.querySelector("#timeline-result-count"), document.querySelector("#timeline-empty-state"), (photoId) => handleTimelineSearchPhotoSelection(photoId, cards, photoSelect, state, selectTime));
    const refresh = () => refreshTimeline(cards, groups, photoSelect, searchInput, clearButton, searchResults, state);
    const selectTime = (time) => selectTimelineTime(time, chips, firstChip, chipIndicator, photoSelect, cards, state);
    chips.forEach((chip) => chip.addEventListener("click", () => selectTime(chip.dataset.filterTime)));
    photoSelect.addEventListener("change", () => {
      photoSelect.title = photoSelect.value;
      refresh();
    });
    setupTimelineSearch(searchInput, clearButton, selectTime, () => searchResults.update(searchInput.value, state.selectedTime, photoSelect.value, true), firstTime);
    selectTime(firstTime);
    state.isInitializing = false;
    setupCardCreator(form, () => findTimelinePhoto(cards, state.selectedTime, photoSelect.value));
  }

  const photoIdsInTimeOrder = Object.freeze(Object.keys(eventData).sort());

  function hasModifierKey(event) {
    return event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
  }

  function setupDetailBackLink() {
    document.querySelector(".back-link").addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || hasModifierKey(event) || !document.referrer) return;

      const previousPage = new URL(document.referrer);
      if (previousPage.origin !== location.origin || previousPage.pathname === location.pathname) return;

      event.preventDefault();
      const animation = animatePageLeave();
      if (!animation) {
        history.back();
        return;
      }
      animation.finished.then(() => history.back()).catch(() => {});
    });
  }

  function setupPhotoArrowKeys(changePhoto) {
    document.addEventListener("keydown", (event) => {
      if (event.defaultPrevented || hasModifierKey(event) || document.querySelector("dialog[open]")) return;
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable=true]")) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

      event.preventDefault();
      changePhoto(event.key === "ArrowLeft" ? -1 : 1);
    });
  }

  function setupPhotoSwipes(surface, changePhoto) {
    let start = null;
    let consumedSwipe = false;

    surface.addEventListener("pointerdown", (event) => {
      consumedSwipe = false;
      if (!event.isPrimary || event.button !== 0) return;
      start = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    });
    surface.addEventListener("pointercancel", () => { start = null; });
    surface.addEventListener("pointerup", (event) => {
      if (!start || event.pointerId !== start.pointerId) return;
      const horizontal = event.clientX - start.x;
      const vertical = event.clientY - start.y;
      start = null;
      if (Math.abs(horizontal) < 50 || Math.abs(horizontal) <= Math.abs(vertical)) return;

      consumedSwipe = true;
      changePhoto(horizontal < 0 ? 1 : -1);
    });
    surface.addEventListener("click", (event) => {
      if (!consumedSwipe || !event.detail) return;
      consumedSwipe = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
  }

  function renderDetailPhoto(photoId, image) {
    const photo = getPhotoData(photoId);
    const event = eventData[photoId];
    const [width, height] = photoDimensions[photoId];
    const time = document.querySelector("#detail-time");
    const intro = document.querySelector("#detail-intro");
    image.width = width;
    image.height = height;
    image.alt = event.title;
    image.src = photo.src;
    const dialogImage = document.querySelector("#dialog-image");
    if (dialogImage) {
      dialogImage.src = photo.src;
      dialogImage.alt = event.title;
      dialogImage.width = width;
      dialogImage.height = height;
    }
    image.closest(".detail-image-wrap").hidden = false;
    time.textContent = photo.time;
    time.hidden = false;
    intro.textContent = event.intro;
    intro.hidden = false;
    document.querySelector("#detail-title").textContent = event.title;
    document.querySelector("#detail-error").hidden = true;
    document.title = `${event.title} – NAU Timeline`;
  }

  function showDetailError(message) {
    const error = document.querySelector("#detail-error");
    error.hidden = false;
    error.textContent = message;
  }

  function setupDetail() {
    const image = document.querySelector("#detail-image");
    if (!image) return;
    setupDetailBackLink();
    const previous = document.querySelector("#previous-photo");
    const next = document.querySelector("#next-photo");
    const initialId = new URLSearchParams(location.search).get("id");
    let position = photoIdsInTimeOrder.indexOf(initialId);
    if (position < 0) {
      document.querySelector("#detail-title").textContent = "Không tìm thấy ảnh.";
      showDetailError("Vui lòng chọn một ảnh trong trang Mốc thời gian.");
      return;
    }

    const displayPhoto = () => {
      renderDetailPhoto(photoIdsInTimeOrder[position], image);
      const focused = document.activeElement;
      previous.hidden = position === 0;
      next.hidden = position === photoIdsInTimeOrder.length - 1;
      if (next.hidden && focused === next) previous.focus();
      if (previous.hidden && focused === previous) next.focus();
    };
    const changePhoto = (step) => {
      const destination = photoIdsInTimeOrder[position + step];
      if (!destination) return;
      position += step;
      history.replaceState(history.state, "", detailHref(destination));
      displayPhoto();
    };

    image.addEventListener("error", () => showDetailError("Không tải được ảnh."));
    setupImageDialog(image.closest(".detail-image-wrap"));
    previous.addEventListener("click", () => changePhoto(-1));
    next.addEventListener("click", () => changePhoto(1));
    setupPhotoArrowKeys(changePhoto);
    setupPhotoSwipes(image.closest(".detail-image-wrap"), changePhoto);
    displayPhoto();
  }

  function setRailPosition(buttons, selectedTime) {
    const selectedMarker = buttons.find((button) => button.dataset.railTime === selectedTime);
    buttons.forEach((button) => button.removeAttribute("aria-current"));
    if (!selectedMarker) return;
    selectedMarker.setAttribute("aria-current", "location");
    animateTimelineIndicator(selectedMarker.parentElement.querySelector(".timeline-rail__indicator"), selectedMarker);
  }

  function observeTimelineGroups(groups, buttons) {
    let observer;
    const readingLine = () => document.querySelector(".site-header").offsetHeight + 20;
    const update = () => {
      const visible = groups.filter((group) => !group.hidden);
      const current = visible.filter((group) => group.getBoundingClientRect().top <= readingLine() + 2).pop() || visible[0];
      setRailPosition(buttons, current?.getAttribute("aria-labelledby").slice(5));
    };
    const connect = () => {
      observer?.disconnect();
      const line = readingLine();
      const lowerMargin = Math.max(0, window.innerHeight - line - 2);
      observer = new IntersectionObserver(update, { rootMargin: `-${line}px 0px -${lowerMargin}px 0px` });
      groups.forEach((group) => observer.observe(group));
      update();
    };
    connect();
    window.addEventListener("resize", connect);
    document.querySelector(".creator-panel").addEventListener("change", update);
  }

  function setupTimelineRail() {
    const rail = document.querySelector(".timeline-rail");
    if (!rail) return;
    const buttons = Array.from(rail.querySelectorAll("[data-rail-time]"));
    const groups = Array.from(document.querySelectorAll(".time-group"));
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const time = button.dataset.railTime;
        const group = document.getElementById(`time-${time}`).closest(".time-group");
        if (group.hidden || document.querySelector("#photo-select").value) {
          document.querySelector(`[data-filter-time="${time}"]`).click();
        }
        const behavior = isReducedMotionPreferred() ? "auto" : "smooth";
        group.scrollIntoView({ behavior, block: "start" });
        setRailPosition(buttons, time);
      });
    });
    observeTimelineGroups(groups, buttons);
    const gallery = rail.closest(".timeline-gallery");
    const footer = document.querySelector(".site-footer");
    const updateRailVisibility = () => {
      const bounds = gallery.getBoundingClientRect();
      const headerBottom = document.querySelector(".site-header").getBoundingClientRect().bottom;
      const footerTop = footer.getBoundingClientRect().top;
      rail.toggleAttribute("data-in-timeline", bounds.top < window.innerHeight - rail.offsetHeight
        && bounds.bottom > headerBottom && footerTop >= window.innerHeight);
    };
    const visibilityObserver = new IntersectionObserver(updateRailVisibility);
    visibilityObserver.observe(gallery);
    visibilityObserver.observe(footer);
    window.addEventListener("scroll", updateRailVisibility, { passive: true });
    window.addEventListener("resize", updateRailVisibility);
    updateRailVisibility();
  }

  function createDailyRandom(seed) {
    return () => {
      seed += 0x6D2B79F5;
      let value = seed;
      value = Math.imul(value ^ value >>> 15, value | 1);
      value ^= value + Math.imul(value ^ value >>> 7, value | 61);
      return ((value ^ value >>> 14) >>> 0) / 4294967296;
    };
  }

  function createDailyFeaturedIds() {
    const today = new Date();
    const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
    const random = createDailyRandom(seed);
    const ids = Object.keys(eventData).filter((id) => id !== "1200-01");
    for (let index = ids.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(random() * (index + 1));
      [ids[index], ids[swapIndex]] = [ids[swapIndex], ids[index]];
    }
    return ids.slice(0, 6);
  }

  function setupFeatured() {
    const cards = Array.from(document.querySelectorAll(".featured-card"));
    if (cards.length !== 6) return;
    createDailyFeaturedIds().forEach((id, index) => {
      const photo = getPhotoData(id);
      const image = cards[index].querySelector("img");
      const title = cards[index].querySelector(".featured-card__title");
      if (!photo || !image || !title) return;

      cards[index].href = detailHref(id);
      image.loading = index < 3 ? "eager" : "lazy";
      image.decoding = "async";
      image.src = photo.src;
      image.alt = eventData[id].title;
      title.textContent = eventData[id].title;
    });
  }

  const AUTOPLAY_MS = 2000;

  function createRandomPhotoIds(count) {
    const ids = Object.keys(eventData).filter((id) => id !== "1200-01");
    for (let index = ids.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [ids[index], ids[swapIndex]] = [ids[swapIndex], ids[index]];
    }
    return ids.slice(0, count);
  }

  function createShowcaseState(carousel) {
    const track = carousel.querySelector(".showcase-track");
    const slides = Array.from(track?.children || []);
    const previousButton = carousel.querySelector(".showcase-arrow--prev");
    const nextButton = carousel.querySelector(".showcase-arrow--next");
    if (!track || !slides.length || !previousButton || !nextButton) return null;
    return {
      carousel,
      track,
      slides,
      previousButton,
      nextButton,
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)"),
      currentSlide: 0,
      autoplayTimer: null,
      transitionTimer: null,
      transitionDuration: 0,
      nextAutoplayDelay: AUTOPLAY_MS,
      activePointerId: null,
      focused: false,
      isVisible: false,
      isTransitioning: false,
      intersectionObserver: null
    };
  }

  function setupShowcasePhotos(state) {
    createRandomPhotoIds(state.slides.length).forEach((id, index) => {
      const photo = getPhotoData(id);
      const event = eventData[id];
      const slide = state.slides[index];
      const image = slide.querySelector("img");
      const link = slide.querySelector("a");
      if (!photo || !event || !image || !link) return;
      link.href = detailHref(id);
      link.setAttribute("aria-label", "Xem ảnh: " + event.title);
      image.src = photo.src;
      image.alt = event.title;
      image.loading = "eager";
      image.decoding = "async";
      image.draggable = false;
    });
  }
  function showShowcaseSlide(state, index) {
    state.currentSlide = (index + state.slides.length) % state.slides.length;
    state.track.style.transform = `translateX(-${state.currentSlide * 100}%)`;
    state.slides.forEach((slide, slideIndex) => {
      const isCurrentSlide = slideIndex === state.currentSlide;
      const link = slide.querySelector("a");
      slide.setAttribute("aria-hidden", String(!isCurrentSlide));
      if (link) link.tabIndex = isCurrentSlide ? 0 : -1;
    });
  }

  function readShowcaseTransitionDuration(track) {
    return getComputedStyle(track).transitionDuration.split(",").reduce((longestDuration, value) => {
      const duration = Number.parseFloat(value);
      if (!Number.isFinite(duration)) return longestDuration;
      const milliseconds = value.trim().endsWith("ms") ? duration : duration * 1000;
      return Math.max(longestDuration, milliseconds);
    }, 0);
  }

  function stopShowcaseAutoplay(state) {
    if (!state.autoplayTimer) return;
    window.clearTimeout(state.autoplayTimer);
    state.autoplayTimer = null;
  }

  function canShowcaseAutoplay(state) {
    return state.isVisible
      && !state.isTransitioning
      && state.activePointerId === null
      && !state.focused
      && !state.reducedMotion.matches
      && !document.hidden;
  }

  function startShowcaseAutoplay(state, delay = AUTOPLAY_MS) {
    if (state.autoplayTimer || !canShowcaseAutoplay(state)) return;
    state.autoplayTimer = window.setTimeout(() => {
      state.autoplayTimer = null;
      if (!canShowcaseAutoplay(state)) return;
      moveShowcaseSlide(state, 1, false);
    }, delay);
  }

  function finishShowcaseTransition(state) {
    if (!state.isTransitioning) return;
    window.clearTimeout(state.transitionTimer);
    state.transitionTimer = null;
    state.isTransitioning = false;
    startShowcaseAutoplay(state, state.nextAutoplayDelay);
  }

  function moveShowcaseSlide(state, step, isManual = true) {
    if (isManual) stopShowcaseAutoplay(state);
    if (state.isTransitioning) {
      if (isManual) state.nextAutoplayDelay = AUTOPLAY_MS;
      return;
    }
    state.transitionDuration = readShowcaseTransitionDuration(state.track);
    state.nextAutoplayDelay = Math.max(0, AUTOPLAY_MS - state.transitionDuration);
    state.isTransitioning = state.transitionDuration > 0;
    showShowcaseSlide(state, state.currentSlide + step);
    if (!state.isTransitioning) {
      startShowcaseAutoplay(state, state.nextAutoplayDelay);
      return;
    }
    state.transitionTimer = window.setTimeout(() => finishShowcaseTransition(state), state.transitionDuration + 50);
  }

  function handleShowcaseTransitionEnd(state, event) {
    if (event.target !== state.track || event.propertyName !== "transform") return;
    finishShowcaseTransition(state);
  }

  function setupShowcaseLinkDragging(carousel) {
    let dragStart = null;
    let suppressedLink = null;
    carousel.addEventListener("pointerdown", (event) => {
      suppressedLink = null;
      if (!event.isPrimary || event.button !== 0 || !(event.target instanceof Element)) {
        dragStart = null;
        return;
      }
      const link = event.target.closest(".showcase-slide a");
      if (!link) return;
      dragStart = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, link, moved: false };
    });
    window.addEventListener("pointermove", (event) => {
      if (!dragStart || event.pointerId !== dragStart.pointerId) return;
      if (Math.hypot(event.clientX - dragStart.x, event.clientY - dragStart.y) > 8) dragStart.moved = true;
    });
    window.addEventListener("pointerup", (event) => {
      if (!dragStart || event.pointerId !== dragStart.pointerId) return;
      const releasedLink = event.target instanceof Element ? event.target.closest(".showcase-slide a") : null;
      suppressedLink = dragStart.moved && releasedLink === dragStart.link ? dragStart.link : null;
      dragStart = null;
    });
    window.addEventListener("pointercancel", (event) => {
      if (!dragStart || event.pointerId !== dragStart.pointerId) return;
      dragStart = null;
      suppressedLink = null;
    });
    carousel.addEventListener("click", (event) => {
      if (event.detail === 0 || !suppressedLink || !(event.target instanceof Element)) return;
      const link = event.target.closest(".showcase-slide a");
      if (link !== suppressedLink) return;
      suppressedLink = null;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
  }
  function setupShowcaseControls(state) {
    state.previousButton.addEventListener("click", () => moveShowcaseSlide(state, -1));
    state.nextButton.addEventListener("click", () => moveShowcaseSlide(state, 1));
    state.carousel.addEventListener("keydown", (event) => {
      if (hasModifierKey(event) || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      event.preventDefault();
      const previousSlide = state.currentSlide;
      moveShowcaseSlide(state, event.key === "ArrowLeft" ? -1 : 1);
      if (previousSlide === state.currentSlide || !(event.target instanceof Element) || !event.target.closest(".showcase-slide a")) return;
      const activeLink = state.slides[state.currentSlide].querySelector("a");
      if (activeLink) activeLink.focus({ preventScroll: true });
    });
    state.track.addEventListener("transitionend", (event) => handleShowcaseTransitionEnd(state, event));
    state.track.addEventListener("transitioncancel", (event) => handleShowcaseTransitionEnd(state, event));
    setupPhotoSwipes(state.carousel, (step) => moveShowcaseSlide(state, step));
    setupShowcaseLinkDragging(state.carousel);
  }

  function setupShowcaseAutoplay(state) {
    state.carousel.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      state.activePointerId = event.pointerId;
      stopShowcaseAutoplay(state);
    });
    const handlePointerEnd = (event) => {
      if (event.pointerId !== state.activePointerId) return;
      state.activePointerId = null;
      startShowcaseAutoplay(state);
    };
    window.addEventListener("pointerup", handlePointerEnd);
    window.addEventListener("pointercancel", handlePointerEnd);
    state.carousel.addEventListener("focusin", () => {
      state.focused = true;
      stopShowcaseAutoplay(state);
    });
    state.carousel.addEventListener("focusout", (event) => {
      state.focused = state.carousel.contains(event.relatedTarget);
      if (!state.focused) startShowcaseAutoplay(state);
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopShowcaseAutoplay(state);
      else startShowcaseAutoplay(state);
    });
    state.reducedMotion.addEventListener("change", () => {
      if (state.reducedMotion.matches) {
        stopShowcaseAutoplay(state);
        finishShowcaseTransition(state);
        return;
      }
      startShowcaseAutoplay(state);
    });
    state.intersectionObserver = new IntersectionObserver((entries) => {
      const entry = entries.find((observedEntry) => observedEntry.target === state.carousel);
      if (!entry) return;
      state.isVisible = entry.isIntersecting;
      if (state.isVisible) startShowcaseAutoplay(state);
      else stopShowcaseAutoplay(state);
    }, { threshold: 0.1 });
    state.intersectionObserver.observe(state.carousel);
  }

  function setupShowcase() {
    const carousel = document.querySelector("#showcase-carousel");
    if (!carousel) return;
    const state = createShowcaseState(carousel);
    if (!state) return;
    setupShowcasePhotos(state);
    showShowcaseSlide(state, 0);
    setupShowcaseControls(state);
    setupShowcaseAutoplay(state);
  }

  function setupImageDialog(openButton) {
    const dialog = document.querySelector("#image-dialog");
    const closeButton = document.querySelector("#close-image-dialog");
    if (!dialog || !closeButton) return;
    let previousOverflow = "";
    openButton.addEventListener("click", () => {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      dialog.style.removeProperty("opacity");
      dialog.style.removeProperty("transform");
      dialog.showModal();
      animateDialogOpen(dialog);
    });
    const closeDialog = () => animateDialogClose(dialog);
    closeButton.addEventListener("click", closeDialog);
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeDialog();
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog();
    });
    dialog.addEventListener("close", () => {
      dialog.style.removeProperty("opacity");
      dialog.style.removeProperty("transform");
      document.body.style.overflow = previousOverflow;
      openButton.focus();
    });
  }

  function setupBackToTop() {
    const button = document.createElement("button");
    button.id = "back-to-top";
    button.className = "back-to-top";
    button.type = "button";
    button.textContent = "↑";
    button.setAttribute("aria-label", "Lên đầu trang");
    button.hidden = true;
    document.body.append(button);
    document.body.tabIndex = -1;
    const update = () => {
      button.hidden = window.scrollY <= 600;
    };
    window.addEventListener("scroll", update, { passive: true });
    button.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: isReducedMotionPreferred() ? "auto" : "smooth" });
      document.body.focus({ preventScroll: true });
    });
    update();
  }

  function setupContact() {
    document.querySelectorAll(".site-footer [data-contact]").forEach((placeholder) => {
      const kind = placeholder.dataset.contact;
      const value = contactData[kind];
      if (!value) return;

      if (typeof value !== "string") {
        if (placeholder.tagName !== "A") return;
        placeholder.href = value.href;
        placeholder.setAttribute("aria-label", value.ariaLabel);
        placeholder.target = "_blank";
        placeholder.rel = "noopener noreferrer";
        placeholder.classList.remove("footer-placeholder");
        const label = placeholder.querySelector("span");
        if (label) label.textContent = value.label;
        return;
      }

      const link = document.createElement("a");
      link.className = "footer-link";
      link.href = kind === "hotline" ? `tel:+84${value.slice(1)}` : `mailto:${value}`;
      link.setAttribute("aria-label", kind === "hotline" ? `Gọi hotline ${value}` : `Gửi email tới ${value}`);
      link.replaceChildren(...placeholder.childNodes);
      const text = link.querySelector("span");
      if (text) text.textContent = value;
      placeholder.replaceWith(link);
    });

    document.addEventListener("click", (event) => {
      const link = event.target instanceof Element ? event.target.closest('a.footer-placeholder[href="#"]') : null;
      if (link) event.preventDefault();
    });
  }

  function setupReveal() {
    const elements = document.querySelectorAll(".content-panel, .creator-panel, .time-group h2, .photo-card, .detail-image-wrap, .detail-copy, .reveal-target");
    revealOnScroll(elements);
  }

  function setupPageTransitions() {
    let navigationVersion = 0;
    window.addEventListener("pageshow", (event) => {
      if (!event.persisted) return;
      document.body.style.animation = "none";
      document.body.style.transition = "none";
      document.body.classList.remove("page-leaving");
      void document.body.offsetWidth;
      document.body.style.removeProperty("animation");
      document.body.style.removeProperty("transition");
      document.body.style.removeProperty("opacity");
      document.body.style.removeProperty("transform");
      animatePageEnter();
    });

    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || isReducedMotionPreferred()) return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
      const destination = new URL(link.href, window.location.href);
      if (destination.protocol !== window.location.protocol || destination.origin !== window.location.origin) return;
      if (destination.href === window.location.href) return;
      if (destination.pathname === window.location.pathname && destination.search === window.location.search && destination.hash) return;
      event.preventDefault();
      navigationVersion += 1;
      const currentVersion = navigationVersion;
      document.body.classList.add("page-leaving");
      const animation = animatePageLeave();
      if (!animation) {
        window.location.assign(destination.href);
        return;
      }
      animation.finished.then(() => {
        if (currentVersion === navigationVersion) window.location.assign(destination.href);
      }).catch(() => {});
    });
  }

  function setupPressFeedback() {
    document.querySelectorAll("button, a").forEach(pressFeedback);
  }

  setupMobileMenu();
  setupTimeline();
  setupDetail();
  setupFeatured();
  setupShowcase();
  setupLazyImages();
  setupTimelineRail();
  setupContact();
  setupBackToTop();
  setupReveal();
  setupPageTransitions();
  setupPressFeedback();
  animatePageEnter();
}
