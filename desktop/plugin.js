// One button above each agent's project folders: hide them all / show them all.
// Display only: nothing is archived or deleted.
const ID = 'hide-folders'
const KEY = 'hermes.hideFolders'
const LIST = '[data-slot="portal-agent-projects"]'
const ITEM = '[data-slot="portal-project-item"]'

const MESSAGES = {
  en: { show: n => `Show folders (${n})`, hide: n => `Hide folders (${n})` },
  es: { show: n => `Mostrar carpetas (${n})`, hide: n => `Ocultar carpetas (${n})` },
  de: { show: n => `Ordner anzeigen (${n})`, hide: n => `Ordner ausblenden (${n})` },
  fr: { show: n => `Afficher les dossiers (${n})`, hide: n => `Masquer les dossiers (${n})` },
  ja: { show: n => `フォルダーを表示 (${n})`, hide: n => `フォルダーを隠す (${n})` },
  ru: { show: n => `Показать папки (${n})`, hide: n => `Скрыть папки (${n})` },
  zh: { show: n => `显示文件夹 (${n})`, hide: n => `隐藏文件夹 (${n})` },
  'zh-hant': { show: n => `顯示資料夾 (${n})`, hide: n => `隱藏資料夾 (${n})` },
  ar: { show: n => `إظهار المجلدات (${n})`, hide: n => `إخفاء المجلدات (${n})` }
}

function start(t) {
  let hidden = localStorage.getItem(KEY) !== '0'

  const style = document.createElement('style')
  style.textContent = `
    [data-hide-folders="hidden"] + ${LIST} { display: none !important; }
    .hide-folders { display: flex; align-items: center; gap: 6px; width: 100%; padding-block: 5px; padding-inline: 17.13px 10px;
      font-size: 0.75rem; text-align: start; cursor: pointer; border-radius: 6px;
      color: var(--ui-text-tertiary); }
    .hide-folders:hover { background: var(--chrome-action-hover); color: var(--ui-text-secondary); }
  `
  document.head.append(style)

  const paint = () => {
    document.querySelectorAll(LIST).forEach(list => {
      let button = list.previousElementSibling
      if (!button?.classList.contains('hide-folders')) {
        button = document.createElement('button')
        button.type = 'button'
        button.className = 'hide-folders'
        button.onclick = event => {
          event.stopPropagation()
          hidden = !hidden
          localStorage.setItem(KEY, hidden ? '1' : '0')
          paint()
        }
        list.before(button)
      }
      const count = list.querySelectorAll(ITEM).length
      const label = `${hidden ? '▸' : '▾'} ${t(hidden ? 'show' : 'hide', count)}`
      const state = hidden ? 'hidden' : 'shown'
      // Write only on change, or the observer below would loop on its own edits.
      if (button.textContent !== label) button.textContent = label
      if (button.dataset.hideFolders !== state) button.dataset.hideFolders = state
    })
    document.querySelectorAll('.hide-folders').forEach(button => {
      if (!button.nextElementSibling?.matches(LIST)) button.remove()
    })
  }

  let queued = false
  const observer = new MutationObserver(() => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => { queued = false; paint() })
  })
  // characterData and lang: a language switch must repaint the label.
  observer.observe(document.body, { childList: true, characterData: true, subtree: true })
  observer.observe(document.documentElement, { attributeFilter: ['lang', 'dir'] })
  paint()

  return () => {
    observer.disconnect()
    style.remove()
    document.querySelectorAll('.hide-folders').forEach(button => button.remove())
  }
}

export default {
  id: ID,
  name: 'Hide folders',
  register(ctx) {
    ctx.i18n.register(MESSAGES)
    const stop = start((key, count) => ctx.i18n.t(key, count))
    ctx.onDispose?.(stop)
  }
}
