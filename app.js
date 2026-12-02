/**
 * ============================================================================
 * ỨNG DỤNG: VÒNG QUAY MAY MẮN & THỬ THÁCH TRẢ LỜI
 * ----------------------------------------------------------------------------
 * Bao gồm các thành phần chính:
 *  1. Quản lý dữ liệu mẫu & lưu trữ localStorage
 *  2. Trình tạo âm thanh bằng Web Audio API (không cần file âm thanh ngoài)
 *  3. Trình vẽ vòng quay HTML5 Canvas sắc nét (hỗ trợ màn hình Retina/HiDPI)
 *  4. Hiệu ứng quay giảm tốc mượt mà + kim chỉ định nảy theo từng ô
 *  5. Hiệu ứng pháo giấy (Confetti) trên Canvas khi trả lời đúng
 *  6. Logic kiểm tra đáp án chuẩn hóa (.trim(), .toLowerCase()) & Chế độ trình chiếu
 * ============================================================================
 */

(function () {
  "use strict";

  /* ==========================================================================
     1. HẰNG SỐ & BỘ DỮ LIỆU MẶC ĐỊNH "13 GIÁO HUẤN"
     ========================================================================== */
  // Đổi khóa lưu trữ mới (v2) và dọn khóa cũ (v1) để hiển thị ngay bộ 13 Giáo huấn khi tải trang
  const LEGACY_STORAGE_KEYS = [
    "lucky_wheel_challenge_items_v1",
    "lucky_wheel_challenge_removed_v1",
  ];
  const STORAGE_KEY_ITEMS = "lucky_wheel_13_giaohuan_items_v2";
  const STORAGE_KEY_REMOVED = "lucky_wheel_13_giaohuan_removed_v2";
  const STORAGE_KEY_BRANDING = "lucky_wheel_heavenly_branding_v1";

  // Cấu hình giao diện & thương hiệu mặc định (phiên bản v3 đồng bộ trên mọi thiết bị)
  const BRANDING_VERSION = 3;
  const OLD_DEFAULT_TITLES = ["Vòng Quay Giáo Huấn", "Vòng Quay May Mắn"];
  const DEFAULT_BRANDING = {
    title: "Giáo Huấn của Mẹ",
    subtitle: "Chúng ta học bổn tánh thiên thượng trong sự dạy dỗ của tình yêu thương",
    avatar: "images/avatar.png",
    subtitleVersion: BRANDING_VERSION,
  };

  // Bảng màu 13 múi hài hòa, tươi sáng và thanh khiết (Chủ đề Vương Quốc Nước Thiên Đàng)
  const WHEEL_PALETTE = [
    "#0284C7", // 1. Xanh thiên thanh đậm
    "#FDE68A", // 2. Vàng nắng thanh khiết
    "#2DD4BF", // 3. Xanh ngọc bích sáng
    "#818CF8", // 4. Tím oải hương thanh nhã
    "#F9A8D4", // 5. Hồng ngọc trai dịu
    "#0EA5E9", // 6. Xanh bầu trời trong
    "#FBBF24", // 7. Vàng kim hoàng gia
    "#34D399", // 8. Ngọc lục bảo tươi
    "#A78BFA", // 9. Tím thiên thanh nhạt
    "#38BDF8", // 10. Xanh da trời rạng rỡ
    "#FB7185", // 11. Hồng san hô ngọc
    "#14B8A6", // 12. Ngọc lam thanh tao
    "#0369A1", // 13. Xanh hoàng gia sâu
  ];

  // Bộ dữ liệu mặc định 13 Giáo huấn kèm đường dẫn hình ảnh mặc định images/1.png -> images/13.png
  const DEFAULT_ITEMS = [
    {
      id: "gh-1",
      label: "Số 1",
      image: "images/1.png",
      answer: "Như Đức Chúa Trời luôn luôn ban sự yêu thương, người yêu thương được phước hơn người nhận yêu thương.",
    },
    {
      id: "gh-2",
      label: "Số 2",
      image: "images/2.png",
      answer: "Khi dâng vinh hiển lên Đức Chúa Trời thì sự vinh hiển ấy được trở lại và thuộc về mình.",
    },
    {
      id: "gh-3",
      label: "Số 3",
      image: "images/3.png",
      answer: "Tấm lòng đẹp không chứa sự ghen ghét và luôn đạt được tình yêu thương trọn vẹn.",
    },
    {
      id: "gh-4",
      label: "Số 4",
      image: "images/4.png",
      answer: "Giống như Ápraham được nhận phước lành tốt hơn khi nhường cho người cháu là Lót cái tốt đẹp, chúng ta cũng sẽ nhận phước lành tốt hơn khi nhường cho anh em cái tốt đẹp.",
    },
    {
      id: "gh-5",
      label: "Số 5",
      image: "images/5.png",
      answer: "Lòng hờn dỗi là lòng kiêu ngạo.",
    },
    {
      id: "gh-6",
      label: "Số 6",
      image: "images/6.png",
      answer: "Đừng phàn nàn người khác không làm, hãy chú tâm vào công việc của chính mình một cách trung thành. Làm việc với tấm lòng người chủ sẽ không mệt nhọc và được hớn hở trong khi làm việc.",
    },
    {
      id: "gh-7",
      label: "Số 7",
      image: "images/7.png",
      answer: "Đầy bất mãn sinh ra lòng kiêu ngạo. Luôn luôn lấy lòng cảm tạ phụng sự Đức Chúa Trời thì bất mãn và kiêu ngạo sẽ bị biến mất, thay vào đó là lòng khiêm tốn.",
    },
    {
      id: "gh-8",
      label: "Số 8",
      image: "images/8.png",
      answer: "Khi khen anh em thì sự khen trở về mình.",
    },
    {
      id: "gh-9",
      label: "Số 9",
      image: "images/9.png",
      answer: "Giống như biển cả làm cho tinh sạch mọi sự dơ dáy chảy vào mình, tấm lòng rộng lớn như biển cả bao la khoan dung mọi sự lỗi lầm của anh chị em mới thật là tấm lòng đẹp.",
    },
    {
      id: "gh-10",
      label: "Số 10",
      image: "images/10.png",
      answer: "Người nào muốn được Chiên Con dẫn dắt, thì phải trở nên chiên nhỏ hơn Chiên Con.",
    },
    {
      id: "gh-11",
      label: "Số 11",
      image: "images/11.png",
      answer: "Hy sinh là quá trình được đòi hỏi để chúng ta trở thành chén lớn.",
    },
    {
      id: "gh-12",
      label: "Số 12",
      image: "images/12.png",
      answer: "Đức Chúa Trời đến thế gian để hầu việc. Tấm lòng hầu việc lẫn nhau chớ không muốn được hầu việc là tấm lòng Đức Chúa Trời đẹp ý.",
    },
    {
      id: "gh-13",
      label: "Số 13",
      image: "images/13.png",
      answer: "Sở dĩ kiên nhẫn và nhịn nhục gian nan hôm nay là vì đối với tôi có Nước Thiên Đàng.",
    },
  ];

  // Góc của kim chỉ định trên vòng tròn Canvas (vị trí 12 giờ = 270 độ = 3π/2)
  const POINTER_ANGLE = (3 * Math.PI) / 2;
  const TWO_PI = Math.PI * 2;

  /* ==========================================================================
     2. HỆ THỐNG ÂM THANH THIÊN THƯỢNG (CELESTIAL HARP & CRYSTAL CHIMES)
        Sử dụng Web Audio API thuần — không phụ thuộc file âm thanh ngoài
     ========================================================================== */
  class SoundManager {
    constructor() {
      this.ctx = null;
      this.masterBus = null;
      this.enabled = true;

      // Thang âm ngũ cung Trưởng cao vút, tươi sáng cho hiệu ứng lướt dây đàn hạc (glissando)
      // C5, D5, E5, G5, A5, C6, D6, E6
      this.pentatonicScale = [
        523.25,  // C5
        587.33,  // D5
        659.25,  // E5
        783.99,  // G5
        880.00,  // A5
        1046.50, // C6
        1174.66, // D6
        1318.51, // E6
      ];
      this.harpIndex = 0;
      this.harpDirection = 1; // 1 = đi lên, -1 = đi xuống
      this.lastHarpTime = -1;
    }

    /** Khởi tạo AudioContext cùng bộ nén động nhẹ để nhiều nốt đàn hạc ngân chồng lên nhau vẫn trong trẻo */
    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        const compressor = this.ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-12, this.ctx.currentTime);
        compressor.knee.setValueAtTime(16, this.ctx.currentTime);
        compressor.ratio.setValueAtTime(3.5, this.ctx.currentTime);
        compressor.attack.setValueAtTime(0.005, this.ctx.currentTime);
        compressor.release.setValueAtTime(0.18, this.ctx.currentTime);

        const masterGain = this.ctx.createGain();
        masterGain.gain.setValueAtTime(0.92, this.ctx.currentTime);

        compressor.connect(masterGain);
        masterGain.connect(this.ctx.destination);
        this.masterBus = compressor;
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    /** Đặt lại vị trí dây đàn hạc về nốt C5 mỗi khi bắt đầu lượt quay mới */
    resetHarpSequence() {
      this.harpIndex = 0;
      this.harpDirection = 1;
      this.lastHarpTime = -1;
    }

    /**
     * Phát một nốt đàn hạc / chuông pha lê êm dịu:
     * - Sóng sine chủ đạo trong trẻo + lớp triangle rất nhẹ tạo độ ấm
     * - Tùy chọn âm bồi pha lê ở quãng 8 trên (shimmer)
     * - Fade-in 0.015s chống tiếng "bụp" & exponential fade-out ngân vang tự nhiên
     */
    playHarpNote(freq, startTime, duration = 0.45, volume = 0.14, shimmer = false) {
      const ctx = this.ensureContext();
      if (!ctx || !this.masterBus) return;

      const attack = 0.015;
      const safeDur = Math.max(duration, attack + 0.05);

      // Lớp 1: Sóng Sine tinh khiết (chủ đạo)
      const sineOsc = ctx.createOscillator();
      const sineGain = ctx.createGain();
      sineOsc.type = "sine";
      sineOsc.frequency.setValueAtTime(freq, startTime);

      sineGain.gain.setValueAtTime(0.0001, startTime);
      sineGain.gain.linearRampToValueAtTime(volume, startTime + attack);
      sineGain.gain.exponentialRampToValueAtTime(0.0001, startTime + safeDur);

      sineOsc.connect(sineGain);
      sineGain.connect(this.masterBus);
      sineOsc.start(startTime);
      sineOsc.stop(startTime + safeDur + 0.03);

      // Lớp 2: Sóng Triangle ở âm lượng rất nhỏ tạo độ ấm cho tiếng dây đàn hạc
      const triOsc = ctx.createOscillator();
      const triGain = ctx.createGain();
      triOsc.type = "triangle";
      triOsc.frequency.setValueAtTime(freq, startTime);

      const warmVol = volume * 0.22;
      const warmDur = Math.max(attack + 0.05, safeDur * 0.65);
      triGain.gain.setValueAtTime(0.0001, startTime);
      triGain.gain.linearRampToValueAtTime(warmVol, startTime + attack);
      triGain.gain.exponentialRampToValueAtTime(0.0001, startTime + warmDur);

      triOsc.connect(triGain);
      triGain.connect(this.masterBus);
      triOsc.start(startTime);
      triOsc.stop(startTime + warmDur + 0.03);

      // Lớp 3 (tùy chọn): Ánh chuông pha lê rất mảnh ở quãng 8 trên
      if (shimmer) {
        const chimeOsc = ctx.createOscillator();
        const chimeGain = ctx.createGain();
        chimeOsc.type = "sine";
        chimeOsc.frequency.setValueAtTime(freq * 2, startTime);

        const shimmerVol = volume * 0.08;
        const shimmerDur = Math.max(attack + 0.05, safeDur * 0.45);
        chimeGain.gain.setValueAtTime(0.0001, startTime);
        chimeGain.gain.linearRampToValueAtTime(shimmerVol, startTime + attack);
        chimeGain.gain.exponentialRampToValueAtTime(0.0001, startTime + shimmerDur);

        chimeOsc.connect(chimeGain);
        chimeGain.connect(this.masterBus);
        chimeOsc.start(startTime);
        chimeOsc.stop(startTime + shimmerDur + 0.03);
      }
    }

    /**
     * 1. Âm thanh khi vòng quay đang chạy:
     * Lướt dây đàn hạc thiên thượng theo thang âm ngũ cung Trưởng đi lên rồi đi xuống
     */
    playTick(speedRatio = 0.5) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + 0.005;
      // Giãn nhẹ tối thiểu 32ms khi vòng quay ở tốc độ tối đa để các nốt ngân vang trong trẻo
      if (this.lastHarpTime >= 0 && now - this.lastHarpTime < 0.032) return;
      this.lastHarpTime = now;

      const freq = this.pentatonicScale[this.harpIndex];

      // Di chuyển chỉ số lên rồi xuống mượt mà (ping-pong harp glissando)
      if (this.harpIndex >= this.pentatonicScale.length - 1) {
        this.harpDirection = -1;
      } else if (this.harpIndex <= 0) {
        this.harpDirection = 1;
      }
      this.harpIndex += this.harpDirection;

      // Khi quay rất nhanh giảm nhẹ biên độ từng nốt để tổng âm lượng hòa quyện dịu êm
      const clampedSpeed = Math.min(1, Math.max(0, speedRatio));
      const noteVolume = 0.22 - clampedSpeed * 0.05;

      this.playHarpNote(freq, now, 0.45, noteVolume, true);
    }

    /**
     * 2. Âm thanh khi vòng quay dừng lại (Hợp âm mở ra phước lành):
     * Hợp âm rải 4 nốt lấp lánh C5 -> E5 -> G5 -> C6 cách nhau 0.08s, ngân vang 1.2s
     */
    playStopChime() {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5 -> E5 -> G5 -> C6
      const now = ctx.currentTime + 0.005;

      notes.forEach((freq, idx) => {
        const start = now + idx * 0.08;
        this.playHarpNote(freq, start, 1.2, 0.22, true);
      });
    }

    /**
     * 3. Âm thanh khi trả lời ĐÚNG (Giai điệu chúc phước):
     * F4 -> A4 -> C5 -> F5 nối tiếp G4 -> B4 -> D5 -> G5 và kết ở hợp âm C5-E5-G5-C6 ngân vang
     */
    playWin() {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + 0.005;

      // Chuỗi 1: Hợp âm rải Pha trưởng (F4 -> A4 -> C5 -> F5)
      const phraseF = [349.23, 440.00, 523.25, 698.46];
      phraseF.forEach((freq, idx) => {
        this.playHarpNote(freq, now + idx * 0.085, 0.85, 0.19, true);
      });

      // Chuỗi 2: Hợp âm rải Sol trưởng (G4 -> B4 -> D5 -> G5)
      const phraseG = [392.00, 493.88, 587.33, 783.99];
      const startG = now + 0.42;
      phraseG.forEach((freq, idx) => {
        this.playHarpNote(freq, startG + idx * 0.085, 0.9, 0.21, true);
      });

      // Kết thúc: Hợp âm Đô trưởng sáng rạng (C5 - E5 - G5 - C6) rải rất nhẹ và ngân vang dịu dàng
      const chordC = [523.25, 659.25, 783.99, 1046.50];
      const startC = now + 0.86;
      chordC.forEach((freq, idx) => {
        this.playHarpNote(freq, startC + idx * 0.04, 1.85, 0.22, true);
      });
    }

    /** Âm thanh nhẹ nhàng, êm dịu khi người chơi trả lời chưa chính xác */
    playWrong() {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      this.playHarpNote(329.63, now, 0.35, 0.12, false);         // E4
      this.playHarpNote(293.66, now + 0.14, 0.48, 0.11, false);  // D4
    }
  }

  /* ==========================================================================
     3. HIỆU ỨNG PHÁO GIẤY (CONFETTI) TRÊN CANVAS PHỦ TOÀN MÀN HÌNH
     ========================================================================== */
  class ConfettiEffect {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.particles = [];
      this.rafId = null;

      this.resize();
      window.addEventListener("resize", () => this.resize());
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    /** Bắn pháo giấy ánh vàng kim & thiên thanh từ hai bên và chính giữa màn hình */
    burst() {
      const colors = [
        "#F59E0B", "#FDE047", "#0284C7", "#38BDF8",
        "#2DD4BF", "#A78BFA", "#F9A8D4", "#FEF9C3",
      ];

      const origins = [
        { x: this.width * 0.25, y: this.height * 0.55 },
        { x: this.width * 0.5, y: this.height * 0.45 },
        { x: this.width * 0.75, y: this.height * 0.55 },
      ];

      origins.forEach((origin) => {
        for (let i = 0; i < 45; i++) {
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.15;
          const speed = 5 + Math.random() * 10;
          this.particles.push({
            x: origin.x,
            y: origin.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2,
            w: 7 + Math.random() * 6,
            h: 4 + Math.random() * 5,
            color: colors[Math.floor(Math.random() * colors.length)],
            rotation: Math.random() * TWO_PI,
            vr: (Math.random() - 0.5) * 0.25,
            gravity: 0.22 + Math.random() * 0.08,
            drag: 0.985,
            alpha: 1,
            decay: 0.008 + Math.random() * 0.006,
          });
        }
      });

      if (!this.rafId) {
        this.animate();
      }
    }

    animate() {
      this.ctx.clearRect(0, 0, this.width, this.height);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vr;
        p.alpha -= p.decay;

        if (p.alpha <= 0 || p.y > this.height + 40) {
          this.particles.splice(i, 1);
          continue;
        }

        this.ctx.save();
        this.ctx.globalAlpha = Math.max(0, p.alpha);
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate(p.rotation);
        this.ctx.fillStyle = p.color;
        this.ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        this.ctx.restore();
      }

      if (this.particles.length > 0) {
        this.rafId = requestAnimationFrame(() => this.animate());
      } else {
        this.rafId = null;
      }
    }
  }

  /* ==========================================================================
     3B. TRÌNH QUẢN LÝ & TẢI TRƯỚC HÌNH ẢNH (PRELOAD + FALLBACK ĐỊNH DẠNG)
     ========================================================================== */
  class ImageManager {
    constructor() {
      // Bộ nhớ đệm lưu kết quả tải từng đường dẫn: { status, img, resolvedSrc, promise }
      this.cache = new Map();
    }

    /**
     * Tạo danh sách các URL ứng viên cần thử:
     * - Ưu tiên chính xác đường dẫn người dùng/mặc định cung cấp (vd: images/1.png)
     * - Nếu là đường dẫn tương đối có đuôi ảnh, tự động dự phòng sang .jpg, .jpeg, .webp, .png
     *   khi tệp đuôi ban đầu chưa tồn tại.
     */
    getCandidateUrls(rawSrc) {
      const src = String(rawSrc || "").trim();
      if (!src) return [];
      if (src.startsWith("data:") || src.startsWith("blob:")) return [src];

      const extMatch = src.match(/^(.*)\.(png|jpe?g|webp)$/i);
      if (!extMatch || /^https?:\/\//i.test(src)) {
        return [src];
      }

      const base = extMatch[1];
      const candidates = [src, `${base}.jpg`, `${base}.jpeg`, `${base}.webp`, `${base}.png`];
      return [...new Set(candidates)];
    }

    /** Thử tải một URL ảnh duy nhất */
    loadSingleUrl(url) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          if (img.naturalWidth > 0 && img.naturalHeight > 0) {
            resolve({ img, resolvedSrc: url });
          } else {
            reject(new Error("Ảnh không hợp lệ"));
          }
        };
        img.onerror = () => reject(new Error("Không tải được ảnh: " + url));
        img.src = url;
      });
    }

    /** Tải trước một ảnh (có bộ nhớ đệm & tự động thử các định dạng dự phòng) */
    preload(rawSrc) {
      const key = String(rawSrc || "").trim();
      if (!key) {
        return Promise.resolve({ status: "error", img: null, resolvedSrc: null });
      }

      const existing = this.cache.get(key);
      if (existing) {
        return existing.promise;
      }

      const candidates = this.getCandidateUrls(key);
      const entry = { status: "loading", img: null, resolvedSrc: null, promise: null };

      entry.promise = (async () => {
        for (const url of candidates) {
          try {
            const loaded = await this.loadSingleUrl(url);
            entry.status = "loaded";
            entry.img = loaded.img;
            entry.resolvedSrc = loaded.resolvedSrc;
            return entry;
          } catch (_) {
            // Tiếp tục thử định dạng dự phòng tiếp theo
          }
        }
        entry.status = "error";
        entry.img = null;
        entry.resolvedSrc = null;
        return entry;
      })();

      this.cache.set(key, entry);
      return entry.promise;
    }

    /** Tải trước đồng thời toàn bộ ảnh của danh sách ô */
    preloadAll(items) {
      const uniqueSources = [...new Set(items.map((item) => String(item.image || "").trim()).filter(Boolean))];
      return Promise.all(uniqueSources.map((src) => this.preload(src)));
    }

    /** Lấy ảnh đã tải thành công từ bộ nhớ đệm (trả về null nếu chưa có hoặc bị lỗi) */
    getLoaded(rawSrc) {
      const key = String(rawSrc || "").trim();
      if (!key) return null;
      const entry = this.cache.get(key);
      if (entry && entry.status === "loaded" && entry.img) {
        return entry;
      }
      return null;
    }

    /**
     * Đọc tệp ảnh người dùng chọn từ máy tính (FileReader) và tự động thu gọn kích thước
     * tối ưu (~600px) để vừa sắc nét vừa lưu an toàn trong localStorage.
     */
    readLocalFile(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Không thể đọc tệp ảnh"));
        reader.onload = () => {
          const dataUrl = String(reader.result || "");
          // Giữ nguyên nếu là SVG hoặc GIF động
          if (/^data:image\/(svg\+xml|gif)/i.test(dataUrl)) {
            resolve(dataUrl);
            return;
          }

          const tempImg = new Image();
          tempImg.onerror = () => resolve(dataUrl);
          tempImg.onload = () => {
            const maxDim = 640;
            let targetW = tempImg.naturalWidth;
            let targetH = tempImg.naturalHeight;

            if (targetW > maxDim || targetH > maxDim) {
              const scale = maxDim / Math.max(targetW, targetH);
              targetW = Math.round(targetW * scale);
              targetH = Math.round(targetH * scale);
            }

            try {
              const offCanvas = document.createElement("canvas");
              offCanvas.width = targetW;
              offCanvas.height = targetH;
              const offCtx = offCanvas.getContext("2d");
              offCtx.drawImage(tempImg, 0, 0, targetW, targetH);
              // Giữ PNG nếu là ảnh PNG để không mất nền trong suốt, ngược lại nén JPEG nhẹ
              const isPng = file.type === "image/png";
              const compressed = isPng
                ? offCanvas.toDataURL("image/png")
                : offCanvas.toDataURL("image/jpeg", 0.84);
              resolve(compressed);
            } catch (_) {
              resolve(dataUrl);
            }
          };
          tempImg.src = dataUrl;
        };
        reader.readAsDataURL(file);
      });
    }
  }

  /* ==========================================================================
     4. TRẠNG THÁI ỨNG DỤNG (STATE) & LƯU TRỮ LOCALSTORAGE
     ========================================================================== */
  const state = {
    branding: { ...DEFAULT_BRANDING }, // Tiêu đề chính, mô tả phụ & Avatar/Logo
    allItems: [],         // Toàn bộ danh sách ô giáo viên đã cấu hình
    removedIds: [],       // Danh sách ID các ô tạm ẩn khỏi vòng quay cho lượt sau
    draftItems: [],       // Bản nháp đang chỉnh sửa trong tab Cài đặt
    hasUnsavedChanges: false,
    isSpinning: false,
    isPresentationMode: false,
    isAnswersMasked: false,
    currentRotation: 0,   // Góc xoay hiện tại của vòng quay (radian)
    wheelCssSize: 320,    // Kích thước dương an toàn của Canvas trên mọi màn hình
    correctCount: 0,      // Số câu trả lời đúng trong phiên
    currentWinningItem: null,
    currentWinningColor: "#0284C7",
    turnCompleted: false, // Đánh dấu lượt hiện tại đã trả lời đúng
  };

  /** Tạo ID duy nhất đơn giản cho mỗi dòng dữ liệu mới */
  function generateId() {
    return "item-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  }

  /** Chọn màu sắc rực rỡ cho ô thứ index, tránh trùng màu giữa ô đầu và ô cuối */
  function getSliceColor(index, total) {
    let colorIdx = index % WHEEL_PALETTE.length;
    if (total > 1 && index === total - 1 && colorIdx === 0) {
      colorIdx = 2;
    }
    return WHEEL_PALETTE[colorIdx];
  }

  /**
   * Chuẩn hóa chuỗi câu trả lời nâng cao trước khi đối chiếu:
   *  1. Chuẩn hóa Unicode tiếng Việt sang dạng dựng sẵn (NFC)
   *  2. Đồng nhất ký tự chữ "Ð" (U+00D0 - Eth) / "Ɖ" (U+0189) về chuẩn tiếng Việt "Đ" (U+0110) và "ð" về "đ"
   *  3. Chuyển toàn bộ về chữ thường (.toLowerCase())
   *  4. Tự động loại bỏ tất cả các dấu câu (chấm, phẩy, ngoặc kép, chấm hỏi, gạch ngang...)
   *  5. Gộp nhiều khoảng trắng/xuống dòng liên tiếp thành 1 dấu cách và xóa khoảng trắng thừa 2 đầu
   */
  // Ký tự dấu câu tiêu chuẩn (tương thích 100% Safari iOS & trình duyệt Zalo, không dùng \p{P})
  const PUNCTUATION_REGEX = /[.,;:!?'"“”‘’«»„…()[\]{}\-–—/\\`~@#$%^&*+=|<>]+/g;
  const TOKEN_PUNCT_REGEX = /^([.,;:!?'"“”‘’«»„…()[\]{}\-–—/\\]*)(.*?)([.,;:!?'"“”‘’«»„…()[\]{}\-–—/\\]*)$/;

  function normalizeAnswer(text) {
    let str = String(text || "");
    if (typeof str.normalize === "function") {
      str = str.normalize("NFC");
    }
    return str
      .replace(/[\u00D0\u0189]/g, "Đ")
      .replace(/\u00F0/g, "đ")
      .toLowerCase()
      .replace(PUNCTUATION_REGEX, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /** Lấy danh sách các ô hiện đang hiển thị trên vòng quay */
  function getActiveItems() {
    const removedSet = new Set(state.removedIds);
    return state.allItems.filter((item) => !removedSet.has(item.id));
  }

  /** Đọc dữ liệu từ localStorage (tự động nâng cấp đường dẫn ảnh mặc định cho 13 Giáo huấn) */
  function loadFromStorage() {
    let needsSave = false;
    const defaultImageById = new Map(DEFAULT_ITEMS.map((item) => [item.id, item.image]));

    try {
      // Xóa sạch dữ liệu mẫu cũ (phiên bản v1) nếu trình duyệt từng lưu trước đó
      LEGACY_STORAGE_KEYS.forEach((oldKey) => localStorage.removeItem(oldKey));

      const savedItemsRaw = localStorage.getItem(STORAGE_KEY_ITEMS);
      const savedRemovedRaw = localStorage.getItem(STORAGE_KEY_REMOVED);

      if (savedItemsRaw) {
        const parsed = JSON.parse(savedItemsRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          state.allItems = parsed
            .filter((item) => item && typeof item === "object")
            .map((item) => {
              const id = item.id || generateId();
              let image = typeof item.image === "string" ? item.image.trim() : undefined;
              // Tự động gán đường dẫn ảnh mặc định nếu bản lưu v2 trước đó chưa có trường image
              if (image === undefined) {
                image = defaultImageById.get(id) || "";
                needsSave = true;
              }
              return {
                id,
                label: String(item.label || "").trim(),
                image,
                answer: String(item.answer || "").trim(),
              };
            })
            .filter((item) => item.label && item.answer);
        }
      }

      if (savedRemovedRaw) {
        const parsedRemoved = JSON.parse(savedRemovedRaw);
        if (Array.isArray(parsedRemoved)) {
          state.removedIds = parsedRemoved;
        }
      }
    } catch (err) {
      console.warn("Không thể đọc dữ liệu từ localStorage, tự động khôi phục mặc định:", err);
      state.allItems = [];
      state.removedIds = [];
    }

    // Nếu chưa có dữ liệu v2 nào, nạp ngay bộ 13 Giáo huấn mặc định và ghi vào localStorage
    if (state.allItems.length === 0) {
      state.allItems = DEFAULT_ITEMS.map((item) => ({ ...item }));
      state.removedIds = [];
      needsSave = true;
    }

    if (needsSave) {
      saveToStorage();
    }

    // Đồng bộ bản nháp chỉnh sửa theo dữ liệu chính
    state.draftItems = state.allItems.map((item) => ({ ...item }));
  }

  /** Đọc cấu hình Giao diện & Thương hiệu từ localStorage (tự động đồng bộ Tiêu đề & Mô tả mới trên mọi thiết bị) */
  function loadBrandingFromStorage() {
    let needsSave = false;
    try {
      const raw = localStorage.getItem(STORAGE_KEY_BRANDING);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          const rawTitle = String(parsed.title || "").trim();
          const rawSub = typeof parsed.subtitle === "string" ? parsed.subtitle.trim() : "";

          // Nếu máy người dùng vẫn còn lưu tiêu đề/mô tả cũ, tự động cập nhật sang nội dung mới
          const hasOldTitle = !rawTitle || OLD_DEFAULT_TITLES.includes(rawTitle);
          const hasOldSubtitle =
            parsed.subtitleVersion !== BRANDING_VERSION ||
            rawSub.includes("Hành Trình Khám Phá");

          const resolvedTitle = hasOldTitle ? DEFAULT_BRANDING.title : rawTitle;
          const resolvedSubtitle = hasOldSubtitle ? DEFAULT_BRANDING.subtitle : rawSub;

          if (hasOldTitle || hasOldSubtitle) {
            needsSave = true;
          }

          state.branding = {
            title: resolvedTitle,
            subtitle: resolvedSubtitle,
            avatar: typeof parsed.avatar === "string" ? parsed.avatar.trim() : DEFAULT_BRANDING.avatar,
            subtitleVersion: BRANDING_VERSION,
          };

          if (needsSave) {
            saveBrandingToStorage();
          }
          return;
        }
      }
    } catch (err) {
      console.warn("Không thể đọc cấu hình thương hiệu từ localStorage:", err);
    }
    state.branding = { ...DEFAULT_BRANDING };
    saveBrandingToStorage();
  }

  /** Lưu cấu hình Giao diện & Thương hiệu vào localStorage */
  function saveBrandingToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY_BRANDING, JSON.stringify(state.branding));
    } catch (err) {
      console.warn("Không thể lưu cấu hình thương hiệu vào localStorage:", err);
      if (err && err.name === "QuotaExceededError") {
        showToast("Ảnh Avatar quá lớn so với bộ nhớ trình duyệt — vui lòng chọn ảnh nhẹ hơn!", "warning");
      }
    }
  }

  /** Lưu danh sách ô và danh sách ô đã ẩn vào localStorage */
  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(state.allItems));
      localStorage.setItem(STORAGE_KEY_REMOVED, JSON.stringify(state.removedIds));
    } catch (err) {
      console.warn("Không thể lưu dữ liệu vào localStorage:", err);
      if (err && err.name === "QuotaExceededError") {
        showToast("Dung lượng ảnh vượt giới hạn lưu trữ trình duyệt — ảnh vẫn hiển thị trong phiên này!", "warning");
      }
    }
  }

  /* ==========================================================================
     5. TRUY XUẤT CÁC PHẦN TỬ GIAO DIỆN (DOM ELEMENTS)
     ========================================================================== */
  const dom = {
    // Thanh tiêu đề, Thương hiệu, Menu thu gọn & Tab
    appHeader: document.querySelector(".app-header"),
    headerMenuToggleBtn: document.getElementById("headerMenuToggleBtn"),
    headerControlDrawer: document.getElementById("headerControlDrawer"),
    brandTitle: document.getElementById("brandTitle"),
    brandSubtitle: document.getElementById("brandSubtitle"),
    headerAvatarImg: document.getElementById("headerAvatarImg"),
    headerAvatarFallback: document.getElementById("headerAvatarFallback"),
    soundToggleBtn: document.getElementById("soundToggleBtn"),
    soundLabel: document.getElementById("soundLabel"),
    presentationToggleBtn: document.getElementById("presentationToggleBtn"),
    presentationLabel: document.getElementById("presentationLabel"),
    tabPlay: document.getElementById("tabPlay"),
    tabSettings: document.getElementById("tabSettings"),
    panelPlay: document.getElementById("panelPlay"),
    panelSettings: document.getElementById("panelSettings"),

    // Khu vực Chơi
    restoreBar: document.getElementById("restoreBar"),
    restoreRemovedBtn: document.getElementById("restoreRemovedBtn"),
    wheelStageCard: document.querySelector(".wheel-stage-card"),
    wheelWrapper: document.querySelector(".wheel-wrapper"),
    wheelEmptyState: document.getElementById("wheelEmptyState"),
    emptyRestoreBtn: document.getElementById("emptyRestoreBtn"),
    emptyGoSettingsBtn: document.getElementById("emptyGoSettingsBtn"),
    wheelContainer: document.getElementById("wheelContainer"),
    wheelCanvas: document.getElementById("wheelCanvas"),
    wheelPointer: document.getElementById("wheelPointer"),
    centerSpinBtn: document.getElementById("centerSpinBtn"),
    mainSpinBtn: document.getElementById("mainSpinBtn"),
    mainSpinBtnText: document.getElementById("mainSpinBtnText"),

    // Khu vực Cài đặt Giao diện & Thương hiệu
    brandTitleInput: document.getElementById("brandTitleInput"),
    brandSubtitleInput: document.getElementById("brandSubtitleInput"),
    brandAvatarPathInput: document.getElementById("brandAvatarPathInput"),
    brandAvatarFileInput: document.getElementById("brandAvatarFileInput"),
    uploadAvatarBtn: document.getElementById("uploadAvatarBtn"),
    clearAvatarBtn: document.getElementById("clearAvatarBtn"),
    saveBrandingBtn: document.getElementById("saveBrandingBtn"),
    resetBrandingBtn: document.getElementById("resetBrandingBtn"),
    settingsAvatarPreviewImg: document.getElementById("settingsAvatarPreviewImg"),
    settingsAvatarFallback: document.getElementById("settingsAvatarFallback"),

    // Khu vực Cài đặt Đáp án mẫu
    itemsEditorList: document.getElementById("itemsEditorList"),
    addRowBtn: document.getElementById("addRowBtn"),
    updateWheelBtn: document.getElementById("updateWheelBtn"),
    unsavedIndicator: document.getElementById("unsavedIndicator"),
    maskAnswersBtn: document.getElementById("maskAnswersBtn"),
    maskAnswersText: document.getElementById("maskAnswersText"),
    resetSampleBtn: document.getElementById("resetSampleBtn"),

    // Modal trả lời
    answerModal: document.getElementById("answerModal"),
    closeModalBtn: document.getElementById("closeModalBtn"),
    modalSlotName: document.getElementById("modalSlotName"),
    modalImageWrap: document.getElementById("modalImageWrap"),
    modalSliceImage: document.getElementById("modalSliceImage"),
    answerForm: document.getElementById("answerForm"),
    playerAnswerInput: document.getElementById("playerAnswerInput"),
    checkAnswerBtn: document.getElementById("checkAnswerBtn"),
    feedbackBox: document.getElementById("feedbackBox"),
    feedbackIcon: document.getElementById("feedbackIcon"),
    feedbackTitle: document.getElementById("feedbackTitle"),
    feedbackMessage: document.getElementById("feedbackMessage"),
    revealAnswerBox: document.getElementById("revealAnswerBox"),
    revealedAnswerText: document.getElementById("revealedAnswerText"),
    extraWordsNote: document.getElementById("extraWordsNote"),
    wrongActions: document.getElementById("wrongActions"),
    retryAnswerBtn: document.getElementById("retryAnswerBtn"),
    showSampleAnswerBtn: document.getElementById("showSampleAnswerBtn"),
    postResultActions: document.getElementById("postResultActions"),
    continueSpinBtn: document.getElementById("continueSpinBtn"),

    // Popup 2: Modal Chúc Mừng riêng biệt khi trả lời ĐÚNG
    congratsModal: document.getElementById("congratsModal"),
    congratsContinueBtn: document.getElementById("congratsContinueBtn"),

    // Hiệu ứng & Thông báo
    confettiCanvas: document.getElementById("confettiCanvas"),
    toastContainer: document.getElementById("toastContainer"),
  };

  const soundManager = new SoundManager();
  const confetti = new ConfettiEffect(dom.confettiCanvas);
  const imageManager = new ImageManager();
  const wheelCtx = dom.wheelCanvas.getContext("2d");

  /* ==========================================================================
     6. HIỂN THỊ THÔNG BÁO NHANH (TOAST)
     ========================================================================== */
  function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(10px)";
      toast.style.transition = "all 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 2800);
  }

  /* ==========================================================================
     7. VẼ VÒNG QUAY BẰNG HTML5 CANVAS & TÍNH TOÁN Ô TRÚNG THƯỞNG
     ========================================================================== */

  /**
   * Tính chính xác chỉ số ô đang nằm ngay dưới kim chỉ định ở đỉnh (vị trí 12 giờ).
   * Đảm bảo kết quả tính toán và hình ảnh hiển thị khớp nhau 100%.
   */
  function getSliceIndexAtPointer(rotation, count) {
    if (count <= 0) return -1;
    const sliceAngle = TWO_PI / count;
    const relativeAngle = (((POINTER_ANGLE - rotation) % TWO_PI) + TWO_PI) % TWO_PI;
    return Math.floor(relativeAngle / sliceAngle) % count;
  }

  /**
   * Tính kích thước dương an toàn cho vòng quay trên mọi màn hình (kể cả Safari iOS & Zalo Browser)
   * Tuyệt đối không để kích thước hoặc bán kính bằng 0 / âm khi clientWidth chưa kịp tính.
   */
  function getSafeWheelSize() {
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 360;
    const stageWidth = dom.wheelStageCard && dom.wheelStageCard.clientWidth > 0
      ? dom.wheelStageCard.clientWidth - 28
      : 0;
    const viewportSafe = Math.max(240, viewportWidth - 40);
    const containerWidth = stageWidth > 0 ? Math.min(stageWidth, viewportSafe) : viewportSafe;
    const maxLimit = state.isPresentationMode ? 500 : 480;
    const minLimit = Math.min(280, viewportSafe);
    return Math.max(minLimit, Math.min(Math.floor(containerWidth), maxLimit));
  }

  /** Điều chỉnh kích thước Canvas sắc nét theo mật độ điểm ảnh (HiDPI / Retina trên iPhone & Android) */
  function resizeWheelCanvas() {
    if (!dom.wheelCanvas || !wheelCtx) return;

    const cssSize = getSafeWheelSize();
    state.wheelCssSize = cssSize;

    // Gán kích thước tường minh cho khung bọc & Canvas để Safari iOS / Zalo WebView không bị co về 0px
    if (dom.wheelWrapper) {
      dom.wheelWrapper.style.width = cssSize + "px";
      dom.wheelWrapper.style.height = cssSize + "px";
    }
    dom.wheelCanvas.style.width = cssSize + "px";
    dom.wheelCanvas.style.height = cssSize + "px";

    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2.5);
    const targetPixelSize = Math.round(cssSize * dpr);
    if (dom.wheelCanvas.width !== targetPixelSize || dom.wheelCanvas.height !== targetPixelSize) {
      dom.wheelCanvas.width = targetPixelSize;
      dom.wheelCanvas.height = targetPixelSize;
    }

    wheelCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawWheel(cssSize);
  }

  /** Cắt gọn chuỗi quá dài để chữ luôn nằm gọn đẹp bên trong miếng bánh của vòng quay */
  function fitTextInSlice(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let shortened = text;
    while (shortened.length > 2 && ctx.measureText(shortened + "…").width > maxWidth) {
      shortened = shortened.slice(0, -1);
    }
    return shortened + "…";
  }

  /** Vẽ toàn bộ vòng quay Chiếc nón may mắn (chỉ dùng API Canvas chuẩn, không dùng ctx.roundRect) */
  function drawWheel(explicitSize) {
    if (!dom.wheelCanvas || !wheelCtx) return;

    const activeItems = getActiveItems();
    const size = Math.max(240, Math.round(explicitSize || state.wheelCssSize || getSafeWheelSize()));
    const center = size / 2;
    const outerRadius = Math.max(80, size / 2 - 6);
    const rimThickness = Math.max(12, size * 0.036);
    const wheelRadius = Math.max(60, outerRadius - rimThickness);

    wheelCtx.clearRect(0, 0, size, size);

    if (activeItems.length === 0) return;

    // 1. Vẽ viền ngoài Vàng Kim Hoàng Gia lấp lánh (thay cho viền tối cũ)
    wheelCtx.save();
    wheelCtx.beginPath();
    wheelCtx.arc(center, center, outerRadius, 0, TWO_PI);
    const rimGradient = wheelCtx.createLinearGradient(0, 0, size, size);
    rimGradient.addColorStop(0, "#FEF08A");
    rimGradient.addColorStop(0.24, "#F59E0B");
    rimGradient.addColorStop(0.5, "#B45309");
    rimGradient.addColorStop(0.76, "#FDE047");
    rimGradient.addColorStop(1, "#D97706");
    wheelCtx.fillStyle = rimGradient;
    wheelCtx.fill();

    // Đường viền ánh vàng ngọc trai mảnh bao quanh ngoài cùng
    wheelCtx.lineWidth = 3;
    wheelCtx.strokeStyle = "#FFFBEB";
    wheelCtx.stroke();
    wheelCtx.restore();

    // Đường chỉ vàng mảnh ngăn cách viền và mặt vòng quay
    wheelCtx.beginPath();
    wheelCtx.arc(center, center, wheelRadius + 1, 0, TWO_PI);
    wheelCtx.lineWidth = 2;
    wheelCtx.strokeStyle = "rgba(255, 251, 235, 0.85)";
    wheelCtx.stroke();

    // 2. Vẽ 24 chấm đèn ngọc trai vàng phát sáng xung quanh viền ngoài
    const bulbCount = 24;
    const bulbRingRadius = wheelRadius + rimThickness / 2;
    const twinklePhase = Math.floor(Math.abs(state.currentRotation) * 4) % 2;

    for (let b = 0; b < bulbCount; b++) {
      const bulbAngle = (b / bulbCount) * TWO_PI;
      const bx = center + Math.cos(bulbAngle) * bulbRingRadius;
      const by = center + Math.sin(bulbAngle) * bulbRingRadius;
      const isLit = (b + twinklePhase) % 2 === 0;

      wheelCtx.save();
      wheelCtx.beginPath();
      wheelCtx.arc(bx, by, Math.max(3.2, rimThickness * 0.25), 0, TWO_PI);
      if (isLit) {
        wheelCtx.shadowColor = "rgba(255, 251, 235, 0.95)";
        wheelCtx.shadowBlur = 8;
        wheelCtx.fillStyle = "#FFFBEB";
      } else {
        wheelCtx.fillStyle = "#FDE68A";
      }
      wheelCtx.fill();
      wheelCtx.restore();
    }

    // 3. Vẽ từng ô (slice) đều nhau tương ứng với danh sách hiện tại
    const count = activeItems.length;
    const sliceAngle = TWO_PI / count;

    for (let i = 0; i < count; i++) {
      const startAngle = state.currentRotation + i * sliceAngle;
      const endAngle = startAngle + sliceAngle;
      const sliceColor = getSliceColor(i, count);

      // Vẽ hình quạt của ô
      wheelCtx.beginPath();
      wheelCtx.moveTo(center, center);
      wheelCtx.arc(center, center, wheelRadius, startAngle, endAngle);
      wheelCtx.closePath();
      wheelCtx.fillStyle = sliceColor;
      wheelCtx.fill();

      // Đường phân cách trắng sắc nét giữa các ô
      wheelCtx.lineWidth = count > 16 ? 1.5 : 2.5;
      wheelCtx.strokeStyle = "#FFFFFF";
      wheelCtx.stroke();

      // Vẽ hình ảnh bo tròn ở phần rìa ngoài của rẻ quạt (nếu ảnh đã tải thành công)
      // hoặc hiển thị tên ô dạng chữ dọc theo bán kính như mặc định (fallback khi không có ảnh)
      const midAngle = startAngle + sliceAngle / 2;
      const loadedImage = imageManager.getLoaded(activeItems[i].image);

      // Tính toán kích thước ảnh tròn vừa vặn với độ rộng rẻ quạt ở vị trí rìa ngoài
      const imgDist = wheelRadius * 0.72;
      const chordAtImg = count === 1 ? wheelRadius * 0.7 : 2 * imgDist * Math.sin(sliceAngle / 2);
      const imgRadius = Math.min(chordAtImg * 0.41, wheelRadius * 0.165);

      if (loadedImage && loadedImage.img && imgRadius >= 12) {
        wheelCtx.save();
        wheelCtx.translate(center, center);
        // Xoay theo góc của rẻ quạt sao cho đỉnh ảnh hướng ra vành ngoài (đứng thẳng khi ở kim 12 giờ)
        wheelCtx.rotate(midAngle + Math.PI / 2);

        const img = loadedImage.img;
        const imgCenterY = -imgDist;

        // Cắt ảnh vuông ở chính giữa (object-fit: cover) để ảnh không bị méo khi vẽ vào khung tròn
        const natW = img.naturalWidth;
        const natH = img.naturalHeight;
        const cropSize = Math.min(natW, natH);
        const srcX = (natW - cropSize) / 2;
        const srcY = (natH - cropSize) / 2;

        // Đổ bóng nhẹ phía sau khung ảnh tròn
        wheelCtx.save();
        wheelCtx.beginPath();
        wheelCtx.arc(0, imgCenterY, imgRadius, 0, TWO_PI);
        wheelCtx.shadowColor = "rgba(15, 23, 42, 0.32)";
        wheelCtx.shadowBlur = 6;
        wheelCtx.shadowOffsetY = 2;
        wheelCtx.fillStyle = "#FFFFFF";
        wheelCtx.fill();
        wheelCtx.restore();

        // Cắt bo tròn (clip) và vẽ ảnh vào trong khung tròn
        wheelCtx.save();
        wheelCtx.beginPath();
        wheelCtx.arc(0, imgCenterY, imgRadius, 0, TWO_PI);
        wheelCtx.closePath();
        wheelCtx.clip();
        wheelCtx.drawImage(
          img,
          srcX,
          srcY,
          cropSize,
          cropSize,
          -imgRadius,
          imgCenterY - imgRadius,
          imgRadius * 2,
          imgRadius * 2
        );
        wheelCtx.restore();

        // Vẽ viền trắng mảnh sắc nét bao quanh ảnh tròn
        wheelCtx.beginPath();
        wheelCtx.arc(0, imgCenterY, imgRadius, 0, TWO_PI);
        wheelCtx.lineWidth = Math.max(2, size * 0.0055);
        wheelCtx.strokeStyle = "#FFFFFF";
        wheelCtx.stroke();

        // Vẽ nhãn tên ô / số thứ tự đồng nhất 100% màu trắng (#ffffff) kèm viền mảnh & bóng mềm
        const labelY = -(imgDist - imgRadius - Math.max(12, size * 0.032));
        const chordAtLabel = count === 1 ? wheelRadius * 0.6 : 2 * Math.abs(labelY) * Math.sin(sliceAngle / 2);
        const compactFontSize = Math.max(10, Math.min(16, Math.round(size * 0.03)));

        wheelCtx.font = `700 ${compactFontSize}px 'Open Sans', sans-serif`;
        wheelCtx.textAlign = "center";
        wheelCtx.textBaseline = "middle";
        wheelCtx.lineJoin = "round";

        const fittedCompactLabel = fitTextInSlice(wheelCtx, activeItems[i].label, Math.max(28, chordAtLabel * 0.94));
        wheelCtx.fillStyle = "#ffffff";
        wheelCtx.shadowColor = "rgba(0, 0, 0, 0.45)";
        wheelCtx.shadowBlur = 4;
        wheelCtx.shadowOffsetX = 0;
        wheelCtx.shadowOffsetY = 1;
        wheelCtx.strokeStyle = "rgba(0, 0, 0, 0.25)";
        wheelCtx.lineWidth = 2;
        wheelCtx.strokeText(fittedCompactLabel, 0, labelY);
        wheelCtx.fillText(fittedCompactLabel, 0, labelY);
        wheelCtx.shadowColor = "transparent";
        wheelCtx.restore();
      } else {
        // Fallback khi chưa có ảnh hoặc ảnh tải lỗi: hiển thị tên ô đồng nhất 100% màu trắng (#ffffff)
        wheelCtx.save();
        wheelCtx.translate(center, center);
        wheelCtx.rotate(midAngle);

        const baseFontSize = count <= 6 ? size * 0.05 : count <= 10 ? size * 0.042 : count <= 16 ? size * 0.034 : size * 0.026;
        const fontSize = Math.max(11, Math.min(25, Math.round(baseFontSize)));

        wheelCtx.font = `700 ${fontSize}px 'Open Sans', sans-serif`;
        wheelCtx.textAlign = "right";
        wheelCtx.textBaseline = "middle";
        wheelCtx.lineJoin = "round";

        const textPaddingRight = wheelRadius - Math.max(14, size * 0.042);
        const maxTextWidth = wheelRadius * 0.58;
        const fittedLabel = fitTextInSlice(wheelCtx, activeItems[i].label, maxTextWidth);

        wheelCtx.fillStyle = "#ffffff";
        wheelCtx.shadowColor = "rgba(0, 0, 0, 0.45)";
        wheelCtx.shadowBlur = 4;
        wheelCtx.shadowOffsetX = 0;
        wheelCtx.shadowOffsetY = 1;
        wheelCtx.strokeStyle = "rgba(0, 0, 0, 0.25)";
        wheelCtx.lineWidth = 2;
        wheelCtx.strokeText(fittedLabel, textPaddingRight, 0);
        wheelCtx.fillText(fittedLabel, textPaddingRight, 0);
        wheelCtx.shadowColor = "transparent";
        wheelCtx.restore();
      }
    }

    // 4. Vẽ các chốt ngọc trai viền vàng tại ranh giới mỗi ô trên vành trong
    for (let i = 0; i < count; i++) {
      const pegAngle = state.currentRotation + i * sliceAngle;
      const px = center + Math.cos(pegAngle) * (wheelRadius - 2);
      const py = center + Math.sin(pegAngle) * (wheelRadius - 2);

      wheelCtx.beginPath();
      wheelCtx.arc(px, py, Math.max(3.2, size * 0.0095), 0, TWO_PI);
      wheelCtx.fillStyle = "#FFFBEB";
      wheelCtx.fill();
      wheelCtx.lineWidth = 1.6;
      wheelCtx.strokeStyle = "#B45309";
      wheelCtx.stroke();
    }

    // 5. Vòng sáng ánh ngọc trai vàng nhẹ ở tâm vòng quay (phía sau nút QUAY)
    wheelCtx.beginPath();
    wheelCtx.arc(center, center, Math.max(38, size * 0.105), 0, TWO_PI);
    wheelCtx.fillStyle = "rgba(255, 251, 235, 0.94)";
    wheelCtx.fill();
    wheelCtx.lineWidth = 2;
    wheelCtx.strokeStyle = "rgba(245, 158, 11, 0.55)";
    wheelCtx.stroke();
  }

  /* ==========================================================================
     8. HIỆU ỨNG QUAY MƯỢT MÀ (GIẢM TỐC DẦN + KIM NẢY + TIẾNG TICK-TOCK)
     ========================================================================== */
  let pointerTickTimer = null;

  /** Tạo hiệu ứng kim chỉ định rung nhẹ mỗi khi đi qua ranh giới giữa hai ô */
  function triggerPointerTick(speedRatio) {
    soundManager.playTick(speedRatio);
    dom.wheelPointer.classList.add("is-ticking");
    clearTimeout(pointerTickTimer);
    pointerTickTimer = setTimeout(() => {
      dom.wheelPointer.classList.remove("is-ticking");
    }, 65);
  }

  /** Bắt đầu một lượt quay mới */
  function startSpin() {
    const activeItems = getActiveItems();
    if (state.isSpinning || activeItems.length === 0) return;

    // Kích hoạt AudioContext và đưa đàn hạc về nốt C5 bắt đầu chuỗi lướt dây mới
    soundManager.ensureContext();
    soundManager.resetHarpSequence();

    state.isSpinning = true;
    setSpinButtonsDisabled(true);

    const count = activeItems.length;
    const sliceAngle = TWO_PI / count;

    // Chọn số vòng quay ngẫu nhiên (5 đến 8 vòng đầy đủ) + góc dừng ngẫu nhiên
    const extraSpins = 5 + Math.floor(Math.random() * 4);
    let randomOffset = Math.random() * TWO_PI;

    // Tránh việc kim dừng sát vạch phân chia giữa 2 ô (giữ cách mép ít nhất 10% độ rộng ô)
    const testTargetRotation = state.currentRotation + extraSpins * TWO_PI + randomOffset;
    const relFinal = (((POINTER_ANGLE - testTargetRotation) % TWO_PI) + TWO_PI) % TWO_PI;
    const posInSlice = (relFinal % sliceAngle) / sliceAngle;
    if (posInSlice < 0.1) {
      randomOffset -= sliceAngle * 0.14;
    } else if (posInSlice > 0.9) {
      randomOffset += sliceAngle * 0.14;
    }

    const startRotation = state.currentRotation;
    const totalDelta = extraSpins * TWO_PI + randomOffset;
    const duration = 4700 + Math.random() * 700; // 4.7s – 5.4s
    const startTime = performance.now();

    // Theo dõi bước góc dưới kim để phát tiếng tick-tock đúng lúc đi qua vạch ô
    // (Nếu chỉ còn 1 ô duy nhất, tạo 8 nhịp tick mỗi vòng cho vui tai)
    const tickAngleUnit = count === 1 ? TWO_PI / 8 : sliceAngle;
    let lastTickStep = Math.floor((startRotation - POINTER_ANGLE) / tickAngleUnit);

    function animateFrame(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Hàm giảm tốc Quartic Ease-Out: quay nhanh lúc đầu, chậm dần mượt mà về cuối
      const eased = 1 - Math.pow(1 - progress, 4);
      state.currentRotation = startRotation + totalDelta * eased;

      // Phát tiếng tick mỗi khi vượt qua một vạch chia ô
      const currentTickStep = Math.floor((state.currentRotation - POINTER_ANGLE) / tickAngleUnit);
      if (currentTickStep !== lastTickStep) {
        const speedRatio = 1 - progress;
        triggerPointerTick(speedRatio);
        lastTickStep = currentTickStep;
      }

      drawWheel();

      if (progress < 1) {
        requestAnimationFrame(animateFrame);
      } else {
        // Chuẩn hóa góc cuối về khoảng [0, 2π)
        state.currentRotation = ((state.currentRotation % TWO_PI) + TWO_PI) % TWO_PI;
        drawWheel();

        // Xác định ô trúng thưởng chính xác theo kim ở vị trí 12 giờ
        const winIndex = getSliceIndexAtPointer(state.currentRotation, count);
        const winningItem = activeItems[winIndex];
        const winningColor = getSliceColor(winIndex, count);

        soundManager.playStopChime();

        // Chờ 380ms để người chơi nhìn rõ ô kim vừa dừng trước khi bật Modal
        setTimeout(() => {
          state.isSpinning = false;
          setSpinButtonsDisabled(false);
          openAnswerModal(winningItem, winningColor);
        }, 380);
      }
    }

    requestAnimationFrame(animateFrame);
  }

  function setSpinButtonsDisabled(disabled) {
    dom.centerSpinBtn.disabled = disabled;
    dom.mainSpinBtn.disabled = disabled;
    dom.mainSpinBtnText.textContent = disabled ? "ĐANG QUAY..." : "NHẬN PHƯỚC NGAY";
  }

  /* ==========================================================================
     9. MODAL NHẬP CÂU TRẢ LỜI & LOGIC ĐỐI CHIẾU KẾT QUẢ
     ========================================================================== */

  /** Mở hộp thoại chúc mừng trúng ô & yêu cầu nhập câu trả lời */
  function openAnswerModal(item, sliceColor) {
    if (!item) return;

    state.currentWinningItem = item;
    state.currentWinningColor = sliceColor;
    state.turnCompleted = false;

    // Cập nhật tên ô duy nhất trên huy hiệu điểm nhấn của Popup
    dom.modalSlotName.textContent = item.label;

    // Hiển thị hình ảnh gợi ý rõ nét của ô trúng thưởng (tự ẩn nếu không có ảnh hoặc lỗi)
    updateModalSliceImage(item);

    // Đặt lại trạng thái form & thông báo
    dom.playerAnswerInput.value = "";
    dom.playerAnswerInput.disabled = false;
    dom.playerAnswerInput.classList.remove("is-shake");
    dom.checkAnswerBtn.disabled = false;

    dom.feedbackBox.classList.add("hidden");
    dom.feedbackBox.classList.remove("is-correct", "is-wrong");
    dom.feedbackIcon.classList.remove("hidden");
    dom.feedbackMessage.classList.remove("hidden");
    dom.revealAnswerBox.classList.add("hidden");
    dom.extraWordsNote.classList.add("hidden");
    dom.wrongActions.classList.add("hidden");
    dom.showSampleAnswerBtn.classList.remove("hidden");
    dom.postResultActions.classList.add("hidden");

    // Hiển thị Modal và tự động đặt con trỏ vào ô nhập đáp án
    dom.answerModal.classList.remove("hidden");
    setTimeout(() => {
      dom.playerAnswerInput.focus();
    }, 60);
  }

  /** Hiển thị hoặc ẩn ảnh gợi ý của ô trong Popup (chống lỗi khi ảnh không tồn tại) */
  function updateModalSliceImage(item) {
    dom.modalImageWrap.classList.add("hidden");
    dom.modalSliceImage.removeAttribute("src");

    const rawImage = String(item.image || "").trim();
    if (!rawImage) return;

    const currentItemId = item.id;
    const cached = imageManager.getLoaded(rawImage);

    const showResolvedImage = (resolvedSrc) => {
      // Đảm bảo người dùng vẫn đang mở đúng ô này
      if (!state.currentWinningItem || state.currentWinningItem.id !== currentItemId) return;
      dom.modalSliceImage.alt = `Hình ảnh gợi ý cho ${item.label}`;
      dom.modalSliceImage.src = resolvedSrc;
      dom.modalImageWrap.classList.remove("hidden");
    };

    if (cached && cached.resolvedSrc) {
      showResolvedImage(cached.resolvedSrc);
    } else {
      imageManager.preload(rawImage).then((entry) => {
        if (entry && entry.status === "loaded" && entry.resolvedSrc) {
          showResolvedImage(entry.resolvedSrc);
        }
      });
    }
  }

  /** Đóng Popup 1 (Modal nhập giáo huấn) */
  function closeAnswerModal() {
    dom.answerModal.classList.add("hidden");
    dom.modalImageWrap.classList.add("hidden");
    state.currentWinningItem = null;
  }

  /** Mở Popup 2 (Modal Chúc Mừng riêng biệt khi trả lời đúng) */
  function openCongratsModal() {
    // Đóng hẳn Popup 1 nhưng vẫn giữ state.currentWinningItem để xử lý nút xóa ô cho lượt sau
    dom.answerModal.classList.add("hidden");
    dom.modalImageWrap.classList.add("hidden");
    dom.congratsModal.classList.remove("hidden");
  }

  /** Đóng Popup 2 (Modal Chúc Mừng) */
  function closeCongratsModal() {
    dom.congratsModal.classList.add("hidden");
    state.currentWinningItem = null;
  }

  /** Xử lý khi người chơi nhấn "Kiểm tra kết quả" hoặc phím Enter */
  function handleCheckAnswer(event) {
    event.preventDefault();
    if (!state.currentWinningItem || state.turnCompleted) return;

    const rawInput = dom.playerAnswerInput.value;
    const normalizedUser = normalizeAnswer(rawInput);

    // Nếu người chơi chưa nhập nội dung
    if (!normalizedUser) {
      dom.playerAnswerInput.classList.remove("is-shake");
      void dom.playerAnswerInput.offsetWidth; // Trigger reflow để chạy lại animation rung
      dom.playerAnswerInput.classList.add("is-shake");
      dom.playerAnswerInput.focus();
      return;
    }

    const expectedRaw = state.currentWinningItem.answer;
    const normalizedExpected = normalizeAnswer(expectedRaw);

    if (normalizedUser === normalizedExpected) {
      // === TRƯỜNG HỢP TRẢ LỜI ĐÚNG: Đóng hẳn Popup 1 và mở Popup 2 (Chúc Mừng riêng biệt) ===
      state.turnCompleted = true;
      state.correctCount += 1;

      updatePlayStatsUI();

      // Đóng Popup 1 và hiển thị Popup 2 ở chính giữa màn hình
      openCongratsModal();

      // Chạy hiệu ứng pháo giấy & âm thanh chúc mừng
      confetti.burst();
      soundManager.playWin();
    } else {
      // === TRƯỜNG HỢP TRẢ LỜI SAI (rút gọn tối giản, không icon, không dòng phụ) ===
      dom.feedbackBox.className = "feedback-box is-wrong";
      dom.feedbackIcon.classList.add("hidden");
      dom.feedbackTitle.textContent = "Chưa chính xác, hãy thử lại!";
      dom.feedbackMessage.textContent = "";
      dom.feedbackMessage.classList.add("hidden");

      // Ẩn khung đối chiếu cũ (nếu có) và hiển thị lại 2 nút "Nhập lại" & "Kiểm tra lỗi"
      dom.revealAnswerBox.classList.add("hidden");
      dom.extraWordsNote.classList.add("hidden");
      dom.wrongActions.classList.remove("hidden");
      dom.showSampleAnswerBtn.classList.remove("hidden");
      dom.postResultActions.classList.add("hidden");

      // Hiệu ứng rung nhẹ ô nhập liệu + âm thanh báo nhẹ
      dom.playerAnswerInput.classList.remove("is-shake");
      void dom.playerAnswerInput.offsetWidth;
      dom.playerAnswerInput.classList.add("is-shake");
      dom.playerAnswerInput.select();

      soundManager.playWrong();
    }
  }

  /**
   * Thuật toán so sánh theo từng từ bằng LCS (Longest Common Subsequence — Chuỗi con chung dài nhất).
   * - Tách câu đáp án mẫu và câu người chơi nhập thành từng từ (đã chuẩn hóa NFC, viết thường, bỏ dấu câu).
   * - Tìm chính xác những từ đã khớp đúng thứ tự trong bài làm của người chơi.
   * - Hiển thị toàn bộ đáp án mẫu, tô nền đỏ nhạt + chữ đỏ đậm + gạch chân đỏ các từ thiếu/sai.
   */
  function renderWordDiffLCS(expectedRaw, userRaw) {
    // 1. Tách đáp án mẫu thành mảng token (giữ nguyên dấu câu/chữ hoa gốc để hiển thị đẹp)
    const rawTokens = String(expectedRaw || "").trim().split(/\s+/).filter(Boolean);
    const sampleTokens = rawTokens.map((raw) => {
      // Tách dấu câu đầu/cuối ra khỏi phần chữ chính để gạch chân đỏ ôm gọn chữ (tương thích 100% Safari iOS)
      const match = raw.match(TOKEN_PUNCT_REGEX);
      const leading = match ? match[1] : "";
      const core = match && match[2] ? match[2] : raw;
      const trailing = match ? match[3] : "";
      return {
        raw,
        leading,
        core,
        trailing,
        norm: normalizeAnswer(raw),
      };
    });

    // 2. Chuẩn hóa & tách câu người chơi nhập thành mảng từng từ
    const userNormStr = normalizeAnswer(userRaw);
    const userWords = userNormStr ? userNormStr.split(" ") : [];

    // 3. Quy hoạch động tìm LCS giữa sampleTokens (m) và userWords (n)
    const m = sampleTokens.length;
    const n = userWords.length;
    const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));

    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        if (sampleTokens[i].norm && sampleTokens[i].norm === userWords[j]) {
          dp[i][j] = dp[i + 1][j + 1] + 1;
        } else {
          dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
        }
      }
    }

    // 4. Truy vết LCS để đánh dấu từng từ khớp đúng thứ tự ở cả 2 phía
    const sampleMatched = new Array(m).fill(false);
    const userMatched = new Array(n).fill(false);
    let i = 0;
    let j = 0;
    while (i < m && j < n) {
      if (sampleTokens[i].norm && sampleTokens[i].norm === userWords[j]) {
        sampleMatched[i] = true;
        userMatched[j] = true;
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        i++;
      } else {
        j++;
      }
    }

    // 5. Render toàn bộ câu đáp án mẫu với màu xanh cho từ đúng và tô đỏ nổi bật cho từ thiếu/sai
    const frag = document.createDocumentFragment();
    let missedCount = 0;

    sampleTokens.forEach((tok, idx) => {
      if (idx > 0) {
        frag.appendChild(document.createTextNode(" "));
      }

      if (!tok.norm) {
        // Token chỉ gồm dấu câu
        frag.appendChild(document.createTextNode(tok.raw));
      } else if (sampleMatched[idx]) {
        const okSpan = document.createElement("span");
        okSpan.className = "diff-word-ok";
        okSpan.textContent = tok.raw;
        frag.appendChild(okSpan);
      } else {
        missedCount += 1;
        if (tok.leading) frag.appendChild(document.createTextNode(tok.leading));
        const missSpan = document.createElement("span");
        missSpan.className = "diff-word-miss";
        missSpan.textContent = tok.core;
        frag.appendChild(missSpan);
        if (tok.trailing) frag.appendChild(document.createTextNode(tok.trailing));
      }
    });

    dom.revealedAnswerText.innerHTML = "";
    dom.revealedAnswerText.appendChild(frag);

    // 6. Xử lý trường hợp người chơi đã gõ đủ mọi từ của đáp án mẫu nhưng có gõ THỪA từ lạ
    const extraWords = userWords.filter((_, idx) => !userMatched[idx]);
    if (missedCount === 0 && extraWords.length > 0) {
      dom.extraWordsNote.innerHTML = "";
      dom.extraWordsNote.appendChild(document.createTextNode("Bạn đã nhập thừa từ: "));
      extraWords.forEach((w, idx) => {
        if (idx > 0) dom.extraWordsNote.appendChild(document.createTextNode(" "));
        const span = document.createElement("span");
        span.className = "diff-word-miss";
        span.textContent = w;
        dom.extraWordsNote.appendChild(span);
      });
      dom.extraWordsNote.classList.remove("hidden");
    } else {
      dom.extraWordsNote.classList.add("hidden");
    }
  }

  /** Xử lý khi người chơi bấm nút "Kiểm tra lỗi" */
  function handleShowSampleAnswer() {
    if (!state.currentWinningItem) return;

    renderWordDiffLCS(state.currentWinningItem.answer, dom.playerAnswerInput.value);
    dom.revealAnswerBox.classList.remove("hidden");
    dom.showSampleAnswerBtn.classList.add("hidden");
    dom.postResultActions.classList.remove("hidden");
  }

  /* ==========================================================================
     10A. KHU VỰC CÀI ĐẶT GIAO DIỆN & THƯƠNG HIỆU (TIÊU ĐỀ, MÔ TẢ, AVATAR)
     ========================================================================== */

  /** Đồng bộ Tiêu đề, Mô tả và Avatar lên Header, thẻ <title> và khung xem trước Cài đặt */
  function applyBrandingToUI() {
    const title = state.branding.title || DEFAULT_BRANDING.title;
    const subtitle = state.branding.subtitle || "";
    const avatarSrc = String(state.branding.avatar || "").trim();

    // Cập nhật tiêu đề Header & tiêu đề tab trình duyệt (<title>)
    dom.brandTitle.textContent = title;
    document.title = title;

    // Cập nhật mô tả phụ trên Header
    dom.brandSubtitle.textContent = subtitle;
    dom.brandSubtitle.classList.toggle("hidden", !subtitle);

    // Đồng bộ giá trị vào các ô nhập trong phần Cài đặt
    if (document.activeElement !== dom.brandTitleInput) {
      dom.brandTitleInput.value = title;
    }
    if (document.activeElement !== dom.brandSubtitleInput) {
      dom.brandSubtitleInput.value = subtitle;
    }
    if (document.activeElement !== dom.brandAvatarPathInput) {
      if (avatarSrc.startsWith("data:")) {
        dom.brandAvatarPathInput.value = "";
        dom.brandAvatarPathInput.placeholder = "Đã tải ảnh Avatar từ máy tính";
      } else {
        dom.brandAvatarPathInput.value = avatarSrc;
        dom.brandAvatarPathInput.placeholder = DEFAULT_BRANDING.avatar;
      }
    }

    // Cập nhật ảnh Avatar ở Header & khung xem trước (tự fallback sang biểu tượng vương miện vàng nếu lỗi)
    updateAvatarVisual(avatarSrc);
  }

  /** Tải và hiển thị Avatar (hoặc biểu tượng vương miện vàng mặc định nếu không có/lỗi) */
  function updateAvatarVisual(rawAvatarSrc) {
    const showFallback = () => {
      dom.headerAvatarImg.classList.add("hidden");
      dom.headerAvatarFallback.classList.remove("hidden");
      dom.settingsAvatarPreviewImg.classList.add("hidden");
      dom.settingsAvatarFallback.classList.remove("hidden");
    };

    const showImage = (resolvedUrl) => {
      dom.headerAvatarImg.src = resolvedUrl;
      dom.headerAvatarImg.classList.remove("hidden");
      dom.headerAvatarFallback.classList.add("hidden");

      dom.settingsAvatarPreviewImg.src = resolvedUrl;
      dom.settingsAvatarPreviewImg.classList.remove("hidden");
      dom.settingsAvatarFallback.classList.add("hidden");
    };

    const trimmed = String(rawAvatarSrc || "").trim();
    if (!trimmed) {
      showFallback();
      return;
    }

    const cached = imageManager.getLoaded(trimmed);
    if (cached && cached.resolvedSrc) {
      showImage(cached.resolvedSrc);
      return;
    }

    showFallback();
    imageManager.preload(trimmed).then((entry) => {
      if (String(state.branding.avatar || "").trim() !== trimmed) return;
      if (entry && entry.status === "loaded" && entry.resolvedSrc) {
        showImage(entry.resolvedSrc);
      } else {
        showFallback();
      }
    });
  }

  /** Lưu cấu hình Tiêu đề, Mô tả và Avatar vào localStorage */
  function handleSaveBranding() {
    const newTitle = dom.brandTitleInput.value.trim() || DEFAULT_BRANDING.title;
    const newSubtitle = dom.brandSubtitleInput.value.trim();
    const typedAvatarPath = dom.brandAvatarPathInput.value.trim();

    state.branding.title = newTitle;
    state.branding.subtitle = newSubtitle;
    if (typedAvatarPath) {
      state.branding.avatar = typedAvatarPath;
    }

    saveBrandingToStorage();
    applyBrandingToUI();
    showToast("Đã lưu Giao diện & Thương hiệu vào trình duyệt!", "success");
  }

  /** Khôi phục Tiêu đề, Mô tả và Avatar mặc định */
  function handleResetBranding() {
    state.branding = { ...DEFAULT_BRANDING };
    dom.brandTitleInput.value = state.branding.title;
    dom.brandSubtitleInput.value = state.branding.subtitle;
    dom.brandAvatarPathInput.value = state.branding.avatar;
    dom.brandAvatarPathInput.placeholder = DEFAULT_BRANDING.avatar;

    saveBrandingToStorage();
    applyBrandingToUI();
    showToast("Đã khôi phục Giao diện & Thương hiệu mặc định!", "success");
  }

  /* ==========================================================================
     10B. KHU VỰC CÀI ĐẶT ĐÁP ÁN MẪU (GIÁO VIÊN / NGƯỜI TẠO)
     ========================================================================== */

  /** Render danh sách các dòng nhập [Tên ô] và [Đáp án mẫu] */
  function renderSettingsEditor() {
    dom.itemsEditorList.innerHTML = "";

    if (state.draftItems.length === 0) {
      const emptyNote = document.createElement("div");
      emptyNote.style.textAlign = "center";
      emptyNote.style.padding = "24px";
      emptyNote.style.color = "#64748b";
      emptyNote.textContent = 'Chưa có ô nào. Hãy bấm "Thêm ô mới" để bắt đầu!';
      dom.itemsEditorList.appendChild(emptyNote);
      return;
    }

    state.draftItems.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "editor-row";
      row.dataset.id = item.id;

      // Số thứ tự có màu đồng bộ với màu ô trên vòng quay
      const badge = document.createElement("span");
      badge.className = "row-index-badge";
      const badgeColor = getSliceColor(index, state.draftItems.length);
      badge.style.background = badgeColor;
      badge.style.color = "#ffffff";
      badge.style.textShadow = "0 1px 3px rgba(0, 0, 0, 0.4)";
      badge.textContent = String(index + 1);

      // Cột 1: Tên ô / Con số trên vòng quay
      const labelField = document.createElement("div");
      labelField.className = "editor-field";

      const mobileLabel1 = document.createElement("span");
      mobileLabel1.className = "mobile-field-label";
      mobileLabel1.textContent = "Tên ô / Con số trên vòng quay";

      const labelInput = document.createElement("input");
      labelInput.type = "text";
      labelInput.className = "editor-input input-label";
      labelInput.placeholder = `Ví dụ: Số ${index + 1}`;
      labelInput.value = item.label;
      labelInput.addEventListener("input", (e) => {
        item.label = e.target.value;
        row.classList.remove("is-invalid");
        setUnsavedChanges(true);
      });

      labelField.appendChild(mobileLabel1);
      labelField.appendChild(labelInput);

      // Cột 2: Hình ảnh minh họa (xem trước + ô nhập đường dẫn + nút chọn tệp từ máy tính)
      const imageField = document.createElement("div");
      imageField.className = "editor-field";

      const mobileLabelImg = document.createElement("span");
      mobileLabelImg.className = "mobile-field-label";
      mobileLabelImg.textContent = "Hình ảnh minh họa";

      const imageEditorBox = document.createElement("div");
      imageEditorBox.className = "image-editor-box";

      // Ô xem trước hình ảnh thu nhỏ
      const thumbBox = document.createElement("div");
      thumbBox.className = "image-thumb-box";
      thumbBox.title = "Ảnh xem trước của ô";

      const updateThumbPreview = (imgSrc) => {
        thumbBox.innerHTML = "";
        const trimmed = String(imgSrc || "").trim();
        if (!trimmed) {
          thumbBox.textContent = "🖼️";
          return;
        }
        const loaded = imageManager.getLoaded(trimmed);
        const renderImgEl = (resolvedUrl) => {
          thumbBox.innerHTML = "";
          const previewImg = document.createElement("img");
          previewImg.className = "image-thumb-img";
          previewImg.alt = item.label;
          previewImg.src = resolvedUrl;
          previewImg.onerror = () => {
            thumbBox.innerHTML = "🖼️";
          };
          thumbBox.appendChild(previewImg);
        };

        if (loaded && loaded.resolvedSrc) {
          renderImgEl(loaded.resolvedSrc);
        } else {
          thumbBox.textContent = "⏳";
          imageManager.preload(trimmed).then((entry) => {
            if ((item.image || "").trim() !== trimmed) return;
            if (entry.status === "loaded" && entry.resolvedSrc) {
              renderImgEl(entry.resolvedSrc);
            } else {
              thumbBox.innerHTML = "🖼️";
            }
          });
        }
      };

      const imageControlsCol = document.createElement("div");
      imageControlsCol.className = "image-controls-col";

      const imagePathInput = document.createElement("input");
      imagePathInput.type = "text";
      imagePathInput.className = "editor-input input-image-path";
      imagePathInput.placeholder = `images/${index + 1}.png`;
      const isUploadedDataUrl = typeof item.image === "string" && item.image.startsWith("data:");
      imagePathInput.value = isUploadedDataUrl ? "" : (item.image || "");
      if (isUploadedDataUrl) {
        imagePathInput.placeholder = "Đã chọn ảnh từ máy tính";
      }

      let previewDebounce = null;
      imagePathInput.addEventListener("input", (e) => {
        item.image = e.target.value.trim();
        imagePathInput.placeholder = `images/${index + 1}.png`;
        setUnsavedChanges(true);
        clearImgBtn.classList.toggle("hidden", !item.image);
        clearTimeout(previewDebounce);
        previewDebounce = setTimeout(() => updateThumbPreview(item.image), 260);
      });

      const imageBtnRow = document.createElement("div");
      imageBtnRow.className = "image-btn-row";

      // Nút chọn ảnh trực tiếp từ máy tính (FileReader)
      const fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = "image/*";
      fileInput.className = "sr-only";

      const uploadLabelBtn = document.createElement("button");
      uploadLabelBtn.type = "button";
      uploadLabelBtn.className = "btn-upload-img";
      uploadLabelBtn.textContent = "Chọn ảnh";
      uploadLabelBtn.title = "Chọn tệp ảnh từ máy tính (.png, .jpg, .webp...)";
      uploadLabelBtn.addEventListener("click", () => fileInput.click());

      const clearImgBtn = document.createElement("button");
      clearImgBtn.type = "button";
      clearImgBtn.className = "btn-clear-img" + (item.image ? "" : " hidden");
      clearImgBtn.textContent = "Bỏ ảnh";
      clearImgBtn.title = "Xóa đường dẫn ảnh của ô này";
      clearImgBtn.addEventListener("click", () => {
        item.image = "";
        imagePathInput.value = "";
        imagePathInput.placeholder = `images/${index + 1}.png`;
        clearImgBtn.classList.add("hidden");
        updateThumbPreview("");
        setUnsavedChanges(true);
      });

      fileInput.addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const dataUrl = await imageManager.readLocalFile(file);
          item.image = dataUrl;
          imagePathInput.value = "";
          imagePathInput.placeholder = `Đã chọn: ${file.name}`;
          clearImgBtn.classList.remove("hidden");
          await imageManager.preload(dataUrl);
          updateThumbPreview(dataUrl);
          setUnsavedChanges(true);
          showToast(`Đã nạp ảnh "${file.name}" cho ${item.label || "ô " + (index + 1)}. Nhớ bấm "Cập nhật vòng quay"!`, "info");
        } catch (_) {
          showToast("Không thể đọc tệp ảnh vừa chọn. Vui lòng thử ảnh khác!", "error");
        } finally {
          fileInput.value = "";
        }
      });

      imageBtnRow.appendChild(uploadLabelBtn);
      imageBtnRow.appendChild(clearImgBtn);
      imageBtnRow.appendChild(fileInput);

      imageControlsCol.appendChild(imagePathInput);
      imageControlsCol.appendChild(imageBtnRow);

      imageEditorBox.appendChild(thumbBox);
      imageEditorBox.appendChild(imageControlsCol);

      imageField.appendChild(mobileLabelImg);
      imageField.appendChild(imageEditorBox);
      updateThumbPreview(item.image);

      // Cột 3: Đáp án mẫu tương ứng (dùng textarea để dễ đọc/sửa các câu giáo huấn dài)
      const answerField = document.createElement("div");
      answerField.className = "editor-field";

      const mobileLabel2 = document.createElement("span");
      mobileLabel2.className = "mobile-field-label";
      mobileLabel2.textContent = "Đáp án mẫu tương ứng";

      const answerInput = document.createElement("textarea");
      answerInput.rows = 2;
      answerInput.className = "editor-input editor-textarea input-answer";
      answerInput.placeholder = "Nhập đáp án đúng...";
      answerInput.value = item.answer;
      answerInput.addEventListener("input", (e) => {
        item.answer = e.target.value;
        row.classList.remove("is-invalid");
        setUnsavedChanges(true);
      });

      answerField.appendChild(mobileLabel2);
      answerField.appendChild(answerInput);

      // Cột 3: Nút Xóa dòng
      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn-delete-row";
      deleteBtn.textContent = "Xóa";
      deleteBtn.title = `Xóa dòng ${index + 1}`;
      deleteBtn.addEventListener("click", () => {
        state.draftItems = state.draftItems.filter((entry) => entry.id !== item.id);
        setUnsavedChanges(true);
        renderSettingsEditor();
      });

      row.appendChild(badge);
      row.appendChild(labelField);
      row.appendChild(imageField);
      row.appendChild(answerField);
      row.appendChild(deleteBtn);

      dom.itemsEditorList.appendChild(row);
    });
  }

  /** Đánh dấu có thay đổi chưa nhấn "Cập nhật vòng quay" */
  function setUnsavedChanges(flag) {
    state.hasUnsavedChanges = flag;
    dom.unsavedIndicator.classList.toggle("hidden", !flag);
  }

  /** Thêm một dòng mới vào cuối danh sách cài đặt */
  function handleAddRow() {
    const nextNum = state.draftItems.length + 1;
    state.draftItems.push({
      id: generateId(),
      label: `Số ${nextNum}`,
      image: `images/${nextNum}.png`,
      answer: "",
    });
    setUnsavedChanges(true);
    renderSettingsEditor();

    // Cuộn tới dòng mới và focus vào ô nhập đáp án
    const rows = dom.itemsEditorList.querySelectorAll(".editor-row");
    const lastRow = rows[rows.length - 1];
    if (lastRow) {
      lastRow.scrollIntoView({ behavior: "smooth", block: "nearest" });
      const answerInput = lastRow.querySelector(".input-answer");
      if (answerInput) answerInput.focus();
    }
  }

  /** Đồng bộ dữ liệu từ bảng Cài đặt vào vòng quay và lưu vào localStorage */
  function handleUpdateWheel() {
    if (state.draftItems.length === 0) {
      showToast("Vui lòng thêm ít nhất 1 ô trước khi cập nhật vòng quay!", "warning");
      return;
    }

    // Kiểm tra hợp lệ tất cả các dòng (không để trống Tên ô hoặc Đáp án mẫu)
    let firstInvalidInput = null;
    const rowElements = dom.itemsEditorList.querySelectorAll(".editor-row");

    state.draftItems.forEach((item, idx) => {
      const rowEl = rowElements[idx];
      const labelOk = item.label.trim().length > 0;
      const answerOk = item.answer.trim().length > 0;

      if (!labelOk || !answerOk) {
        if (rowEl) {
          rowEl.classList.add("is-invalid");
          if (!firstInvalidInput) {
            firstInvalidInput = rowEl.querySelector(!labelOk ? ".input-label" : ".input-answer");
          }
        }
      }
    });

    if (firstInvalidInput) {
      firstInvalidInput.focus();
      showToast("Vui lòng điền đầy đủ Tên ô và Đáp án mẫu cho tất cả các dòng!", "error");
      return;
    }

    // Lưu dữ liệu đã làm sạch khoảng trắng thừa hai đầu (bao gồm cả đường dẫn/dữ liệu hình ảnh)
    state.allItems = state.draftItems.map((item) => ({
      id: item.id,
      label: item.label.trim(),
      image: String(item.image || "").trim(),
      answer: item.answer.trim(),
    }));
    state.draftItems = state.allItems.map((item) => ({ ...item }));

    // Hiển thị lại đầy đủ tất cả các ô vừa cập nhật lên vòng quay & đồng thời lưu luôn cấu hình thương hiệu
    state.removedIds = [];
    saveToStorage();
    saveBrandingToStorage();

    setUnsavedChanges(false);
    renderSettingsEditor();
    refreshPlayArea();

    // Tải trước toàn bộ hình ảnh mới cập nhật rồi vẽ lại vòng quay sắc nét
    imageManager.preloadAll(state.allItems).then(() => {
      if (dom.panelPlay.classList.contains("is-active")) {
        drawWheel();
      }
    });

    showToast(`Đã cập nhật & lưu ${state.allItems.length} ô vào vòng quay!`, "success");
  }

  /** Khôi phục bộ 13 Giáo huấn mặc định */
  function handleResetSampleData() {
    state.draftItems = DEFAULT_ITEMS.map((item) => ({ ...item }));
    state.allItems = DEFAULT_ITEMS.map((item) => ({ ...item }));
    state.removedIds = [];
    saveToStorage();
    setUnsavedChanges(false);
    renderSettingsEditor();
    refreshPlayArea();
    imageManager.preloadAll(state.allItems).then(() => drawWheel());
    showToast("Đã khôi phục bộ 13 Giáo huấn mặc định!", "success");
  }

  /* ==========================================================================
     11. MENU THU GỌN HEADER, CHUYỂN TAB & CHẾ ĐỘ TRÌNH CHIẾU
     ========================================================================== */

  /** Đóng hoặc mở thanh điều khiển 4 nút trên Header (an toàn nếu phần tử chưa tồn tại) */
  function setHeaderMenuOpen(isOpen) {
    if (!dom.headerControlDrawer || !dom.headerMenuToggleBtn) return;
    dom.headerControlDrawer.classList.toggle("is-open", isOpen);
    dom.headerControlDrawer.setAttribute("aria-hidden", String(!isOpen));
    dom.headerMenuToggleBtn.classList.toggle("is-open", isOpen);
    dom.headerMenuToggleBtn.setAttribute("aria-expanded", String(isOpen));
  }

  function toggleHeaderMenu() {
    if (!dom.headerControlDrawer) return;
    const currentlyOpen = dom.headerControlDrawer.classList.contains("is-open");
    setHeaderMenuOpen(!currentlyOpen);
  }

  /** Chuyển đổi giữa 2 khu vực: 'play' và 'settings' */
  function switchTab(tabName) {
    // Khi đang bật Chế độ Trình chiếu, luôn giữ ở Khu vực Chơi để tránh lộ đáp án
    if (state.isPresentationMode && tabName === "settings") {
      return;
    }

    const isPlay = tabName === "play";
    dom.tabPlay.classList.toggle("is-active", isPlay);
    dom.tabPlay.setAttribute("aria-selected", String(isPlay));
    dom.tabSettings.classList.toggle("is-active", !isPlay);
    dom.tabSettings.setAttribute("aria-selected", String(!isPlay));

    dom.panelPlay.classList.toggle("is-active", isPlay);
    dom.panelSettings.classList.toggle("is-active", !isPlay);

    // Tự động thu gọn thanh Menu sau khi chọn tab
    setHeaderMenuOpen(false);

    if (isPlay) {
      // Tính lại kích thước Canvas phòng trường hợp cửa sổ vừa đổi kích thước khi ở tab Cài đặt
      requestAnimationFrame(() => resizeWheelCanvas());
    }
  }

  /** Bật / Tắt Chế độ Trình chiếu (Ẩn hoàn toàn khu vực cài đặt đáp án mẫu) */
  function togglePresentationMode() {
    state.isPresentationMode = !state.isPresentationMode;
    document.body.classList.toggle("presentation-mode", state.isPresentationMode);
    dom.presentationToggleBtn.setAttribute("aria-pressed", String(state.isPresentationMode));

    if (state.isPresentationMode) {
      dom.presentationLabel.textContent = "Thoát trình chiếu";
      switchTab("play");
      showToast("Đã bật Chế độ Trình chiếu — Phần cài đặt & đáp án đã được ẩn!", "success");
    } else {
      dom.presentationLabel.textContent = "Trình chiếu";
      showToast("Đã thoát Chế độ Trình chiếu. Bạn có thể mở lại phần Cài đặt.", "info");
    }

    // Thu gọn thanh Menu ngay sau khi chuyển chế độ Trình chiếu
    setHeaderMenuOpen(false);

    // Vẽ lại vòng quay theo kích thước mới (lớn hơn khi trình chiếu)
    requestAnimationFrame(() => resizeWheelCanvas());
  }

  /** Bật / Tắt chế độ tạm che cột đáp án trong bảng Cài đặt */
  function toggleMaskAnswers() {
    state.isAnswersMasked = !state.isAnswersMasked;
    dom.itemsEditorList.classList.toggle("is-masked", state.isAnswersMasked);
    dom.maskAnswersBtn.setAttribute("aria-pressed", String(state.isAnswersMasked));
    dom.maskAnswersText.textContent = state.isAnswersMasked ? "Hiện đáp án" : "Che đáp án";
  }

  /** Bật / Tắt âm thanh Web Audio API */
  function toggleSound() {
    soundManager.enabled = !soundManager.enabled;
    dom.soundToggleBtn.setAttribute("aria-pressed", String(soundManager.enabled));
    dom.soundLabel.textContent = soundManager.enabled ? "Âm thanh" : "Tắt âm";
    if (soundManager.enabled) {
      soundManager.playTick(0.8);
    }
  }

  /** Khôi phục tất cả các ô đã bị ẩn khỏi vòng quay */
  function restoreAllRemovedSlices() {
    state.removedIds = [];
    saveToStorage();
    refreshPlayArea();
    showToast("Đã khôi phục tất cả các ô lên vòng quay!", "success");
  }

  /** Cập nhật trạng thái nút khôi phục (giữ nguyên biến đếm nội bộ của phiên chơi) */
  function updatePlayStatsUI() {
    const hasRemoved = state.removedIds.length > 0;
    if (dom.restoreBar) {
      dom.restoreBar.classList.toggle("hidden", !hasRemoved);
    }
  }

  /** Cập nhật toàn bộ giao diện Khu vực Chơi (vòng quay hoặc trạng thái hoàn thành) */
  function refreshPlayArea() {
    const activeItems = getActiveItems();
    updatePlayStatsUI();

    const isEmpty = activeItems.length === 0;
    dom.wheelEmptyState.classList.toggle("hidden", !isEmpty);
    dom.wheelContainer.classList.toggle("hidden", isEmpty);

    if (!isEmpty) {
      requestAnimationFrame(() => resizeWheelCanvas());
    }
  }

  /* ==========================================================================
     12. ĐĂNG KÝ SỰ KIỆN & KHỞI CHẠY ỨNG DỤNG
     ========================================================================== */
  function bindEvents() {
    // Bật/tắt thanh Menu điều khiển thu gọn & tự đóng khi bấm ra ngoài Header (kiểm tra an toàn null)
    if (dom.headerMenuToggleBtn && dom.headerControlDrawer) {
      dom.headerMenuToggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleHeaderMenu();
      });
      document.addEventListener("click", (e) => {
        if (
          dom.headerControlDrawer.classList.contains("is-open") &&
          dom.appHeader &&
          !dom.appHeader.contains(e.target)
        ) {
          setHeaderMenuOpen(false);
        }
      });
    }

    // Chuyển tab
    dom.tabPlay.addEventListener("click", () => switchTab("play"));
    dom.tabSettings.addEventListener("click", () => switchTab("settings"));

    // Nút thanh tiêu đề
    dom.soundToggleBtn.addEventListener("click", toggleSound);
    dom.presentationToggleBtn.addEventListener("click", togglePresentationMode);

    // Nút quay vòng quay
    dom.centerSpinBtn.addEventListener("click", startSpin);
    dom.mainSpinBtn.addEventListener("click", startSpin);

    // Khôi phục ô đã ẩn
    dom.restoreRemovedBtn.addEventListener("click", restoreAllRemovedSlices);
    dom.emptyRestoreBtn.addEventListener("click", restoreAllRemovedSlices);
    dom.emptyGoSettingsBtn.addEventListener("click", () => {
      if (state.isPresentationMode) togglePresentationMode();
      switchTab("settings");
    });

    // Khu vực Cài đặt Giao diện & Thương hiệu
    dom.brandTitleInput.addEventListener("input", () => {
      const liveTitle = dom.brandTitleInput.value.trim() || DEFAULT_BRANDING.title;
      state.branding.title = liveTitle;
      dom.brandTitle.textContent = liveTitle;
      document.title = liveTitle;
    });

    dom.brandSubtitleInput.addEventListener("input", () => {
      const liveSub = dom.brandSubtitleInput.value.trim();
      state.branding.subtitle = liveSub;
      dom.brandSubtitle.textContent = liveSub;
      dom.brandSubtitle.classList.toggle("hidden", !liveSub);
    });

    let avatarPathDebounce = null;
    dom.brandAvatarPathInput.addEventListener("input", () => {
      const pathVal = dom.brandAvatarPathInput.value.trim();
      state.branding.avatar = pathVal;
      dom.brandAvatarPathInput.placeholder = DEFAULT_BRANDING.avatar;
      clearTimeout(avatarPathDebounce);
      avatarPathDebounce = setTimeout(() => updateAvatarVisual(pathVal), 260);
    });

    dom.uploadAvatarBtn.addEventListener("click", () => dom.brandAvatarFileInput.click());

    dom.brandAvatarFileInput.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        // Đọc file bằng FileReader và nén gọn sang Base64 để lưu bền vững vào localStorage
        const base64Avatar = await imageManager.readLocalFile(file);
        state.branding.avatar = base64Avatar;
        dom.brandAvatarPathInput.value = "";
        dom.brandAvatarPathInput.placeholder = `Đã tải lên: ${file.name}`;
        await imageManager.preload(base64Avatar);
        saveBrandingToStorage();
        applyBrandingToUI();
        showToast(`Đã cập nhật & lưu Avatar "${file.name}"!`, "success");
      } catch (_) {
        showToast("Không thể đọc tệp ảnh Avatar. Vui lòng thử ảnh khác!", "error");
      } finally {
        dom.brandAvatarFileInput.value = "";
      }
    });

    dom.clearAvatarBtn.addEventListener("click", () => {
      state.branding.avatar = "";
      dom.brandAvatarPathInput.value = "";
      dom.brandAvatarPathInput.placeholder = DEFAULT_BRANDING.avatar;
      saveBrandingToStorage();
      applyBrandingToUI();
      showToast("Đã chuyển sang biểu tượng vương miện vàng mặc định!", "info");
    });

    dom.saveBrandingBtn.addEventListener("click", handleSaveBranding);
    dom.resetBrandingBtn.addEventListener("click", handleResetBranding);

    // Chống lỗi hiển thị trực tiếp cho ảnh Avatar
    const fallbackAvatarOnError = () => {
      dom.headerAvatarImg.classList.add("hidden");
      dom.headerAvatarFallback.classList.remove("hidden");
      dom.settingsAvatarPreviewImg.classList.add("hidden");
      dom.settingsAvatarFallback.classList.remove("hidden");
    };
    dom.headerAvatarImg.addEventListener("error", fallbackAvatarOnError);
    dom.settingsAvatarPreviewImg.addEventListener("error", fallbackAvatarOnError);

    // Khu vực Cài đặt Đáp án mẫu
    dom.addRowBtn.addEventListener("click", handleAddRow);
    dom.updateWheelBtn.addEventListener("click", handleUpdateWheel);
    dom.maskAnswersBtn.addEventListener("click", toggleMaskAnswers);
    dom.resetSampleBtn.addEventListener("click", handleResetSampleData);

    // Chống lỗi hiển thị nếu ảnh trong Modal bị lỗi tải trực tiếp
    dom.modalSliceImage.addEventListener("error", () => {
      dom.modalImageWrap.classList.add("hidden");
    });

    // Modal nhập đáp án (hỗ trợ bấm Enter để kiểm tra, Shift + Enter để xuống dòng trong textarea)
    dom.answerForm.addEventListener("submit", handleCheckAnswer);
    dom.playerAnswerInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        handleCheckAnswer(e);
      }
    });
    dom.closeModalBtn.addEventListener("click", closeAnswerModal);
    dom.answerModal.addEventListener("click", (e) => {
      if (e.target === dom.answerModal) closeAnswerModal();
    });
    dom.retryAnswerBtn.addEventListener("click", () => {
      dom.playerAnswerInput.disabled = false;
      dom.checkAnswerBtn.disabled = false;
      dom.playerAnswerInput.value = "";
      dom.playerAnswerInput.focus();
      dom.feedbackBox.classList.add("hidden");
      dom.revealAnswerBox.classList.add("hidden");
      dom.extraWordsNote.classList.add("hidden");
      dom.wrongActions.classList.add("hidden");
      dom.showSampleAnswerBtn.classList.remove("hidden");
      dom.postResultActions.classList.add("hidden");
    });
    dom.showSampleAnswerBtn.addEventListener("click", handleShowSampleAnswer);
    dom.continueSpinBtn.addEventListener("click", closeAnswerModal);

    // Popup 2: Modal Chúc Mừng riêng biệt (kiểm tra an toàn null)
    if (dom.congratsContinueBtn) {
      dom.congratsContinueBtn.addEventListener("click", closeCongratsModal);
    }
    if (dom.congratsModal) {
      dom.congratsModal.addEventListener("click", (e) => {
        if (e.target === dom.congratsModal) closeCongratsModal();
      });
    }

    // Phím tắt tiện lợi: Space để quay khi đang ở khu vực chơi, Escape để đóng Modal / Menu
    window.addEventListener("keydown", (e) => {
      const answerModalOpen = dom.answerModal && !dom.answerModal.classList.contains("hidden");
      const congratsModalOpen = dom.congratsModal && !dom.congratsModal.classList.contains("hidden");
      const modalOpen = answerModalOpen || congratsModalOpen;

      if (e.key === "Escape") {
        if (modalOpen) {
          if (congratsModalOpen) closeCongratsModal();
          if (answerModalOpen) closeAnswerModal();
          return;
        }
        if (dom.headerControlDrawer && dom.headerControlDrawer.classList.contains("is-open")) {
          setHeaderMenuOpen(false);
          return;
        }
      }

      const activeTag = document.activeElement ? document.activeElement.tagName : "";
      const isTyping = activeTag === "INPUT" || activeTag === "TEXTAREA";
      const isPlayTabActive = dom.panelPlay.classList.contains("is-active");

      if (e.code === "Space" && !modalOpen && !isTyping && isPlayTabActive && !state.isSpinning) {
        e.preventDefault();
        startSpin();
      }
    });

    // Tự động vẽ lại vòng quay sắc nét khi thay đổi kích thước màn hình / xoay điện thoại
    window.addEventListener("resize", () => {
      if (dom.panelPlay.classList.contains("is-active")) {
        resizeWheelCanvas();
      }
    });
    window.addEventListener("orientationchange", () => {
      setTimeout(() => {
        if (dom.panelPlay.classList.contains("is-active")) {
          resizeWheelCanvas();
        }
      }, 150);
    });
    window.addEventListener("load", () => {
      if (dom.panelPlay.classList.contains("is-active")) {
        resizeWheelCanvas();
      }
    });
  }

  /** Khởi tạo toàn bộ ứng dụng và tải trước toàn bộ hình ảnh trước khi vẽ hoàn chỉnh */
  function init() {
    loadBrandingFromStorage();
    loadFromStorage();
    applyBrandingToUI();
    renderSettingsEditor();
    bindEvents();
    refreshPlayArea();

    // Đảm bảo vẽ lại sau 100ms & 350ms để tương thích tuyệt đối với Safari iOS & Zalo WebView
    setTimeout(() => {
      if (dom.panelPlay.classList.contains("is-active")) {
        resizeWheelCanvas();
      }
    }, 100);
    setTimeout(() => {
      if (dom.panelPlay.classList.contains("is-active")) {
        resizeWheelCanvas();
      }
    }, 350);

    // Tải trước (preload) toàn bộ hình ảnh rồi vẽ lại vòng quay sắc nét
    imageManager.preloadAll(state.allItems).then(() => {
      if (dom.panelPlay.classList.contains("is-active")) {
        resizeWheelCanvas();
      }
    });

    // Đảm bảo tải xong font Open Sans rồi vẽ lại vòng quay để chữ hiển thị chuẩn ngay từ lần đầu
    if (document.fonts) {
      const loadOpenSans = typeof document.fonts.load === "function"
        ? document.fonts.load("700 16px 'Open Sans'").catch(() => { })
        : Promise.resolve();
      Promise.all([loadOpenSans, document.fonts.ready]).then(() => {
        if (dom.panelPlay.classList.contains("is-active")) {
          resizeWheelCanvas();
        }
      });
    }
  }

  // Chạy khi DOM đã sẵn sàng
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
