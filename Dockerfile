# ############################################################
#  YÖNETİM KONTEYNERİ (30m) — panel + haber-bot + kimlik API'si
#
#  Dokploy'da üç konteyner: Supabase, web ve bu. Eskiden ayrı
#  konteynerde çalışan haber-bot (haber, medya, yapay zekâ, piyasa,
#  e-posta, bildirim, IP işçileri) ve posta servisi (kimlik API'si)
#  bu imajda ayrı SÜREÇLER olarak çalışıyor; süreç yöneticisi
#  `calistir/yonetici.mjs`.
#
#  ⚠ ÜÇ AYRI BAĞIMLILIK AĞACI. Panel, bot ve kimlik kendi
#    package.json'larıyla derleniyor: biri güncellenince öbürünün
#    sürümleri kaymıyor, sharp ve ffmpeg yalnız botun yanında.
#  ⚠ DEBIAN (bookworm-slim). Bot sharp'ın glibc ikilisini ve apt'teki
#    ffmpeg'i kullanıyor; panel de aynı tabanda derleniyor ki hepsi
#    aynı sistem kütüphaneleriyle çalışsın.
#  ⚠ DİSK: her aşamada derleme bittikten sonra geliştirme
#    bağımlılıkları siliniyor; çalışma katmanına yalnız çıktı giriyor.
# ############################################################

ARG NODE_IMAJ=node:22-bookworm-slim

# ---- 1) panel (Next.js, standalone) ----
FROM ${NODE_IMAJ} AS panel
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
# 30l: panel Tailwind kullanmıyor (prototip biçemi temel.css + satır içi); PostCSS ayarı yok
COPY next.config.mjs tsconfig.json eslint.config.mjs next-env.d.ts ./
COPY public ./public
COPY src ./src
ENV NEXT_TELEMETRY_DISABLED=1
# 30m: derleme anında değer gömülmüyor (CDN ve Supabase adresi çalışma anında,
# panelden ve /app/veri'den geliyor); aynı imaj her kurulumda çalışır.
RUN mkdir -p public && npm run build && rm -rf node_modules

# ---- 2) haber-bot ----
FROM ${NODE_IMAJ} AS bot
WORKDIR /src
COPY isciler/haber-bot/package.json isciler/haber-bot/package-lock.json ./
# sharp linux-x64 ikilisini indirir; ağ gerekir
RUN npm ci --no-audit --no-fund
COPY isciler/haber-bot/tsconfig.json ./
COPY isciler/haber-bot/src ./src
# 44: e-posta şeridinin dokuları ve 3B simgeleri (postaya gömülü görsel olarak birleştirilir)
COPY isciler/haber-bot/varlik ./varlik
RUN npm run build \
 && rm -rf node_modules \
 && npm ci --omit=dev --no-audit --no-fund \
 && npm cache clean --force

# ---- 3) kimlik API'si (eski kuzeybati-mail) ----
FROM ${NODE_IMAJ} AS kimlik
WORKDIR /src
COPY isciler/kimlik/package.json isciler/kimlik/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY isciler/kimlik/tsconfig.json ./
COPY isciler/kimlik/src ./src
RUN npm run build \
 && rm -rf node_modules \
 && npm ci --omit=dev --no-audit --no-fund \
 && npm cache clean --force

# ---- 4) çalışma ----
FROM ${NODE_IMAJ}

