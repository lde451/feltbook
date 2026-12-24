import { inkOn } from '../lib/colors.js'
import { labelColor, labelPictures } from '../lib/labels.js'

// Felt tag with a short caption, e.g. "1월 3일 롯데월드!".
// Font size follows the label height (page has container-type: inline-size).
export default function FeltLabel({ item }) {
  const { strip, end } = labelPictures(item.color)
  return (
    <div className="felt-label" style={{ color: inkOn(labelColor(item.color)), fontSize: `${item.h * 0.42}cqw` }}>
      <div className="felt-label__felt">
        <div style={{ backgroundImage: `url("${strip}")` }} />
        <img src={end} alt="" draggable={false} />
      </div>
      <span>{item.text}</span>
    </div>
  )
}
