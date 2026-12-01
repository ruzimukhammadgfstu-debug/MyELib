import { useEffect, useRef, useState } from 'react'
import { Camera, Check, Crop, ImagePlus, Loader2, RotateCcw, X } from 'lucide-react'
import { Button, Modal } from '../ui'
import type { ScannedBookMetadata } from '../../services/bookScanService'

export type BookScanParts = {
  front?: File
  spine?: File
  back?: File
}

type ScanPart = 'front' | 'spine' | 'back'

const parts: Array<{ id: ScanPart; title: string; description: string }> = [
  { id: 'front', title: 'Old muqova', description: 'Nom va muallif ko‘rinadigan tomoni' },
  { id: 'spine', title: 'Umurtqa', description: 'Kitobning yon qismi' },
  { id: 'back', title: 'Orqa muqova', description: 'ISBN va tavsif ko‘rinadigan tomoni' },
]

interface BookScannerModalProps {
  open: boolean
  onClose: () => void
  onComplete: (files: BookScanParts, metadata: ScannedBookMetadata) => void
  analyze: (
    files: BookScanParts,
  ) => Promise<{ data: ScannedBookMetadata; source: 'ai' | 'barcode' | 'local' }>
}

function BookScannerModal({
  open,
  onClose,
  onComplete,
  analyze,
}: BookScannerModalProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [files, setFiles] = useState<BookScanParts>({})
  const [videoError, setVideoError] = useState('')
  const [cameraActive, setCameraActive] = useState(false)
  const [capturing, setCapturing] = useState(false)
  const [croppingFile, setCroppingFile] = useState<File | null>(null)
  const [cropPreview, setCropPreview] = useState('')
  const [cropZoom, setCropZoom] = useState(1)
  const [cropError, setCropError] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [previewUrls, setPreviewUrls] = useState<Partial<Record<ScanPart, string>>>({})
  const previewUrlsRef = useRef<Partial<Record<ScanPart, string>>>({})
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const objectUrlRef = useRef('')

  const activePart = parts[activeIndex]

  async function startCamera() {
    setVideoError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setVideoError('Bu brauzer kamerani qo‘llamaydi. Galereyadan rasm yuklang.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      })
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = stream
      setCameraActive(true)
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
    } catch {
      setVideoError('Kameraga ruxsat berilmadi yoki kamera topilmadi.')
      setCameraActive(false)
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setCameraActive(false)
  }

  useEffect(() => {
    if (!open) {
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }, [open])

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
      for (const url of Object.values(previewUrlsRef.current)) {
        if (url) URL.revokeObjectURL(url)
      }
    }
  }, [])

  function openCrop(file: File) {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    objectUrlRef.current = URL.createObjectURL(file)
    setCroppingFile(file)
    setCropPreview(objectUrlRef.current)
    setCropZoom(1)
    setCropError('')
  }

  function replacePart(file: File) {
    const previousUrl = previewUrlsRef.current[activePart.id]
    if (previousUrl) URL.revokeObjectURL(previousUrl)
    const previewUrl = URL.createObjectURL(file)
    const nextUrls = { ...previewUrlsRef.current, [activePart.id]: previewUrl }
    previewUrlsRef.current = nextUrls
    setPreviewUrls(nextUrls)
    setFiles((current) => ({ ...current, [activePart.id]: file }))
  }

  async function cropCurrentImage() {
    if (!croppingFile || !cropPreview) return
    const image = new Image()
    image.src = cropPreview
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new Error('Rasmni o‘qib bo‘lmadi'))
    })
    const margin = 0.07
    const sourceWidth = image.naturalWidth
    const sourceHeight = image.naturalHeight
    const zoomFactor = 1 / cropZoom
    const squareCrop =
      activePart.id === 'spine'
        ? {
            x: sourceWidth * (0.22 + (1 - zoomFactor) * 0.28),
            y: sourceHeight * (0.03 + (1 - zoomFactor) * 0.47),
            w: sourceWidth * (0.56 * zoomFactor),
            h: sourceHeight * (0.94 * zoomFactor),
          }
        : {
            x: sourceWidth * (margin + (1 - zoomFactor) * 0.5),
            y: sourceHeight * (margin + (1 - zoomFactor) * 0.5),
            w: sourceWidth * ((1 - margin * 2) * zoomFactor),
            h: sourceHeight * ((1 - margin * 2) * zoomFactor),
          }
    const canvas = document.createElement('canvas')
    const maxDimension = 1600
    const scale = Math.min(1, maxDimension / Math.max(squareCrop.w, squareCrop.h))
    canvas.width = Math.round(squareCrop.w * scale)
    canvas.height = Math.round(squareCrop.h * scale)
    const context = canvas.getContext('2d')
    if (!context) return
    context.drawImage(
      image,
      squareCrop.x,
      squareCrop.y,
      squareCrop.w,
      squareCrop.h,
      0,
      0,
      canvas.width,
      canvas.height,
    )
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.88),
    )
    if (!blob) return
    replacePart(
      new File([blob], `${activePart.id}-${Date.now()}.jpg`, {
        type: 'image/jpeg',
      }),
    )
    setCroppingFile(null)
  }

  async function captureCamera() {
    if (!videoRef.current) return
    setCapturing(true)
    try {
      const video = videoRef.current
      const canvas = document.createElement('canvas')
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Suratga olish uchun rasm konteksi topilmadi')
      context.drawImage(video, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', 0.92),
      )
      if (!blob) throw new Error('Suratga olib bo‘lmadi')
      openCrop(
        new File([blob], `${activePart.id}-camera.jpg`, {
          type: 'image/jpeg',
        }),
      )
    } catch (error) {
      setVideoError(error instanceof Error ? error.message : 'Suratga olib bo‘lmadi')
    } finally {
      setCapturing(false)
    }
  }

  async function finishScan() {
    setAnalyzing(true)
    try {
      const result = await analyze(files)
      stopCamera()
      onComplete(files, result.data)
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <Modal
      className="book-scanner-modal"
      description="Kitob qismlarini oqim bo‘yicha rasmga oling yoki galereyadan yuklang."
      onClose={onClose}
      open={open}
      size="wide"
      title="Real kitobni skanerlash"
    >
      <div className="book-scanner">
        <div className="book-scanner__steps" aria-label="Skanerlash bosqichlari">
          {parts.map((part, index) => (
            <button
              className={
                index === activeIndex
                  ? 'is-active'
                  : files[part.id]
                    ? 'is-complete'
                    : ''
              }
              key={part.id}
              onClick={() => setActiveIndex(index)}
              type="button"
            >
              <span>{index + 1}</span>
              {files[part.id] && <Check size={13} />}
              <strong>{part.title}</strong>
            </button>
          ))}
        </div>
        {cropError && <p className="library-form-error" role="alert">{cropError}</p>}

        {croppingFile ? (
          <div className="book-scanner__crop">
            <p className="book-scanner__crop-hint">
              Avtomatik qirqish tayyorlandi. Ramkani tekshirib, kerak bo‘lsa masshtabni sozlang.
            </p>
            <div className="book-scanner__crop-frame">
              <img
                alt={`${activePart.title} qirqish namunasi`}
                src={cropPreview}
                style={{ transform: `scale(${cropZoom})` }}
              />
              <span aria-hidden="true" />
            </div>
            <div className="book-scanner__crop-tools">
              <label>
                <span>Masshtab</span>
                <input
                  max={1.4}
                  min={1}
                  onChange={(event) => setCropZoom(Number(event.target.value))}
                  step={0.05}
                  type="range"
                  value={cropZoom}
                />
              </label>
              <div>
                <Button onClick={() => setCroppingFile(null)} size="small" variant="ghost">
                  <X size={14} /> Bekor qilish
                </Button>
                <Button
                  onClick={() =>
                    void cropCurrentImage().catch((error: unknown) =>
                      setCropError(
                        error instanceof Error ? error.message : 'Rasmni qirqib bo‘lmadi.',
                      ),
                    )
                  }
                  size="small"
                >
                  <Crop size={14} /> Qirqishni tasdiqlash
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="book-scanner__capture">
            <div className="book-scanner__target">
              {cameraActive ? (
                <video muted playsInline ref={videoRef} />
              ) : files[activePart.id] ? (
                <img
                  alt={activePart.title}
                  src={previewUrls[activePart.id]}
                />
              ) : (
                <div className="book-scanner__placeholder">
                  <Camera size={32} />
                  <strong>{activePart.title}</strong>
                  <span>{activePart.description}</span>
                </div>
              )}
              <span className="book-scanner__guide" aria-hidden="true" />
            </div>
            {videoError && <p className="library-form-error" role="alert">{videoError}</p>}
            <div className="book-scanner__actions">
              {!cameraActive ? (
                <>
                  <Button onClick={() => void startCamera()} size="small" variant="secondary">
                    <Camera size={15} /> Kamerani ochish
                  </Button>
                  <label className="book-scanner__upload">
                    <ImagePlus size={15} />
                    Galereya
                    <input
                      accept="image/*"
                      capture="environment"
                      onChange={(event) => {
                        const file = event.target.files?.[0]
                        if (file) openCrop(file)
                      }}
                      type="file"
                    />
                  </label>
                </>
              ) : (
                <>
                  <Button
                    disabled={capturing}
                    onClick={() => void captureCamera()}
                    size="small"
                  >
                    {capturing ? <Loader2 className="ui-input-spinner" size={15} /> : <Camera size={15} />}
                    Suratga olish
                  </Button>
                  <Button onClick={stopCamera} size="small" variant="ghost">
                    <RotateCcw size={14} /> Yopish
                  </Button>
                </>
              )}
            </div>
          </div>
        )}

        <footer className="book-scanner__footer">
          <Button
            disabled={activeIndex === 0}
            onClick={() => setActiveIndex((index) => index - 1)}
            size="small"
            variant="ghost"
          >
            Orqaga
          </Button>
          {activeIndex < parts.length - 1 ? (
            <Button
              disabled={!files[activePart.id]}
              onClick={() => setActiveIndex((index) => index + 1)}
              size="small"
            >
              Keyingi qism
            </Button>
          ) : (
            <Button disabled={analyzing} onClick={() => void finishScan()} size="small">
              {analyzing ? <Loader2 className="ui-input-spinner" size={15} /> : <Check size={15} />}
              {analyzing ? 'Tahlil qilinmoqda…' : 'Tahlil qilish va davom etish'}
            </Button>
          )}
        </footer>
      </div>
    </Modal>
  )
}

export default BookScannerModal
