/* ==========================================================================
   语录滚动条组件 — 固定在页面顶部，轮播显示 content/语录.md 中的内容
   ==========================================================================
   功能：
   - 构建时从 content/语录.md 读取语录（空行分隔）
   - position: fixed 固定在页面顶部，不随滚动移动
   - 每 20 秒自动切换到下一条语录

   修改指引：
   - 更换语录源：修改 quotesPath 路径（第 7 行）
   - 调整轮播间隔：修改 setInterval 的第二个参数（第 110 行，单位毫秒）
   - 调整条高度/样式：修改 Quotes.css 中 .quotes-banner 的 height 等属性（第 41-96 行）
     → 注意：修改 height 后必须同步更新 custom.scss 中 .page 的 padding-top 值
   - 去掉弹窗中显示：.popover .quotes-banner { display: none !important; }（第 66 行）
   ========================================================================== */

import fs from "fs"
import path from "path"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"

const Quotes: QuartzComponent = ({ fileData, displayClass }: QuartzComponentProps) => {
  const quotesPath = path.join(process.cwd(), "content", "语录.md")
  let quotes: string[] = []
  try {
    const content = fs.readFileSync(quotesPath, "utf-8")
    const withoutFrontmatter = content.replace(/^---[\s\S]*?---\n*/, "")
    quotes = withoutFrontmatter
      .split(/\n\s*\n/)
      .map((q) => q.trim())
      .filter((q) => q.length > 0)
  } catch {
    return null
  }

  if (quotes.length === 0) return null

  return (
    <div class={classNames(displayClass, "quotes-banner")}>
      <div class="quotes-container" data-total={quotes.length}>
        {quotes.map((quote, i) => (
          <div
            key={i}
            class={`quotes-item${i === 0 ? " active" : ""}`}
            data-index={i}
          >
            {quote.split("\n").map((line, j) => (
              <p key={j}>{line}</p>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

Quotes.css = `
/* ===== 语录条 ===== */
.quotes-banner {
  position: fixed;       /* 固定定位，不随滚动移动 */
  top: 0;
  left: 0;
  width: 100%;
  z-index: 999;          /* 确保在最上层 */
  height: 76px;          /* ★ 修改此值 → 同步修改 custom.scss 中 .page 的 padding-top */
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 1.5rem;
  text-align: center;
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--secondary) 18%, var(--light)) 0%,
    color-mix(in srgb, var(--tertiary) 12%, var(--light)) 100%
  );
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.10);
  box-sizing: border-box;
}

/* 弹窗/预览卡片中隐藏语录条 */
.popover .quotes-banner {
  display: none !important;
}

/* ===== 语录容器与轮播 ===== */
.quotes-container {
  width: 100%;
}

.quotes-item { display: none; }          /* 默认隐藏 */
.quotes-item.active { display: block; }  /* 当前激活的语录显示 */

/* 语录正文 */
.quotes-item p {
  margin: 0;
  line-height: 1.5;
  font-size: 0.95rem;
  font-weight: 700;     /* 加粗 */
  color: var(--darkgray);
}

/* 语录出处（最后一行） */
.quotes-item p:last-child {
  font-weight: 400;
  opacity: 0.65;
  font-size: 0.8rem;
  margin-top: 0.1em;
}
`

Quotes.afterDOMLoaded = `
(function() {
  /* 初始化语录轮播（每次只展示一条） */
  function initQuotes() {
    /* 清除上一次 SPA 切换遗留的定时器 */
    if (window.__quotesInterval) {
      clearInterval(window.__quotesInterval);
    }

    var container = document.querySelector('.quotes-container');
    if (!container) return;

    var items = container.querySelectorAll('.quotes-item');
    if (items.length < 2) {
      /* 只有一条或没有语录时，确保第一条可见即可 */
      if (items.length === 1) items[0].classList.add('active');
      return;
    }

    /* 重置状态：确保只有第一个元素有 active，防止 SPA 切换后多个同时显示 */
    items.forEach(function(el, i) {
      el.classList.toggle('active', i === 0);
    });

    var current = 0;
    window.__quotesInterval = setInterval(function() {
      items[current].classList.remove('active');
      current = (current + 1) % items.length;
      items[current].classList.add('active');
    }, 20000);  /* ← 修改此值调整轮播间隔（毫秒） */
  }

  /* 首次加载执行 */
  initQuotes();

  /* SPA 页面切换后重新初始化（Quartz 的全局导航事件） */
  document.addEventListener('nav', initQuotes);
})();
`

export default (() => Quotes) satisfies QuartzComponentConstructor
