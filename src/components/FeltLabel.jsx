import { inkOn } from '../lib/colors.js'

// Felt tag with a short caption, e.g. "1월 3일 롯데월드!".
// Font size follows the label height (page has container-type: inline-size).
export default function FeltLabel({ item }) {
  return (
    <div
      className="felt-label"
      style={{
        '--label-bg': item.color,
        color: inkOn(item.color),
        fontSize: `${item.h * 0.42}cqw`,
      }}
    >
      <span>{item.text}</span>
    </div>
  )
}
