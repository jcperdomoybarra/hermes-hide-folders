// One button above each agent's projects: hide them all / show them all.
// Display only: nothing is archived or deleted.
const ID = 'hide-folders'
const KEY = 'hermes.hideFolders'
const LIST = '[data-slot="portal-agent-projects"]'
const ITEM = '[data-slot="portal-project-item"]'

const MESSAGES = {
  en: { show: n => `Show projects (${n})`, hide: n => `Hide projects (${n})` },
  es: { show: n => `Mostrar proyectos (${n})`, hide: n => `Ocultar proyectos (${n})` },
  de: { show: n => `Projekte anzeigen (${n})`, hide: n => `Projekte ausblenden (${n})` },
  fr: { show: n => `Afficher les projets (${n})`, hide: n => `Masquer les projets (${n})` },
  ja: { show: n => `プロジェクトを表示 (${n})`, hide: n => `プロジェクトを隠す (${n})` },
  ru: { show: n => `Показать проекты (${n})`, hide: n => `Скрыть проекты (${n})` },
  zh: { show: n => `显示项目 (${n})`, hide: n => `隐藏项目 (${n})` },
  'zh-hant': { show: n => `顯示專案 (${n})`, hide: n => `隱藏專案 (${n})` },
  ar: { show: n => `إظهار المشاريع (${n})`, hide: n => `إخفاء المشاريع (${n})` }
}

function start(t) {
  // A hot reload must not leave the previous copy painting over this one.
  window.__hideFoldersStop?.()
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

  return (window.__hideFoldersStop = () => {
    observer.disconnect()
    style.remove()
    document.querySelectorAll('.hide-folders').forEach(button => button.remove())
  })
}

export default {
  id: ID,
  name: 'Hide projects',
  register(ctx) {
    ctx.i18n.register(MESSAGES)
    const stop = start((key, count) => ctx.i18n.t(key, count))
    ctx.onDispose?.(stop)
  }
}
