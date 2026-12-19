import { images, imageMeta, type ImageKey } from '../data/images';

type Props = {
  name: ImageKey;
  sizes: string;
  className?: string;
  /** above-the-fold images load eagerly with high priority; everything else is lazy */
  priority?: boolean;
  /** decorative copies (e.g. duplicated for an effect) get empty alt */
  decorative?: boolean;
};

/** Responsive AVIF/WebP picture from the sharp pipeline, with intrinsic size to prevent layout shift. */
export function Picture({ name, sizes, className = '', priority = false, decorative = false }: Props) {
  const meta = imageMeta[name];
  const img = images[name];
  const set = (ext: string) => meta.widths.map((w) => `/images/stock/${name}-${w}.${ext} ${w}w`).join(', ');
  const fallback = `/images/stock/${name}-${meta.widths[Math.min(1, meta.widths.length - 1)]}.webp`;
  return (
    <picture>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        src={fallback}
        width={meta.width}
        height={meta.height}
        alt={decorative ? '' : img.alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        className={className}
        style={{ objectPosition: img.focus }}
      />
    </picture>
  );
}
