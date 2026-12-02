import { useState } from 'react'
import Icon from './Icon.jsx'

// One emoji can be several characters behind the scenes (👩‍🚀, 👨‍👩‍👧), so count what people see.
function visibleLength(text) {
  if (!Intl.Segmenter) return Array.from(text).length
  return Array.from(new Intl.Segmenter().segment(text)).length
}

// Shows one Picture Link clue: an uploaded image, an image link, or emoji/text.
export default function PictureView({ picture }) {
  // Remembers which address failed, so a replacement picture gets a fresh try.
  const [failedSrc, setFailedSrc] = useState(null)
  if (!picture) return <span className="pic-empty" />
  if (picture.type === 'image') {
    if (failedSrc === picture.src) {
      return <span className="pic-missing"><Icon name="alert" size={28} /> This picture didn't load</span>
    }
    return <img className="pic-img" src={picture.src} alt="" draggable={false} onError={() => setFailedSrc(picture.src)} />
  }
  const short = visibleLength(picture.value) <= 3
  return <span className={'pic-text' + (short ? ' is-short' : '')}>{picture.value}</span>
}
