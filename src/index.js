import headerHtml from "./partials/header.html";
import footerHtml from "./partials/footer.html";

/*
 * 共通部分（ヘッダー・メニュー・フッター・固定通話バー）の差し込み
 *
 * 各ページには次の目印だけを書いておき、配信時にここで中身に置き換える。
 *   <div data-include="header" data-current="/blog/" data-variant="recruit"></div>
 *   <div data-include="footer" data-variant="recruit"></div>
 *
 * - data-current : ヘッダーのナビで「表示中」にするリンクの href（省略可）
 * - data-variant : "recruit" で採用ページ用（応募ボタン）。省略時は通常版
 *
 * 中身は src/partials/*.html。{{action}} と {{callbar_sub}} は下の VARIANTS で埋める。
 */
const MAIL_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>';

const VARIANTS = {
  default: {
    action: '<a class="cd-btn cd-btn--primary cd-btn--plain" href="/contact/">お問い合わせ</a>',
    callbar_sub: `<a class="cd-callbar__sub" href="/contact/">${MAIL_ICON}メールで相談</a>`,
  },
  recruit: {
    action: '<a class="cd-btn cd-btn--green cd-btn--plain" href="#entry">応募する</a>',
    callbar_sub: `<a class="cd-callbar__sub" href="#entry">${MAIL_ICON}応募する</a>`,
  },
};

function fill(template, variant) {
  const slots = VARIANTS[variant] || VARIANTS.default;
  return template.trimEnd().replace(/\{\{(\w+)\}\}/g, (m, key) => slots[key] ?? m);
}

function renderHeader(current, variant) {
  let html = fill(headerHtml, variant);
  if (current) {
    // 表示中の印はヘッダーのナビ（最初の </nav> まで）だけに付ける
    const end = html.indexOf("</nav>");
    const nav = html.slice(0, end).replace(`<a href="${current}">`, `<a href="${current}" aria-current="page">`);
    html = nav + html.slice(end);
  }
  return html;
}

const rewriter = new HTMLRewriter().on("div[data-include]", {
  element(el) {
    const name = el.getAttribute("data-include");
    const variant = el.getAttribute("data-variant");
    if (name === "header") {
      el.replace(renderHeader(el.getAttribute("data-current"), variant), { html: true });
    } else if (name === "footer") {
      el.replace(fill(footerHtml, variant), { html: true });
    }
  },
});

async function serve(request, env) {
  const url = new URL(request.url);
  if (url.pathname.endsWith("/") || url.pathname.endsWith(".html")) {
    // 以前の ETag で 304 が返ると共通部分の更新が反映されないため、ページは常に本体を取得する
    request = new Request(request);
    request.headers.delete("If-None-Match");
    request.headers.delete("If-Modified-Since");
  }
  const res = await env.ASSETS.fetch(request);
  const type = res.headers.get("Content-Type") || "";
  if (!type.includes("text/html")) return res;
  const out = rewriter.transform(res);
  const headers = new Headers(out.headers);
  // 共通部分だけ変わってもページの ETag は変わらないため、古い表示が残らないよう外す
  headers.delete("ETag");
  return new Response(out.body, { status: out.status, statusText: out.statusText, headers });
}

export default {
  async fetch(request, env) {
    const user = env.BASIC_AUTH_USER;
    const pass = env.BASIC_AUTH_PASSWORD;

    // 認証情報が未設定の場合は認証なしで公開(従来の挙動と同じ)
    if (!user || !pass) {
      return serve(request, env);
    }

    const authHeader = request.headers.get("Authorization");

    if (authHeader) {
      const [scheme, encoded] = authHeader.split(" ");
      if (scheme === "Basic" && encoded) {
        try {
          const decoded = atob(encoded);
          const separatorIndex = decoded.indexOf(":");
          const suppliedUser = decoded.substring(0, separatorIndex);
          const suppliedPass = decoded.substring(separatorIndex + 1);

          if (suppliedUser === user && suppliedPass === pass) {
            return serve(request, env);
          }
        } catch (e) {
          // 不正なBase64は認証失敗として扱う
        }
      }
    }

    return new Response("Authentication required.", {
      status: 401,
      headers: {
        "WWW-Authenticate": 'Basic realm="Restricted", charset="UTF-8"',
      },
    });
  },
};
