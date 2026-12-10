// Placeholder home screen that shows the shared felt design tokens.
// Editor, viewer and auth screens are added in later steps.
export default function App() {
  return (
    <main className="felt-bg felt-bg--green home">
      <section className="felt-card stitched home__card">
        <h1 className="home__title">펠트북</h1>
        <p className="home__lead">한 땀 한 땀 꾸미는 우리만의 포토북</p>
        <div className="home__swatches">
          {['red', 'green', 'cream', 'gold', 'pink', 'sky'].map((c) => (
            <span key={c} className={`swatch felt-bg felt-bg--${c} stitched`} />
          ))}
        </div>
        <button className="felt-button stitched" type="button">
          펠트북 만들기
        </button>
      </section>
    </main>
  )
}
