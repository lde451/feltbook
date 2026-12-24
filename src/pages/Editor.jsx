import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import Guide from '../components/Guide.jsx'
import Page from '../components/Page.jsx'
import PanZoom from '../components/PanZoom.jsx'
import { DEFAULT_CROP, MAX_ZOOM } from '../components/Slot.jsx'
import Sticker, { BUTTON_PATTERNS, STICKER_GROUPS, STICKERS, STICKER_KEYS, fixedColor, stickerGroup } from '../components/Sticker.jsx'
import { LAYOUTS } from '../lib/layouts.js'
import { FRAMES, FRAME_KEYS } from '../lib/frames.js'
import { FELT_COLORS, PATTERNS } from '../lib/colors.js'
import { BACKGROUNDS, bgPattern, bgTexture } from '../lib/backgrounds.js'
import { pageToTemplate, templateToPage, useTemplates } from '../lib/templates.js'
import { labelWidth, newLabel, newPage, newPhotoFrame, newSticker, withIndex } from '../lib/book.js'
import { getBook, saveBook, saveTemplates, shareUrl, uploadPhoto } from '../lib/api.js'
import { fileToJpegBlob } from '../lib/image.js'

const TABS = [
  { key: 'template', name: '템플릿' },
  { key: 'photo', name: '사진' },
  { key: 'bg', name: '배경' },
  { key: 'sticker', name: '스티커' },
  { key: 'text', name: '글씨' },
  { key: 'layers', name: '레이어' },
]

