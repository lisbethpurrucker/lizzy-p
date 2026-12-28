import Image from 'next/image'
import type { SanityImage } from '@/sanity/lib/siteQueries'
import { ui, cx, type Dither } from './ui'

/**
 * A Sanity photo filling its box, or the design's dithered placeholder when there's none.
 * The box sets the size (pass a height class); the image is cropped to cover it.
 */
export default function Photo({
  image,
  alt,
  label,
  dither = 'dither-2',
  sizes,
  className,
  priority,
}: {
  image: SanityImage | undefined
  alt: string
  label: string
  dither?: Dither
  sizes: string
  className?: string
  priority?: boolean
}) {
  if (!image?.url) {
    return (
      <div className={cx(ui.shot, dither, className)}>
        <span className={ui.placeholder}>[ {label} ]</span>
      </div>
    )
  }
  return (
    <div className={cx('relative overflow-hidden border border-line bg-panel', className)}>
      <Image
        src={image.url}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        placeholder={image.lqip ? 'blur' : 'empty'}
        blurDataURL={image.lqip}
        className="object-cover"
      />
    </div>
  )
}
