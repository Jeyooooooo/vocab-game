// Shows one Picture Link clue: an uploaded image, an image link, or emoji/text.
export default function PictureView({ picture }) {
  if (!picture) return <span className="pic-empty" />
  if (picture.type === 'image') return <img className="pic-img" src={picture.src} alt="" draggable={false} />
  const short = Array.from(picture.value).length <= 3
  return <span className={'pic-text' + (short ? ' is-short' : '')}>{picture.value}</span>
}