export default function Editor() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [guide, setGuide] = useState(Boolean(location.state?.guide))
  const closeGuide = useCallback(() => setGuide(false), [])
  const [book, setBook] = useState(null)
  const [loadError, setLoadError] = useState(false)
  const [uploading, setUploading] = useState(0)
  const [copied, setCopied] = useState(false)
  const [pageIdx, setPageIdx] = useState(0)
  const [sel, setSel] = useState(null)
  const [tab, setTab] = useState('template')
  const [saveState, setSaveState] = useState('saved')
  const [stickerColor, setStickerColor] = useState(null)
  const [stickerTab, setStickerTab] = useState(STICKER_GROUPS[0].key)
  const [labelText, setLabelText] = useState('1월 3일 롯데월드!')
  const [labelColor, setLabelColor] = useState('#fffdf8')
  const fileRef = useRef(null)
  const pageWrap = useRef(null)
  // Where the next picked photo goes: { slot: index } for an old fixed frame, { item: id, hole } for a window of a placed one.
  const pendingPhoto = useRef(null)
  const loaded = useRef(false)

  // Forget the arrival with a first book so a reload does not open the guide again.
  useEffect(() => {
    if (location.state?.guide) navigate('.', { replace: true, state: null })
  }, [location.state, navigate])

  useEffect(() => {
    loaded.current = false
    getBook(id)
      .then(setBook)
      .catch(() => setLoadError(true))
  }, [id])

  // Autosave to the server shortly after each change.
  useEffect(() => {
    if (!book) return
    if (!loaded.current) {
      loaded.current = true
      return
    }
    setSaveState('saving')
    const t = setTimeout(() => {
      saveBook(book)
        .then(() => setSaveState('saved'))
        .catch(() => setSaveState('error'))
    }, 1000)
    return () => clearTimeout(t)
  }, [book])

  // Warn before leaving while a change has not reached the server yet.
  useEffect(() => {
    if (saveState === 'saved' && !uploading) return
    const onBeforeUnload = (e) => e.preventDefault()
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [saveState, uploading])

  const updatePage = useCallback(
    (fn) => setBook((b) => ({ ...b, pages: b.pages.map((p, i) => (i === pageIdx ? fn(p) : p)) })),
    [pageIdx],
  )

  const updateItem = useCallback(
    (id, patch) => updatePage((p) => ({ ...p, items: p.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) })),
    [updatePage],
  )

  const removeItem = useCallback(
    (id) => {
      updatePage((p) => ({ ...p, items: p.items.filter((it) => it.id !== id) }))
      setSel(null)
    },
    [updatePage],
  )

  // Delete key removes the selected sticker or label.
  useEffect(() => {
    function onKey(e) {
      if (sel?.kind !== 'item') return
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === 'Delete' || e.key === 'Backspace') removeItem(sel.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sel, removeItem])

  // Phones and portrait tablets get the page on top and the tools in a drawer
  // that slides up from the bottom (peek = tab bar only, half, full).
  const compact = useMediaQuery('(max-width: 820px)')
  const [drawer, setDrawer] = useState('peek')
  const [drawerView, setDrawerView] = useState('tabs') // 'tabs' or 'sel' (options of the selection)
  const [drawerDrag, setDrawerDrag] = useState(null) // live height in px while the grip is dragged
  const grip = useRef(null)
  const gripMoved = useRef(false)

  useEffect(() => {
    if (!sel) setDrawerView('tabs')
  }, [sel])

  if (loadError)
    return (
      <div className="editor-loading felt-bg felt-bg--green">
        <p>
          펠트북을 열 수 없습니다. <Link to="/books">내 펠트북으로</Link>
        </p>
      </div>
    )
  if (!book) return <div className="editor-loading felt-bg felt-bg--green">불러오는 중…</div>

  const page = book.pages[pageIdx]
  const selItem = sel?.kind === 'item' ? page.items.find((it) => it.id === sel.id) : null

  function goToPage(i) {
    setPageIdx(i)
    setSel(null)
  }

  function onSlotClick(i) {
    setSel({ kind: 'slot', index: i })
    if (!page.photos[i]) pickPhoto(i)
  }

  function pickPhoto(i) {
    pickPhotoFor({ slot: i })
  }

  function pickPhotoFor(target) {
    pendingPhoto.current = target
    fileRef.current.value = ''
    fileRef.current.click()
  }

  async function onFile(e) {
    const file = e.target.files?.[0]
    const target = pendingPhoto.current
    if (!file || !target) return
    const pageId = page.id
    setUploading((n) => n + 1)
    try {
      const url = await uploadPhoto(await fileToJpegBlob(file))
      // The user may have switched pages during the upload, so target the page by id.
      setBook((b) => ({
        ...b,
        pages: b.pages.map((p) => {
          if (p.id !== pageId) return p
          if (target.item)
            return {
              ...p,
              items: p.items.map((it) =>
                it.id === target.item
                  ? { ...it, photos: withIndex(it.photos, target.hole, url), crops: withIndex(it.crops, target.hole, undefined) }
                  : it,
              ),
            }
          const photos = [...p.photos]
          photos[target.slot] = url
          return { ...p, photos, crops: withCrop(p.crops, target.slot, undefined) }
        }),
      }))
    } catch {
      alert('사진을 올리지 못했습니다. 다른 사진을 고르거나 잠시 뒤 다시 해 주세요.')
    } finally {
      setUploading((n) => n - 1)
    }
  }

  async function copyShareLink() {
    if (book.shareEndsAt <= new Date()) {
      alert('공유 기간(만든 날부터 1년)이 끝나 이 펠트북의 공유 링크는 더 이상 열리지 않습니다.')
      return
    }
    const url = shareUrl(book.shareId)
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      prompt('아래 링크를 복사해 주세요', url)
    }
  }

  function removePhoto(i) {
    updatePage((p) => {
      const photos = [...p.photos]
      photos[i] = undefined
      return { ...p, photos, crops: withCrop(p.crops, i, undefined) }
    })
  }

  function setCrop(i, crop) {
    updatePage((p) => ({ ...p, crops: withCrop(p.crops, i, crop) }))
  }

  function addPage() {
    const p = newPage()
    setBook((b) => {
      const pages = [...b.pages]
      pages.splice(pageIdx + 1, 0, p)
      return { ...b, pages }
    })
    goToPage(pageIdx + 1)
  }

  // Dresses the current page in a ready-made template. Photos stay where they are.
  function applyTemplate(t) {
    const kept = (it) => it.type === 'photo' && it.photos?.some(Boolean)
    if (page.items.some((it) => !kept(it)) && !confirm('지금 페이지의 스티커와 글씨가 템플릿 것으로 바뀝니다. 바꿀까요?')) return
    const tp = templateToPage(t)
    updatePage((p) => ({ ...p, layout: tp.layout, bg: tp.bg, items: [...p.items.filter(kept), ...tp.items], template: tp.template }))
    setSel(null)
    if (compact) setDrawer('peek')
  }

  function addTemplatePage(t) {
    const p = templateToPage(t)
    setBook((b) => {
      const pages = [...b.pages]
      pages.splice(pageIdx + 1, 0, p)
      return { ...b, pages }
    })
    goToPage(pageIdx + 1)
  }

  function deletePage() {
    if (book.pages.length <= 1) return
    if (!confirm('이 페이지를 지울까요?')) return
    setBook((b) => ({ ...b, pages: b.pages.filter((_, i) => i !== pageIdx) }))
    goToPage(Math.max(0, pageIdx - 1))
  }

  function movePage(dir) {
    const j = pageIdx + dir
    if (j < 0 || j >= book.pages.length) return
    setBook((b) => {
      const pages = [...b.pages]
      ;[pages[pageIdx], pages[j]] = [pages[j], pages[pageIdx]]
      return { ...b, pages }
    })
    goToPage(j)
  }

  // How far (in % of the page) the middle of the screen is from the middle of the page
  // when the book has been moved or zoomed, so new items land where the user is looking.
  function viewOffset() {
    const box = pageWrap.current.closest('.panzoom')?.getBoundingClientRect()
    if (!box) return [0, 0]
    const r = pageWrap.current.querySelector('.page').getBoundingClientRect()
    const off = (mid, start) => Math.min(40, Math.max(-40, ((mid - start) / r.width) * 100 - 50))
    const d = [off(box.left + box.width / 2, r.left), off(box.top + box.height / 2, r.top)]
    return d.some((v) => Math.abs(v) > 10) ? d : [0, 0]
  }

  function addItem(newItem) {
    const [dx, dy] = viewOffset()
    const item = { ...newItem, x: newItem.x + dx, y: newItem.y + dy }
    updatePage((p) => ({ ...p, items: [...p.items, item] }))
    setSel({ kind: 'item', id: item.id })
    if (compact) setDrawer('peek')
  }

  // Adds the frame and opens the photo picker right away (it must open within the tap).
  function addPhotoFrame(frame) {
    const item = newPhotoFrame(frame)
    addItem(item)
    pickPhotoFor({ item: item.id, hole: 0 })
  }

  function reorderItem(id, toFront) {
    updatePage((p) => {
      const it = p.items.find((x) => x.id === id)
      const rest = p.items.filter((x) => x.id !== id)
      return { ...p, items: toFront ? [...rest, it] : [it, ...rest] }
    })
  }

  // Locked items ignore taps and drags, so taps reach what lies under them.
  function lockItem(id) {
    updateItem(id, { locked: true })
    setSel(null)
  }

  // Layer list order: dir +1 brings the item one step forward, -1 one step back.
  function moveLayer(id, dir) {
    updatePage((p) => {
      const items = [...p.items]
      const i = items.findIndex((x) => x.id === id)
      const j = i + dir
      if (i < 0 || j < 0 || j >= items.length) return p
      ;[items[i], items[j]] = [items[j], items[i]]
      return { ...p, items }
    })
  }

  function unlockAll() {
    updatePage((p) => ({ ...p, items: p.items.map((it) => (it.locked ? { ...it, locked: false } : it)) }))
  }

  function setLabelTextFor(item, text) {
    const w = labelWidth(text || ' ', item.h)
    updateItem(item.id, { text, w, x: item.x + item.w / 2 - w / 2 })
  }

  const selPanel = sel && (
    <div className="panel-box panel-box--selected">
      {sel.kind === 'slot' && (
        <>
          <h3>사진 틀</h3>
          <div className="row">
            <button type="button" onClick={() => pickPhoto(sel.index)}>
              {page.photos[sel.index] ? '사진 바꾸기' : '사진 넣기'}
            </button>
            {page.photos[sel.index] && (
              <button type="button" onClick={() => removePhoto(sel.index)}>사진 빼기</button>
            )}
          </div>
          {page.photos[sel.index] && (
            <CropControls
              crop={{ ...DEFAULT_CROP, ...page.crops?.[sel.index] }}
              onChange={(crop) => setCrop(sel.index, crop)}
            />
          )}
        </>
      )}
      {selItem && (
        <>
                  <h3>
                    {selItem.type === 'label'
                      ? '글씨 라벨'
                      : selItem.type === 'photo'
                        ? FRAMES[selItem.frame]?.name
                        : STICKERS[selItem.kind]?.name}
                  </h3>
                  {selItem.type === 'photo' && (
                    <PhotoFramePanel
                      item={selItem}
                      sel={sel}
                      onSel={setSel}
                      onPick={(hole) => pickPhotoFor({ item: selItem.id, hole })}
                      onChange={(patch) => updateItem(selItem.id, patch)}
            />
          )}
                  {selItem.type !== 'photo' && !fixedColor(selItem.kind) && (
            <ColorPicker
              colors={FELT_COLORS}
              value={selItem.color}
              onChange={(color) => updateItem(selItem.id, { color })}
            />
          )}
          {STICKERS[selItem.kind]?.thread && (
            <>
              <h3>실 색</h3>
              <ColorPicker
                colors={FELT_COLORS}
                value={selItem.thread ?? STICKERS[selItem.kind].thread}
                onChange={(thread) => updateItem(selItem.id, { thread })}
              />
              <h3>무늬</h3>
              <div className="row">
                {BUTTON_PATTERNS.map((pt) => (
                  <button
                    key={pt.key}
                    type="button"
                    className={(selItem.pattern ?? 'none') === pt.key ? 'is-active' : ''}
                    onClick={() => updateItem(selItem.id, { pattern: pt.key })}
                  >
                    {pt.name}
                  </button>
                ))}
              </div>
            </>
          )}
          {STICKERS[selItem.kind]?.group === 'letters' && (
            <>
              <h3>흰 테두리</h3>
              <div className="row">
                {[
                  [false, '없음'],
                  [true, '있음'],
                ].map(([on, name]) => (
                  <button
                    key={name}
                    type="button"
                    className={Boolean(selItem.border) === on ? 'is-active' : ''}
                    onClick={() => updateItem(selItem.id, { border: on })}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="row">
            <button type="button" onClick={() => reorderItem(selItem.id, true)}>맨 앞으로</button>
            <button type="button" onClick={() => lockItem(selItem.id)}>잠그기</button>
            <button type="button" onClick={() => reorderItem(selItem.id, false)}>맨 뒤로</button>
            <button type="button" onClick={() => updateItem(selItem.id, { rot: 0 })}>똑바로</button>
            <button type="button" className="danger" onClick={() => removeItem(selItem.id)}>지우기</button>
          </div>
        </>
      )}
    </div>
  )

  const tabPanel = (
    <div className="panel-box">
      {tab === 'template' && (
        <TemplatePicker
          page={page}
          pages={book.pages}
          defaultTheme={book.title}
          onApply={applyTemplate}
          onAdd={addTemplatePage}
        />
      )}

            {tab === 'photo' && (
              <>
                <h3>사진 틀 (페이지에 놓고 사진을 넣어요)</h3>
                <div className="frame-grid">
                  {FRAME_KEYS.map((key) => (
                    <button key={key} type="button" className="frame-thumb" onClick={() => addPhotoFrame(key)}>
                      <img src={FRAMES[key].src} alt="" />
                      <span className="frame-thumb__name">{FRAMES[key].name}</span>
                    </button>
                  ))}
                </div>
              </>
      )}

      {tab === 'bg' && (
        <>
          <h3>배경 색</h3>
          <BgPicker
            value={page.bg.color}
            onChange={(color) => updatePage((p) => ({ ...p, bg: { ...p.bg, color } }))}
          />
          <h3>무늬</h3>
          <div className="row">
            {PATTERNS.map((pt) => (
              <button
                key={pt.key}
                type="button"
                className={pt.key === (bgPattern(page.bg.pattern) ? page.bg.pattern : 'none') ? 'is-active' : ''}
                onClick={() => updatePage((p) => ({ ...p, bg: { ...p.bg, pattern: pt.key } }))}
              >
                {pt.name}
              </button>
            ))}
          </div>
        </>
      )}

      {tab === 'sticker' && (
        <>
          {stickerTab !== 'christmas' && stickerTab !== 'stitch' && (
            <>
              <h3>스티커 색 (고르지 않으면 기본 색)</h3>
              <ColorPicker colors={FELT_COLORS} value={stickerColor} onChange={setStickerColor} allowNone />
            </>
          )}
          <div className="sticker-groups">
            {STICKER_GROUPS.map((g) => (
              <button
                key={g.key}
                type="button"
                className={`theme-chip${g.key === stickerTab ? ' is-active' : ''}`}
                onClick={() => setStickerTab(g.key)}
              >
                {g.name}
              </button>
            ))}
          </div>
          <div className={`sticker-grid${stickerTab === 'letters' ? ' sticker-grid--letters' : ''}`}>
            {STICKER_KEYS.filter((k) => stickerGroup(k) === stickerTab).map((k) => (
              <button
                key={k}
                type="button"
                title={STICKERS[k].name}
                onClick={() => addItem(newSticker(k, (fixedColor(k) ? null : stickerColor) ?? STICKERS[k].color))}
              >
                <Sticker kind={k} color={stickerColor ?? STICKERS[k].color} />
              </button>
            ))}
          </div>
        </>
      )}

      {tab === 'layers' && (
        <LayerList
          items={page.items}
          selectedId={selItem?.id}
          onSelect={(id) => setSel({ kind: 'item', id })}
          onMove={moveLayer}
          onToggleLock={(it) => updateItem(it.id, { locked: !it.locked })}
        />
      )}

      {tab === 'text' && (
        <>
          <h3>라벨에 쓸 글</h3>
          <input
            className="text-input"
            value={labelText}
            maxLength={30}
            onChange={(e) => setLabelText(e.target.value)}
          />
          <h3>라벨 색</h3>
          <ColorPicker colors={FELT_COLORS} value={labelColor} onChange={setLabelColor} />
          <button
            type="button"
            className="felt-button stitched add-label"
            disabled={!labelText.trim()}
            onClick={() => addItem(newLabel(labelText.trim(), labelColor))}
          >
            라벨 붙이기
          </button>
        </>
      )}
    </div>
  )

  const pageThumbs = (
    <>
      {book.pages.map((p, i) => (
        <button
          key={p.id}
          type="button"
          className={`page-thumb${i === pageIdx ? ' is-active' : ''}`}
          onClick={() => goToPage(i)}
        >
          <Page page={p} />
          <span>{i === 0 ? '표지' : i}</span>
        </button>
      ))}
      <button type="button" className="page-thumb page-thumb--add" onClick={addPage}>
        + 페이지
      </button>
    </>
  )

  const drawerHeight =
    drawerDrag != null ? `${drawerDrag}px` : drawer === 'half' ? '46dvh' : drawer === 'full' ? '80dvh' : undefined

  function gripDown(e) {
    grip.current = { y: e.clientY, h: e.currentTarget.parentElement.offsetHeight }
    gripMoved.current = false
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function gripMove(e) {
    const g = grip.current
    if (!g) return
    const dy = e.clientY - g.y
    if (Math.abs(dy) > 6) gripMoved.current = true
    if (gripMoved.current) setDrawerDrag(Math.max(64, Math.min(window.innerHeight * 0.9, g.h - dy)))
  }

  function gripUp(e) {
    const g = grip.current
    grip.current = null
    if (!g || !gripMoved.current) return
    const h = g.h - (e.clientY - g.y)
    const vh = window.innerHeight
    const stops = [
      ['peek', 90],
      ['half', vh * 0.46],
      ['full', vh * 0.8],
    ]
    const [nearest] = stops.reduce((a, b) => (Math.abs(b[1] - h) < Math.abs(a[1] - h) ? b : a))
    setDrawer(nearest)
    setDrawerDrag(null)
  }

  function gripClick() {
    if (gripMoved.current) return
    setDrawer((d) => (d === 'peek' ? 'half' : 'peek'))
  }

  function onTabClick(key) {
    setDrawerView('tabs')
    if (tab === key && drawer !== 'peek') {
      setDrawer('peek')
      return
    }
    setTab(key)
    if (drawer === 'peek') setDrawer('half')
  }

  function openSelPanel() {
    setDrawerView('sel')
    if (drawer === 'peek') setDrawer('half')
  }

  const lockedCount = page.items.filter((it) => it.locked).length

  const header = (
    <header className="editor__bar felt-bg felt-bg--green">
      <Link to="/books" className="editor__home" title="내 펠트북">펠트북</Link>
      <input
        className="editor__title"
        value={book.title}
        onChange={(e) => setBook((b) => ({ ...b, title: e.target.value }))}
        aria-label="펠트북 제목"
      />
      <span className={`editor__save editor__save--${saveState}`}>
        {uploading
          ? '사진 올리는 중…'
          : saveState === 'saving'
            ? '저장 중…'
            : saveState === 'error'
              ? '저장 실패'
              : '저장됨'}
      </span>
      <button type="button" className="editor__help" onClick={() => setGuide(true)} aria-label="사용법 보기" title="사용법">?</button>
      <button type="button" className="editor__share" onClick={copyShareLink}>
        {copied ? '복사됨!' : compact ? '공유' : '공유 링크'}
      </button>
      <Link to={`/view/${book.id}`} className="editor__preview">미리보기</Link>
    </header>
  )

  const pageView = (
    <div ref={pageWrap} className="editor__page-wrap">
      <Page
        page={page}
        editable
        tapSelect={compact}
        selection={sel}
        onSelect={setSel}
        onSlotClick={onSlotClick}
        onItemChange={updateItem}
        onCropChange={setCrop}
      />
    </div>
  )

  const pageOrderTools = (
    <div className="editor__page-tools">
      <button type="button" onClick={() => movePage(-1)} disabled={pageIdx === 0}>◀ 앞으로</button>
      <span>
        {pageIdx + 1} / {book.pages.length}
      </span>
      <button type="button" onClick={() => movePage(1)} disabled={pageIdx === book.pages.length - 1}>뒤로 ▶</button>
      <button type="button" onClick={deletePage} disabled={book.pages.length <= 1}>페이지 지우기</button>
      {!compact && lockedCount > 0 && (
        <button type="button" onClick={unlockAll}>잠긴 것 {lockedCount}개 풀기</button>
      )}
    </div>
  )

  if (compact) {
    const showSel = drawerView === 'sel' && selPanel
    return (
      <div className={`editor editor--compact editor--drawer-${drawer}`}>
        {header}
        <section className="editor__stage">
          <PanZoom resetKey={page.id}>{pageView}</PanZoom>
          <div className="quickbar">
            {selItem ? (
              <>
                <button type="button" onClick={() => openSelPanel()}>
                  {selItem.type === 'photo' ? '사진' : fixedColor(selItem.kind) && selItem.type !== 'label' ? '꾸미기' : '색·꾸미기'}
                </button>
                <button type="button" onClick={() => reorderItem(selItem.id, true)}>맨 앞</button>
                <button type="button" onClick={() => reorderItem(selItem.id, false)}>맨 뒤</button>
                <button type="button" onClick={() => updateItem(selItem.id, { rot: 0 })}>똑바로</button>
                <button type="button" onClick={() => lockItem(selItem.id)}>잠그기</button>
                <button type="button" className="danger" onClick={() => removeItem(selItem.id)}>지우기</button>
              </>
            ) : sel?.kind === 'slot' ? (
              <>
                <button type="button" onClick={() => pickPhoto(sel.index)}>
                  {page.photos[sel.index] ? '사진 바꾸기' : '사진 넣기'}
                </button>
                {page.photos[sel.index] && (
                  <>
                    <button type="button" onClick={() => openSelPanel()}>위치·확대</button>
                    <button type="button" className="danger" onClick={() => removePhoto(sel.index)}>사진 빼기</button>
                  </>
                )}
              </>
            ) : (
              <>
                <button type="button" aria-label="이전 페이지" onClick={() => goToPage(pageIdx - 1)} disabled={pageIdx === 0}>◀</button>
                <span className="quickbar__count">
                  {pageIdx === 0 ? '표지' : `${pageIdx}쪽`} · {pageIdx + 1} / {book.pages.length}
                </span>
                <button type="button" aria-label="다음 페이지" onClick={() => goToPage(pageIdx + 1)} disabled={pageIdx === book.pages.length - 1}>▶</button>
                {lockedCount > 0 && (
                  <button type="button" onClick={unlockAll}>잠금 풀기 {lockedCount}</button>
                )}
              </>
            )}
          </div>
        </section>

        <div className={`drawer drawer--${drawer}${drawerDrag != null ? ' is-dragging' : ''}`} style={{ height: drawerHeight }}>
          <div
            className="drawer__grip"
            onPointerDown={gripDown}
            onPointerMove={gripMove}
            onPointerUp={gripUp}
            onPointerCancel={gripUp}
            onClick={gripClick}
            role="button"
            aria-label="서랍 올리고 내리기"
          >
            <span />
          </div>
          {showSel ? (
            <div className="drawer__selhead">
              <strong>{sel.kind === 'slot' ? '사진 틀' : selItem?.type === 'label' ? '글씨 라벨' : selItem?.type === 'photo' ? FRAMES[selItem.frame]?.name : STICKERS[selItem?.kind]?.name}</strong>
              <button type="button" onClick={() => setDrawerView('tabs')}>완료</button>
            </div>
          ) : (
            <nav className="tabs drawer__tabs">
              {[...TABS, { key: 'pages', name: '페이지' }].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  className={tab === t.key && drawer !== 'peek' ? 'is-active' : ''}
                  onClick={() => onTabClick(t.key)}
                >
                  {t.name}
                </button>
              ))}
            </nav>
          )}
          <div className="drawer__body">
            {showSel
              ? selPanel
              : tab === 'pages'
                ? (
                  <div className="panel-box">
                    <div className="drawer__pages">{pageThumbs}</div>
                    {pageOrderTools}
                  </div>
                  )
                : tabPanel}
          </div>
        </div>

        <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
        {guide && <Guide onClose={closeGuide} />}
      </div>
    )
  }

  return (
    <div className="editor">
      {header}

      <div className="editor__body">
        <section className="editor__stage">
          {pageView}
          {pageOrderTools}
        </section>

        <aside className="editor__panel">
          {selPanel}

          <nav className="tabs">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                className={tab === t.key ? 'is-active' : ''}
                onClick={() => setTab(t.key)}
              >
                {t.name}
              </button>
            ))}
          </nav>

          {tabPanel}
        </aside>
      </div>

      <footer className="editor__pages">{pageThumbs}</footer>

      <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
      {guide && <Guide onClose={closeGuide} />}
    </div>
  )
}