# ffmpeg + ffprobe : bot — video dönüştürme ve kapak karesi
# ca-certificates  : HTTPS doğrulaması (R2, Supabase, SMTP) — ŞART
# tini             : PID 1; sinyal iletimi ve zombi süreç temizliği
# tzdata           : TZ=Europe/Istanbul gerçekten uygulansın
RUN apt-get update && apt-get install -y --no-install-recommends \
      ffmpeg ca-certificates tini tzdata \
    && rm -rf /var/lib/apt/lists/* \
    && apt-get clean

# ┌─ SAAT DİLİMİ ⚠️ ──────────────────────────────────────────────┐
# │ Konteyner UTC çalışınca panelde gece yarısı ile 03:00 arasında │
# │ sunucu bir gün, tarayıcı başka bir gün yazıyordu (hidrasyon     │
# │ uyuşmazlığı). Dokploy'da TZ verilirse o kazanır.                 │
# └───────────────────────────────────────────────────────────────┘
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    TZ=Europe/Istanbul \
    YONETIM_KOK=/app \
    LOG_DIZIN=/app/loglar \
    TMP_DIR=/tmp/haberbot

WORKDIR /app

# ┌─ 30m: SÜREÇ BAŞINA KULLANICI ⚠️ ──────────────────────────────┐
# │ Süreç yöneticisi root olarak başlıyor ve her süreci kendi       │
# │ kullanıcısıyla çalıştırıyor: kbpanel, kbbot, kbkimlik. Kod      │
# │ dosyaları root'un (süreçler kendi kodunu değiştiremez); /app/veri│
# │ (Supabase bilgisi, kasa anahtarı) yalnız root'un. Panelde bir    │
# │ açık bulunsa bile servis anahtarı ve kasa anahtarı okunamaz:     │
# │ başka kullanıcının sürecinin ortamı da /proc'tan okunmuyor.      │
# └──────────────────────────────────────────────────────────────────┘
RUN groupadd -r -g 10001 kbpanel  && useradd -r -u 10001 -g kbpanel  -M -d /nonexistent -s /usr/sbin/nologin kbpanel \
 && groupadd -r -g 10002 kbbot    && useradd -r -u 10002 -g kbbot    -M -d /nonexistent -s /usr/sbin/nologin kbbot \
 && groupadd -r -g 10003 kbkimlik && useradd -r -u 10003 -g kbkimlik -M -d /nonexistent -s /usr/sbin/nologin kbkimlik

COPY --from=panel  /src/.next/standalone ./panel
COPY --from=panel  /src/.next/static     ./panel/.next/static
COPY --from=panel  /src/public           ./panel/public
COPY --from=bot    /src/dist             ./isciler/haber-bot/dist
COPY --from=bot    /src/varlik           ./isciler/haber-bot/varlik
COPY --from=bot    /src/node_modules     ./isciler/haber-bot/node_modules
COPY --from=bot    /src/package.json     ./isciler/haber-bot/package.json
COPY --from=kimlik /src/dist             ./isciler/kimlik/dist
COPY --from=kimlik /src/node_modules     ./isciler/kimlik/node_modules
COPY --from=kimlik /src/package.json     ./isciler/kimlik/package.json
COPY calistir ./calistir
# yama 312: tek sürüm kaynağı (panel › Ayarlar › Altyapı ve süreç yöneticisi günlüğü)
COPY SURUM ./SURUM

# Next.js önbelleği panelin; geçici medya botun; veri yalnız root'un (yönetici açılışta da düzeltiyor)
RUN mkdir -p /app/panel/.next/cache /tmp/haberbot /app/loglar /app/veri \
 && chown -R kbpanel:kbpanel /app/panel/.next \
 && chown kbbot:kbbot /tmp/haberbot && chmod 700 /tmp/haberbot \
 && chmod 755 /app/loglar && chmod 700 /app/veri \
 && chmod -R a+rX,go-w /app/calistir /app/isciler /app/panel/public

# Araçlar derlemede doğrulanıyor: yoksa imaj sessizce videosuz üretime gider
RUN cd /app/isciler/haber-bot && node -e "const {execFileSync}=require('child_process');\
execFileSync('ffmpeg',['-version'],{stdio:'ignore'});\
execFileSync('ffprobe',['-version'],{stdio:'ignore'});\
const s=require('sharp');console.log('ffmpeg + ffprobe + sharp OK, vips',s.versions.vips)" \
 && test -f /app/panel/server.js \
 && test -f /app/isciler/kimlik/dist/index.js \
 && node --check /app/calistir/yonetici.mjs

# ⚠ USER YOK (bilerek): yönetici root başlar, süreçleri kbpanel/kbbot/kbkimlik
#   kullanıcılarına düşürerek çalıştırır (calistir/yonetici.mjs). Çocuk süreçlerin
#   hiçbiri root değil; root'ta kalan tek şey bağımlılıksız süreç yöneticisi.

# 3000: panel (alan adı) · 8081: kimlik API'si (yalnız iç ağ, web sunucusu çağırır)
EXPOSE 3000 8081

# start-period uzun: bot ilk açılışta R2, posta ve Supabase'i doğruluyor
HEALTHCHECK --interval=30s --timeout=10s --start-period=90s --retries=3 \
  CMD ["node", "/app/calistir/saglik.mjs"]

ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["node", "/app/calistir/yonetici.mjs"]
