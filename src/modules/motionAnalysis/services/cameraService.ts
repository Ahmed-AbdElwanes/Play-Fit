/**
 * PLAY FIT – Reusable iPad Safari–compatible Camera Service
 * Handles getUserMedia, front/rear camera switching, permission checks,
 * 720p constraints with graceful fallback, and strict track cleanup.
 */

export type CameraFacingMode = "environment" | "user";

export type CameraPermissionState =
  | "granted"
  | "denied"
  | "prompt"
  | "unsupported"
  | "unknown";

export interface CameraStartResult {
  stream: MediaStream;
  width: number;
  height: number;
  facingMode: CameraFacingMode;
  deviceLabel: string;
}

export interface CameraErrorDetail {
  code:
    | "INSECURE_CONTEXT"
    | "NO_MEDIA_DEVICES"
    | "PERMISSION_DENIED"
    | "NO_CAMERA_FOUND"
    | "CAMERA_IN_USE"
    | "OVERCONSTRAINED"
    | "UNKNOWN";
  messageEn: string;
  messageAr: string;
  messageFr: string;
  messageEs: string;
}

export function isCameraSupported(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.mediaDevices !== "undefined" &&
    typeof navigator.mediaDevices.getUserMedia === "function"
  );
}

export async function queryCameraPermission(): Promise<CameraPermissionState> {
  if (!isCameraSupported()) return "unsupported";
  try {
    if (navigator.permissions && typeof navigator.permissions.query === "function") {
      // Safari / iPadOS may throw on { name: "camera" }
      const status = await navigator.permissions.query({
        name: "camera" as PermissionName,
      });
      if (
        status.state === "granted" ||
        status.state === "denied" ||
        status.state === "prompt"
      ) {
        return status.state;
      }
    }
  } catch {
    return "unknown";
  }
  return "unknown";
}

export function mapCameraError(err: unknown): CameraErrorDetail {
  if (typeof window !== "undefined" && !window.isSecureContext) {
    return {
      code: "INSECURE_CONTEXT",
      messageEn: "Camera access requires a secure HTTPS connection.",
      messageAr: "يتطلب تشغيل الكاميرا اتصالاً آمناً (HTTPS).",
      messageFr: "L'accès à la caméra nécessite une connexion HTTPS sécurisée.",
      messageEs: "El acceso a la cámara requiere una conexión HTTPS segura.",
    };
  }

  const name = (err as { name?: string })?.name || "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return {
      code: "PERMISSION_DENIED",
      messageEn:
        "Camera permission was denied. Enable camera access in Safari / iPad Settings and retry.",
      messageAr:
        "تم رفض إذن الكاميرا. يرجى تفعيل صلاحية الكاميرا من إعدادات سفاري / الآيباد ثم إعادة المحاولة.",
      messageFr:
        "Autorisation caméra refusée. Activez l'accès dans les réglages Safari / iPad.",
      messageEs:
        "Permiso de cámara denegado. Activa el acceso en la configuración de Safari / iPad.",
    };
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return {
      code: "NO_CAMERA_FOUND",
      messageEn: "No camera device was detected on this device.",
      messageAr: "لم يتم العثور على كاميرا متصلة بهذا الجهاز.",
      messageFr: "Aucune caméra détectée sur cet appareil.",
      messageEs: "No se detectó ninguna cámara en este dispositivo.",
    };
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return {
      code: "CAMERA_IN_USE",
      messageEn:
        "Camera is currently in use by another app or tab. Close it and try again.",
      messageAr:
        "الكاميرا مستخدمة حالياً بواسطة تطبيق أو تبويب آخر. أغلقه ثم حاول مرة أخرى.",
      messageFr:
        "La caméra est utilisée par une autre application. Fermez-la et réessayez.",
      messageEs:
        "La cámara está siendo usada por otra app. Ciérrala e inténtalo de nuevo.",
    };
  }
  if (name === "OverconstrainedError") {
    return {
      code: "OVERCONSTRAINED",
      messageEn:
        "Selected camera does not support the requested 720p resolution.",
      messageAr: "الكاميرا المختارة لا تدعم دقة 720p المطلوبة.",
      messageFr: "La caméra ne prend pas en charge la résolution 720p demandée.",
      messageEs: "La cámara no admite la resolución 720p solicitada.",
    };
  }
  return {
    code: "UNKNOWN",
    messageEn:
      err instanceof Error
        ? err.message
        : "Unable to start camera stream. Please retry.",
    messageAr:
      "تعذر تشغيل بث الكاميرا. يرجى التحقق من الصلاحيات وإعادة المحاولة.",
    messageFr: "Impossible de démarrer la caméra. Veuillez réessayer.",
    messageEs: "No se pudo iniciar la cámara. Inténtalo de nuevo.",
  };
}