// Ready-made pages: pick a theme, then one of its pages. It either dresses
// the current page or is added as a new page after it. Template admins also
// get a box to save pages of this book as templates, and can delete them.
function TemplatePicker({ page, pages, defaultTheme, onApply, onAdd }) {
  const { groups, admin, error, added, remove } = useTemplates()
  const [chosen, setChosen] = useState(page.template ?? null)
  const [asNewPage, setAsNewPage] = useState(false)
  const group = groups?.find((g) => g.theme === chosen) ?? groups?.[0]

  async function onDelete(t) {
    if (!confirm('이 템플릿을 지울까요? 이미 이 템플릿으로 꾸민 페이지는 그대로 남습니다.')) return
    try {
      await remove(t.id)
    } catch {
      alert('템플릿을 지우지 못했습니다.')
    }
  }

  return (
    <>
      {admin && (
        <TemplateSaver
          page={page}
          pages={pages}
          themes={groups?.map((g) => g.theme) ?? []}
          defaultTheme={group?.theme ?? defaultTheme}
          onSaved={(rows) => {
            added(rows)
            setChosen(rows[0].theme)
          }}
        />
      )}
      {error && <p className="template-hint">템플릿을 불러오지 못했습니다.</p>}
      {!groups && !error && <p className="template-hint">불러오는 중…</p>}
      {groups?.length === 0 && <p className="template-hint">아직 준비된 템플릿이 없습니다.</p>}
      {group && (
        <>
          <p className="template-hint">꾸미기가 끝난 페이지입니다. 골라서 사진만 넣으면 됩니다.</p>
          <div className="theme-chips">
            {groups.map((g) => (
              <button
                key={g.theme}
                type="button"
                className={`theme-chip${g === group ? ' is-active' : ''}`}
                onClick={() => setChosen(g.theme)}
              >
                <span className="theme-chip__dots" aria-hidden="true">
                  {g.colors.map((c) => (
                    <span key={c} style={{ background: c }} />
                  ))}
                </span>
                {g.theme}
              </button>
            ))}
          </div>
          <div className="template-mode" role="group" aria-label="템플릿 쓰는 방법">
            <button type="button" className={asNewPage ? '' : 'is-active'} onClick={() => setAsNewPage(false)}>
              지금 페이지에 입히기
            </button>
            <button type="button" className={asNewPage ? 'is-active' : ''} onClick={() => setAsNewPage(true)}>
              새 페이지로 추가
            </button>
          </div>
          <div className="template-grid">
            {group.templates.map((t) => (
              <div key={t.id} className="template-card">
                <button
                  type="button"
                  className="template-card__pick"
                  onClick={() => (asNewPage ? onAdd(t) : onApply(t))}
                  title={t.name}
                >
                  <span className="template-card__page">
                    <TemplateThumb template={t} />
                  </span>
                  <span className="template-card__name">{t.name}</span>
                </button>
                {admin && (
                  <button type="button" className="template-card__delete" onClick={() => onDelete(t)} aria-label="템플릿 지우기">
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </>
  )
}

// Saves this page, or every page of the book, under a theme name.
function TemplateSaver({ page, pages, themes, defaultTheme, onSaved }) {
  const [theme, setTheme] = useState(defaultTheme ?? '')
  const [state, setState] = useState('')

  async function save(list) {
    const name = theme.trim()
    if (!name) return
    setState('saving')
    try {
      const rows = await saveTemplates(
        list.map((p) => ({ theme: name, name: LAYOUTS[p.layout]?.name ?? '', page: pageToTemplate(p) })),
      )
      onSaved(rows)
      setState('saved')
      setTimeout(() => setState(''), 2000)
    } catch {
      setState('error')
    }
  }

  return (
    <div className="template-save">
      <h3>템플릿으로 저장 (관리자만 보임)</h3>
      <input
        className="text-input"
        list="template-themes"
        value={theme}
        maxLength={30}
        placeholder="테마 이름 (예: 빈티지 크리스마스)"
        onChange={(e) => setTheme(e.target.value)}
      />
      <datalist id="template-themes">
        {themes.map((t) => (
          <option key={t} value={t} />
        ))}
      </datalist>
      <div className="row">
        <button type="button" disabled={!theme.trim() || state === 'saving'} onClick={() => save([page])}>
          이 페이지 저장
        </button>
        <button type="button" disabled={!theme.trim() || state === 'saving'} onClick={() => save(pages)}>
          모든 페이지 저장 ({pages.length}쪽)
        </button>
      </div>
      {state === 'saving' && <p className="template-hint">저장 중…</p>}
      {state === 'saved' && <p className="template-hint">저장했습니다.</p>}
      {state === 'error' && <p className="template-hint">저장하지 못했습니다.</p>}
    </div>
  )
}

// Controls for the selected placed frame: pick a window (frames with several),
// put in / change / take out its photo, and move or zoom the photo in it.
function PhotoFramePanel({ item, sel, onSel, onPick, onChange }) {
  const holes = FRAMES[item.frame]?.holes ?? [null]
  const hole = Math.min(sel.hole ?? 0, holes.length - 1)
  const photo = item.photos?.[hole]
  return (
    <>
      {holes.length > 1 && (
        <>
          <p className="crop-controls__hint">틀에서 칸을 누르거나 아래에서 고르세요.</p>
          <div className="row">
            {holes.map((_, i) => (
              <button
                key={i}
                type="button"
                className={i === hole ? 'is-active' : ''}
                onClick={() => onSel({ ...sel, hole: i })}
              >
                {i + 1}칸{item.photos?.[i] ? '' : ' (비어 있음)'}
              </button>
            ))}
          </div>
        </>
      )}
      <div className="row">
        <button type="button" onClick={() => onPick(hole)}>
          {photo ? '사진 바꾸기' : '사진 넣기'}
        </button>
        {photo && (
          <button type="button" className={sel.crop ? 'is-active' : ''} onClick={() => onSel({ ...sel, crop: !sel.crop })}>
            {sel.crop ? '위치 맞추기 끝' : '사진 위치 맞추기'}
          </button>
        )}
        {photo && (
          <button
            type="button"
            onClick={() => onChange({ photos: withIndex(item.photos, hole, undefined), crops: withIndex(item.crops, hole, undefined) })}
          >
            사진 빼기
          </button>
        )}
      </div>
      {photo && sel.crop && (
        <CropControls
          crop={{ ...DEFAULT_CROP, ...item.crops?.[hole] }}
          onChange={(crop) => onChange({ crops: withIndex(item.crops, hole, crop) })}
        />
      )}
    </>
  )
}

// Crops are stored per slot index, next to photos. Old books have no crops (= centred).
function withCrop(crops, i, crop) {
  const next = [...(crops ?? [])]
  next[i] = crop
  return next
}

function CropControls({ crop, onChange }) {
  const moved = crop.x !== 50 || crop.y !== 50 || crop.z !== 1
  return (
    <div className="crop-controls">
      <p className="crop-controls__hint">사진을 끌어서 위치를 옮기고, 막대나 두 손가락으로 크기를 맞추세요.</p>
      <label className="crop-controls__zoom">
        <span>작게</span>
        <input
          type="range"
          min="1"
          max={MAX_ZOOM}
          step="0.01"
          value={crop.z}
          onChange={(e) => onChange({ ...crop, z: Number(e.target.value) })}
          aria-label="사진 확대"
        />
        <span>크게</span>
      </label>
      <button type="button" disabled={!moved} onClick={() => onChange(DEFAULT_CROP)}>
        처음 위치로
      </button>
    </div>
  )
}

// Shows the felt palette. A colour already in use that the palette lacks
// (e.g. from an older book) is shown first, so the current choice stays visible.
// Page background: the short felt set from lib/backgrounds.js. A page that
// still has an older colour shows it first so it stays visible as the choice.
function BgPicker({ value, onChange }) {
  const known = BACKGROUNDS.some((bg) => bg.color === value)
  const shown = value && !known ? [{ key: 'current', name: '지금 색', color: value }, ...BACKGROUNDS] : BACKGROUNDS
  return (
    <div className="bg-swatches">
      {shown.map((bg) => {
        const tex = bgTexture(bg.color)
        return (
          <button
            key={bg.key}
            type="button"
            className={`bg-swatch${value === bg.color ? ' is-active' : ''}`}
            onClick={() => onChange(bg.color)}
          >
            <span
              className="bg-swatch__chip felt-bg"
              style={{ '--felt-bg': bg.color, ...(tex && { backgroundImage: `url("${tex}")`, backgroundSize: 'cover' }) }}
            />
            <span className="bg-swatch__name">{bg.name}</span>
          </button>
        )
      })}
    </div>
  )
}

function ColorPicker({ colors, value, onChange, allowNone = false }) {
  const shown = value && !colors.includes(value) ? [value, ...colors] : colors
  return (
    <div className="colors">
      {allowNone && (
        <button
          type="button"
          className={`color color--none${value == null ? ' is-active' : ''}`}
          onClick={() => onChange(null)}
          title="기본 색"
        />
      )}
      {shown.map((c) => (
        <button
          key={c}
          type="button"
          className={`color${value === c ? ' is-active' : ''}`}
          style={{ background: c }}
          onClick={() => onChange(c)}
          aria-label={c}
        />
      ))}
    </div>
  )
}

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setMatches(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [query])
  return matches
}

// Remembered, so the thumbnails are not redone on every step of a drag.
const TemplateThumb = memo(function TemplateThumb({ template }) {
  return <Page page={{ ...template.page, photos: [] }} />
})

// Stickers and labels of the page, front-most first. Tapping a row selects the
// item even when it is hidden under others or locked.
function LayerList({ items, selectedId, onSelect, onMove, onToggleLock }) {
  if (!items.length) return <p className="layer-empty">아직 붙인 스티커나 글씨가 없습니다.</p>
  const rows = items.map((it, i) => ({ it, i })).reverse()
  return (
    <ul className="layers">
      {rows.map(({ it, i }) => (
        <li key={it.id} className={`layer${it.id === selectedId ? ' is-active' : ''}${it.locked ? ' is-locked' : ''}`}>
          <button type="button" className="layer__pick" onClick={() => onSelect(it.id)}>
            <span className="layer__thumb">
              {it.type === 'label' ? (
                <span className="layer__label" style={{ background: it.color }}>가</span>
              ) : it.type === 'photo' ? (
                <img className="layer__frame" src={FRAMES[it.frame]?.src} alt="" />
              ) : (
                <Sticker kind={it.kind} color={it.color} thread={it.thread} pattern={it.pattern} border={it.border} />
              )}
            </span>
            <span className="layer__name">{it.type === 'label' ? it.text || '글씨' : it.type === 'photo' ? FRAMES[it.frame]?.name ?? '사진 틀' : STICKERS[it.kind]?.name ?? '스티커'}</span>
          </button>
          <button type="button" aria-label="앞으로" onClick={() => onMove(it.id, 1)} disabled={i === items.length - 1}>▲</button>
          <button type="button" aria-label="뒤로" onClick={() => onMove(it.id, -1)} disabled={i === 0}>▼</button>
          <button type="button" className={it.locked ? 'is-active' : ''} onClick={() => onToggleLock(it)}>
            {it.locked ? '잠김' : '잠금'}
          </button>
        </li>
      ))}
    </ul>
  )
}
