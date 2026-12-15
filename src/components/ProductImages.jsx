import { useState } from "react"
import Lightbox from "yet-another-react-lightbox"
import "yet-another-react-lightbox/styles.css"

const frame = "w-full h-48 shrink-0 bg-base-200 rounded mb-2 flex items-center justify-center overflow-hidden"

export const ProductImages = ({ images }) => {
  const [open, setOpen] = useState(false)

  if (!images || images.length === 0) {
    return (
      <div className={frame}>
        <img src="/noimage.png" alt="Nincs kép" className="max-w-full max-h-full object-contain" />
      </div>
    )
  }

  const slides = images.map((image) => ({ src: image.url }))

  return (
    <div className="relative">
      <div className={frame}>
        <img
          src={images[0].url}
          alt="Termék képe"
          className="max-w-full max-h-full object-contain cursor-pointer"
          onClick={() => setOpen(true)}
        />
      </div>
      {images.length > 1 && (
        <span className="badge badge-neutral absolute bottom-4 right-2">{images.length} kép</span>
      )}
      <Lightbox open={open} close={() => setOpen(false)} slides={slides} />
    </div>
  )
}