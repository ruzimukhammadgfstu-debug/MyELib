import { useEffect, useState } from 'react'
import {
  getLocalBookImage,
  isLocalBookImageReference,
} from '../../services/localBookImages'

interface BookImageProps {
  alt: string
  className?: string
  src: string
  loading?: 'eager' | 'lazy'
}

function BookImage({ alt, className, loading = 'lazy', src }: BookImageProps) {
  const [localSrc, setLocalSrc] = useState<{ reference: string; url: string } | null>(null)

  useEffect(() => {
    let active = true
    let objectUrl = ''
    if (!isLocalBookImageReference(src)) {
      return
    }

    void getLocalBookImage(src)
      .then((blob) => {
        if (!blob) throw new Error('Skanerlangan rasm ushbu brauzer xotirasida topilmadi.')
        objectUrl = URL.createObjectURL(blob)
        if (active) {
          setLocalSrc({ reference: src, url: objectUrl })
        } else {
          URL.revokeObjectURL(objectUrl)
        }
      })
      .catch(() => {
        if (active) setLocalSrc({ reference: src, url: '' })
      })

    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [src])

  const resolvedSrc = isLocalBookImageReference(src)
    ? localSrc?.reference === src
      ? localSrc.url
      : ''
    : src
  if (!resolvedSrc) return null
  return <img alt={alt} className={className} loading={loading} src={resolvedSrc} />
}

export default BookImage
