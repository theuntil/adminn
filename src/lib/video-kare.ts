"use client";

/**
 * Videonun ilk karesi (kapak) ve süresi — tarayıcıda çıkarılıyor;
 * sunucuya video işleme yükü binmiyor. Haber düzenleyicisi ve Haber
 * ekle akışı ortak kullanıyor.
 */
export async function videoKaresi(
  dosya: File,
): Promise<{ dosya: File; sure: number; w: number; h: number } | null> {
  return new Promise((coz) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;

    const temizle = () => { URL.revokeObjectURL(video.src); };

    video.onloadedmetadata = () => {
      // Baştan 0.1 sn: ilk kare bazen siyah oluyor
      video.currentTime = Math.min(0.1, video.duration / 2);
    };

    video.onseeked = () => {
      try {
        const c = document.createElement("canvas");
        c.width = video.videoWidth;
        c.height = video.videoHeight;
        c.getContext("2d")?.drawImage(video, 0, 0, c.width, c.height);
        c.toBlob((b) => {
          temizle();
          if (!b) { coz(null); return; }
          coz({
            dosya: new File([b], "kapak.jpg", { type: "image/jpeg" }),
            sure: video.duration,
            /* 73: metin içi videonun oranı (sitede yer tutucu, oynatıcı zıplamaz) */
            w: video.videoWidth,
            h: video.videoHeight,
          });
        }, "image/jpeg", 0.85);
      } catch {
        temizle();
        coz(null);
      }
    };

    video.onerror = () => { temizle(); coz(null); };
    video.src = URL.createObjectURL(dosya);
  });
}
