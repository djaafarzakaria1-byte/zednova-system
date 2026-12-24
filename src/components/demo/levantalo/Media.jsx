import { Image } from "@/components/ui/image";

export function isVideoUrl(url = "") {
  return /\.(mp4|webm|mov|m4v|ogg)(\?|#|$)/i.test(String(url));
}

export default function Media({ src, alt = "", className = "", background = false, ...rest }) {
  if (!src) return null;

  if (isVideoUrl(src)) {
    if (background) {
      return <video src={src} autoPlay muted loop playsInline className={className} />;
    }
    return <video src={src} controls playsInline preload="metadata" className={className} />;
  }

  return <Image src={src} alt={alt} className={className} {...rest} />;
}