export function stopMediaStream(stream: MediaStream | null | undefined): void {
  if (!stream) return;
  try {
    stream.getTracks().forEach((track) => {
      try {
        track.stop();
      } catch {
        // ignore track stop failure
      }
    });
  } catch {
    // ignore
  }
}

/**
 * Starts a camera stream targeting 720p (1280x720) with graceful fallback for iPad Safari.
 * Always stops any previousStream before acquiring a new stream (required on iPadOS).
 */
export async function startCameraStream(
  facingMode: CameraFacingMode,
  previousStream?: MediaStream | null
): Promise<CameraStartResult> {
  stopMediaStream(previousStream);

  if (!isCameraSupported()) {
    throw {
      name: "NotFoundError",
      message: "MediaDevices API not supported",
    };
  }

  // Primary 720p target constraints
  const primaryConstraints: MediaStreamConstraints = {
    audio: false,
    video: {
      facingMode: { ideal: facingMode },
      width: { ideal: 1280, max: 1920 },
      height: { ideal: 720, max: 1080 },
      frameRate: { ideal: 30, max: 60 },
    },
  };

  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia(primaryConstraints);
  } catch {
    // Graceful fallback if 720p/frameRate constraint fails on specific iPad/browser
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode },
    });
  }

  const videoTrack = stream.getVideoTracks()[0];
  const settings = videoTrack?.getSettings?.() || {};

  return {
    stream,
    width: settings.width || 1280,
    height: settings.height || 720,
    facingMode:
      settings.facingMode === "user" || settings.facingMode === "environment"
        ? settings.facingMode
        : facingMode,
    deviceLabel: videoTrack?.label || "",
  };
}

/**
 * Safely attaches a MediaStream to an HTMLVideoElement with iPad Safari attributes
 * (`playsInline`, `muted`, `autoplay`) and waits for ready metadata.
 */
export async function attachStreamToVideo(
  videoEl: HTMLVideoElement,
  stream: MediaStream
): Promise<{ width: number; height: number }> {
  videoEl.setAttribute("playsinline", "true");
  videoEl.setAttribute("webkit-playsinline", "true");
  videoEl.playsInline = true;
  videoEl.muted = true;
  videoEl.autoplay = true;
  videoEl.srcObject = stream;

  await new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(() => resolve(), 3500);
    const onLoaded = () => {
      window.clearTimeout(timeout);
      videoEl.removeEventListener("loadedmetadata", onLoaded);
      videoEl.removeEventListener("error", onErr);
      resolve();
    };
    const onErr = (e: Event) => {
      window.clearTimeout(timeout);
      videoEl.removeEventListener("loadedmetadata", onLoaded);
      videoEl.removeEventListener("error", onErr);
      reject(e);
    };
    if (videoEl.readyState >= 1) {
      window.clearTimeout(timeout);
      resolve();
    } else {
      videoEl.addEventListener("loadedmetadata", onLoaded);
      videoEl.addEventListener("error", onErr);
    }
  });

  await videoEl.play().catch(() => {
    // iPad Safari may resolve play on user gesture; callers handle UI state
  });

  return {
    width: videoEl.videoWidth || 1280,
    height: videoEl.videoHeight || 720,
  };
}
