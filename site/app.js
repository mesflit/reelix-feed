/* Reelix web — giriş gerektirmeden izleme. Veri: parçalı dizin (manifest.json + s/*.json, GitHub Action üretir). */
"use strict";

// ---------------------------------------------------------------- Diller
const I18N = {
  en: { saved: "Saved", allSaved: "All saved", noSaved: "Nothing saved yet.", views: "views", viewReplies: "View replies", hideReplies: "Hide replies", pinned: "Pinned", readMore: "Read more", showLess: "Show less", openInApp: "Open in app", forYou: "For You", latest: "Latest", search: "Search", language: "Language", getApp: "Get the app",
    searchHint: "Search reels, #tags, @users", commentOnGithub: "Comment on GitHub", comments: "comments",
    likeOnGithub: "Like on GitHub (sign-in required)", share: "Share", linkCopied: "Link copied",
    more: "more", less: "less", reels: "Reels", followers: "Followers", following: "Following", likes: "Likes",
    followOnGithub: "Follow on GitHub", noReels: "No reels yet.", noResults: "No results", accounts: "Accounts",
    trending: "Trending hashtags", popular: "Popular", noComments: "No comments yet.", loadError: "Couldn't load the feed. Check your connection and try again.",
    retry: "Try again", removed: "This video was removed", playError: "Couldn't play the video", back: "Back", sound: "Sound", system: "System default",
    originalAudio: "Original audio", audioPage: "Audio", audios: "Audio", reposts: "Reposts", noReposts: "No reposts yet.",
    duetWith: "Duet with", votes: "votes", voteOnGithub: "Vote in the app or on GitHub", original: "Original", cleanMode: "Clean display", exitCleanMode: "Exit clean display" },
  tr: { saved: "Kaydedilenler", allSaved: "Tüm kaydedilenler", noSaved: "Henüz kaydedilen yok.", views: "görüntülenme", viewReplies: "Yanıtları gör", hideReplies: "Yanıtları gizle", pinned: "Sabitlendi", readMore: "Devamını oku", showLess: "Daha az göster", openInApp: "Uygulamada aç", forYou: "Senin için", latest: "Yeni", search: "Ara", language: "Dil", getApp: "Uygulamayı indir",
    searchHint: "Reel, #etiket, @kullanıcı ara", commentOnGithub: "GitHub'da yorum yap", comments: "yorum",
    likeOnGithub: "GitHub'da beğen (giriş gerekir)", share: "Paylaş", linkCopied: "Link kopyalandı",
    more: "devamı", less: "daha az", reels: "Reel", followers: "Takipçi", following: "Takip", likes: "Beğeni",
    followOnGithub: "GitHub'da takip et", noReels: "Henüz reel yok.", noResults: "Sonuç yok", accounts: "Hesaplar",
    trending: "Gündemdeki etiketler", popular: "Popüler", noComments: "Henüz yorum yok.", loadError: "Akış yüklenemedi. Bağlantını kontrol edip tekrar dene.",
    retry: "Tekrar dene", removed: "Bu video kaldırılmış", playError: "Video oynatılamadı", back: "Geri", sound: "Ses", system: "Sistem dili",
    originalAudio: "Orijinal ses", audioPage: "Ses", audios: "Sesler", reposts: "Repostlar", noReposts: "Henüz yeniden paylaşım yok.",
    duetWith: "Düet:", votes: "oy", voteOnGithub: "Uygulamada veya GitHub'da oy ver", original: "Orijinal", cleanMode: "Temiz görünüm", exitCleanMode: "Temiz moddan çık" },
  es: { saved: "Guardados", allSaved: "Todo lo guardado", noSaved: "Aún no hay nada guardado.", views: "visualizaciones", viewReplies: "Ver respuestas", hideReplies: "Ocultar respuestas", pinned: "Fijado", readMore: "Leer más", showLess: "Mostrar menos", openInApp: "Abrir en la app", forYou: "Para ti", latest: "Recientes", search: "Buscar", language: "Idioma", getApp: "Descargar la app",
    searchHint: "Buscar reels, #etiquetas, @usuarios", commentOnGithub: "Comentar en GitHub", comments: "comentarios",
    likeOnGithub: "Me gusta en GitHub (requiere iniciar sesión)", share: "Compartir", linkCopied: "Enlace copiado",
    more: "más", less: "menos", reels: "Reels", followers: "Seguidores", following: "Siguiendo", likes: "Me gusta",
    followOnGithub: "Seguir en GitHub", noReels: "Aún no hay reels.", noResults: "Sin resultados", accounts: "Cuentas",
    trending: "Hashtags en tendencia", popular: "Populares", noComments: "Aún no hay comentarios.", loadError: "No se pudo cargar el feed. Revisa tu conexión e inténtalo de nuevo.",
    retry: "Reintentar", removed: "Este video fue eliminado", playError: "No se pudo reproducir el video", back: "Atrás", sound: "Sonido", system: "Predeterminado del sistema" },
  pt: { saved: "Salvos", allSaved: "Todos os salvos", noSaved: "Nada salvo ainda.", views: "visualizações", viewReplies: "Ver respostas", hideReplies: "Ocultar respostas", pinned: "Fixado", readMore: "Ler mais", showLess: "Mostrar menos", openInApp: "Abrir no app", forYou: "Para você", latest: "Recentes", search: "Buscar", language: "Idioma", getApp: "Baixar o app",
    searchHint: "Buscar reels, #tags, @usuários", commentOnGithub: "Comentar no GitHub", comments: "comentários",
    likeOnGithub: "Curtir no GitHub (requer login)", share: "Compartilhar", linkCopied: "Link copiado",
    more: "mais", less: "menos", reels: "Reels", followers: "Seguidores", following: "Seguindo", likes: "Curtidas",
    followOnGithub: "Seguir no GitHub", noReels: "Ainda não há reels.", noResults: "Nenhum resultado", accounts: "Contas",
    trending: "Hashtags em alta", popular: "Populares", noComments: "Ainda não há comentários.", loadError: "Não foi possível carregar o feed. Verifique sua conexão e tente novamente.",
    retry: "Tentar novamente", removed: "Este vídeo foi removido", playError: "Não foi possível reproduzir o vídeo", back: "Voltar", sound: "Som", system: "Padrão do sistema" },
  fr: { saved: "Enregistrés", allSaved: "Tous les enregistrés", noSaved: "Rien d’enregistré pour l’instant.", views: "vues", viewReplies: "Voir les réponses", hideReplies: "Masquer les réponses", pinned: "Épinglé", readMore: "Lire la suite", showLess: "Afficher moins", openInApp: "Ouvrir dans l’app", forYou: "Pour vous", latest: "Récents", search: "Rechercher", language: "Langue", getApp: "Télécharger l’app",
    searchHint: "Rechercher des reels, #tags, @utilisateurs", commentOnGithub: "Commenter sur GitHub", comments: "commentaires",
    likeOnGithub: "Aimer sur GitHub (connexion requise)", share: "Partager", linkCopied: "Lien copié",
    more: "plus", less: "moins", reels: "Reels", followers: "Abonnés", following: "Abonnements", likes: "J’aime",
    followOnGithub: "Suivre sur GitHub", noReels: "Aucun reel pour l’instant.", noResults: "Aucun résultat", accounts: "Comptes",
    trending: "Hashtags tendance", popular: "Populaires", noComments: "Aucun commentaire pour l’instant.", loadError: "Impossible de charger le fil. Vérifiez votre connexion et réessayez.",
    retry: "Réessayer", removed: "Cette vidéo a été supprimée", playError: "Impossible de lire la vidéo", back: "Retour", sound: "Son", system: "Langue du système" },
  de: { saved: "Gespeichert", allSaved: "Alle gespeicherten", noSaved: "Noch nichts gespeichert.", views: "Aufrufe", viewReplies: "Antworten ansehen", hideReplies: "Antworten ausblenden", pinned: "Angeheftet", readMore: "Weiterlesen", showLess: "Weniger anzeigen", openInApp: "In der App öffnen", forYou: "Für dich", latest: "Neu", search: "Suchen", language: "Sprache", getApp: "App holen",
    searchHint: "Reels, #Tags, @Nutzer suchen", commentOnGithub: "Auf GitHub kommentieren", comments: "Kommentare",
    likeOnGithub: "Auf GitHub liken (Anmeldung nötig)", share: "Teilen", linkCopied: "Link kopiert",
    more: "mehr", less: "weniger", reels: "Reels", followers: "Follower", following: "Folge ich", likes: "Likes",
    followOnGithub: "Auf GitHub folgen", noReels: "Noch keine Reels.", noResults: "Keine Ergebnisse", accounts: "Konten",
    trending: "Angesagte Hashtags", popular: "Beliebt", noComments: "Noch keine Kommentare.", loadError: "Feed konnte nicht geladen werden. Prüfe deine Verbindung und versuche es erneut.",
    retry: "Erneut versuchen", removed: "Dieses Video wurde entfernt", playError: "Video konnte nicht abgespielt werden", back: "Zurück", sound: "Ton", system: "Systemstandard" },
  it: { saved: "Salvati", allSaved: "Tutti i salvati", noSaved: "Ancora nulla di salvato.", views: "visualizzazioni", viewReplies: "Vedi risposte", hideReplies: "Nascondi risposte", pinned: "Fissato", readMore: "Leggi tutto", showLess: "Mostra meno", openInApp: "Apri nell’app", forYou: "Per te", latest: "Recenti", search: "Cerca", language: "Lingua", getApp: "Scarica l’app",
    searchHint: "Cerca reel, #tag, @utenti", commentOnGithub: "Commenta su GitHub", comments: "commenti",
    likeOnGithub: "Mi piace su GitHub (accesso richiesto)", share: "Condividi", linkCopied: "Link copiato",
    more: "altro", less: "meno", reels: "Reel", followers: "Follower", following: "Seguiti", likes: "Mi piace",
    followOnGithub: "Segui su GitHub", noReels: "Ancora nessun reel.", noResults: "Nessun risultato", accounts: "Account",
    trending: "Hashtag di tendenza", popular: "Popolari", noComments: "Ancora nessun commento.", loadError: "Impossibile caricare il feed. Controlla la connessione e riprova.",
    retry: "Riprova", removed: "Questo video è stato rimosso", playError: "Impossibile riprodurre il video", back: "Indietro", sound: "Audio", system: "Predefinita di sistema" },
  ru: { saved: "Сохранённое", allSaved: "Всё сохранённое", noSaved: "Пока ничего не сохранено.", views: "просмотров", viewReplies: "Показать ответы", hideReplies: "Скрыть ответы", pinned: "Закреплено", readMore: "Читать далее", showLess: "Свернуть", openInApp: "Открыть в приложении", forYou: "Для вас", latest: "Новое", search: "Поиск", language: "Язык", getApp: "Скачать приложение",
    searchHint: "Поиск рилсов, #тегов, @пользователей", commentOnGithub: "Комментировать на GitHub", comments: "комментариев",
    likeOnGithub: "Лайк на GitHub (нужен вход)", share: "Поделиться", linkCopied: "Ссылка скопирована",
    more: "ещё", less: "свернуть", reels: "Рилсы", followers: "Подписчики", following: "Подписки", likes: "Лайки",
    followOnGithub: "Подписаться на GitHub", noReels: "Рилсов пока нет.", noResults: "Ничего не найдено", accounts: "Аккаунты",
    trending: "Популярные хэштеги", popular: "Популярное", noComments: "Комментариев пока нет.", loadError: "Не удалось загрузить ленту. Проверьте подключение и попробуйте ещё раз.",
    retry: "Повторить", removed: "Это видео удалено", playError: "Не удалось воспроизвести видео", back: "Назад", sound: "Звук", system: "Как в системе" },
  id: { saved: "Tersimpan", allSaved: "Semua tersimpan", noSaved: "Belum ada yang disimpan.", views: "tayangan", viewReplies: "Lihat balasan", hideReplies: "Sembunyikan balasan", pinned: "Disematkan", readMore: "Baca selengkapnya", showLess: "Tampilkan lebih sedikit", openInApp: "Buka di aplikasi", forYou: "Untuk Anda", latest: "Terbaru", search: "Cari", language: "Bahasa", getApp: "Unduh aplikasi",
    searchHint: "Cari reel, #tagar, @pengguna", commentOnGithub: "Komentar di GitHub", comments: "komentar",
    likeOnGithub: "Suka di GitHub (perlu masuk)", share: "Bagikan", linkCopied: "Tautan disalin",
    more: "selengkapnya", less: "lebih sedikit", reels: "Reel", followers: "Pengikut", following: "Mengikuti", likes: "Suka",
    followOnGithub: "Ikuti di GitHub", noReels: "Belum ada reel.", noResults: "Tidak ada hasil", accounts: "Akun",
    trending: "Tagar populer", popular: "Populer", noComments: "Belum ada komentar.", loadError: "Tidak dapat memuat feed. Periksa koneksi Anda dan coba lagi.",
    retry: "Coba lagi", removed: "Video ini telah dihapus", playError: "Tidak dapat memutar video", back: "Kembali", sound: "Suara", system: "Default sistem" },
};
const LANG_NAMES = { en: "English", tr: "Türkçe", es: "Español", pt: "Português", fr: "Français", de: "Deutsch", it: "Italiano", ru: "Русский", id: "Bahasa Indonesia" };

function pickLang() {
  const saved = localStore("lang");
  if (saved && I18N[saved]) return saved;
  for (const l of navigator.languages || [navigator.language || "en"]) {
    const code = l.toLowerCase().split("-")[0];
    if (I18N[code]) return code;
    if (code === "in") return "id";
  }
  return "en";
}
let lang = pickLang();
const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;

function localStore(k, v) {
  try {
    if (v === undefined) return localStorage.getItem("reelix:" + k);
    if (v === null) localStorage.removeItem("reelix:" + k); else localStorage.setItem("reelix:" + k, v);
  } catch (_) { return null; }
}

function applyI18n() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  document.querySelectorAll("[data-i18n-title]").forEach((el) => (el.title = t(el.dataset.i18nTitle)));
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => (el.placeholder = t(el.dataset.i18nPlaceholder)));
}

// ---------------------------------------------------------------- Yardımcılar
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return el;
}
const icon = (name, fill) => h("span", { class: "ms" + (fill ? " fill" : "") }, name);
const fmtNum = (n) => n < 1000 ? String(n) : new Intl.NumberFormat(lang, { notation: "compact", maximumFractionDigits: 1 }).format(n);
function ago(iso) {
  const s = (Date.now() - Date.parse(iso)) / 1000;
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: "auto", style: "short" });
  if (s < 60) return rtf.format(0, "second");
  if (s < 3600) return rtf.format(-Math.floor(s / 60), "minute");
  if (s < 86400) return rtf.format(-Math.floor(s / 3600), "hour");
  if (s < 604800) return rtf.format(-Math.floor(s / 86400), "day");
  return new Date(iso).toLocaleDateString(lang, { year: "numeric", month: "short", day: "numeric" });
}
let snackTimer;
function snack(text) {
  const el = document.getElementById("snackbar");
  el.textContent = text; el.hidden = false;
  clearTimeout(snackTimer); snackTimer = setTimeout(() => (el.hidden = true), 2500);
}

// Uygulamadaki ReelFormat ile aynı kurallar
const MARKER = /<!--\s*reel:(\S+?)\s*-->/;
const THUMB = /<!--\s*thumb:(\S+?)\s*-->/;
const PHOTO = /<!--\s*photo:(\S+?)\s*-->/g;
const AUDIO = /<!--\s*audio:(\S+?)\s*-->/;
const AUDIO_AUTHOR = /<!--\s*audio-author:([^\s>]+?)\s*-->/;
const AUDIO_TITLE = /<!--\s*audio-title:(.+?)\s*-->/;
const AUDIO_START = /<!--\s*audio-start:(\d+)\s*-->/;
const POLL = /<!--\s*poll:(.+?)\s*-->/;
const REMIX = /<!--\s*remix:([^\s>]+?)\s*-->/;
const POLL_REACTIONS = ["THUMBS_UP", "LAUGH", "HOORAY", "ROCKET"];
const ATTACH = /https:\/\/github\.com\/user-attachments\/assets\/[0-9a-fA-F-]+/;
const DIRECT = /https?:\/\/[^\s)"'<>]+?\.(?:mp4|webm|mov|m4v)(?:\?[^\s)"'<>]*)?/i;
const TOKEN = /(?<![\p{L}\p{N}_])([#@])([\p{L}\p{N}_-]{1,40})/gu;
function parseReel(r) {
  const body = r.body || "";
  const video = (body.match(MARKER) || [])[1] || (body.match(ATTACH) || [])[0] || (body.match(DIRECT) || [])[0] || null;
  const photos = [...body.matchAll(PHOTO)].map((m) => m[1]);
  const thumb = (body.match(THUMB) || [])[1] || photos[0] || null;
  const rawAudio = (body.match(AUDIO) || [])[1] || null;
  const audioAuthor = (body.match(AUDIO_AUTHOR) || [])[1] || null;
  const audioTitle = ((body.match(AUDIO_TITLE) || [])[1] || "").trim() || null;
  const audioStartMs = Number((body.match(AUDIO_START) || [])[1] || 0) || 0;
  let audio = null;
  if (rawAudio && rawAudio !== "none") {
    const isOriginal = !audioAuthor && !!video;
    const owner = audioAuthor || r.author;
    audio = { url: rawAudio, author: owner, title: audioTitle, startMs: audioStartMs, cover: isOriginal ? (r.avatarUrl || thumb) : `https://github.com/${encodeURIComponent(owner)}.png`, isOriginal };
  } else if (!rawAudio && video) {
    audio = { url: video, author: r.author, title: null, startMs: 0, cover: r.avatarUrl || thumb, isOriginal: true };
  }
  let poll = null;
  const pollRaw = (body.match(POLL) || [])[1];
  if (pollRaw) {
    const parts = pollRaw.split("|").map((s) => s.trim()).filter(Boolean);
    if (parts.length >= 3) {
      const votes = r.pollVotes || {};
      poll = { question: parts[0], options: parts.slice(1, 5).map((text, i) => ({ text, votes: votes[POLL_REACTIONS[i]] || 0 })) };
    }
  }
  let remix = null;
  const remixRaw = (body.match(REMIX) || [])[1];
  if (remixRaw) {
    const hash = remixRaw.lastIndexOf("#");
    const num = hash > 0 ? Number(remixRaw.slice(hash + 1)) : 0;
    const left = hash > 0 ? remixRaw.slice(0, hash) : "";
    if (num > 0 && left) {
      const slash = left.indexOf("/");
      remix = slash > 0 ? { author: left.slice(0, slash), repo: left, number: num } : { author: left, repo: null, number: num };
    }
  }
  const caption = body
    .replace(new RegExp(MARKER, "g"), "").replace(new RegExp(THUMB, "g"), "").replace(PHOTO, "")
    .replace(new RegExp(AUDIO, "g"), "").replace(new RegExp(AUDIO_AUTHOR, "g"), "").replace(new RegExp(AUDIO_TITLE, "g"), "").replace(new RegExp(AUDIO_START, "g"), "")
    .replace(new RegExp(POLL, "g"), "").replace(new RegExp(REMIX, "g"), "")
    .replace(/!\[[^\]]*]\([^)]*\)/g, "").replace(new RegExp(ATTACH, "g"), "").replace(new RegExp(DIRECT, "gi"), "")
    .replace(/<video[^>]*>[\s\S]*?<\/video>|<[^>]+>/g, "").replace(/\[[^\]]*]\(\s*\)/g, "").replace(/🎬/g, "")
    .split("\n").map((l) => l.trim()).filter(Boolean).join("\n").trim() || r.title;
  const tags = [...caption.matchAll(TOKEN)].filter((m) => m[1] === "#").map((m) => m[2].toLowerCase());
  return { ...r, video, thumb, photos, audio, poll, remix, caption, tags };
}
const audioLabel = (a) => a.title || `${t("originalAudio")} · @${a.author}`;

/** #etiket ve @kullanıcı linkli metin (güvenli: sadece metin düğümleri). */
function richText(text) {
  const frag = document.createDocumentFragment();
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    frag.append(text.slice(last, m.index));
    const href = m[1] === "#" ? `#/t/${encodeURIComponent(m[2].toLowerCase())}` : `#/u/${encodeURIComponent(m[2])}`;
    frag.append(h("a", { href }, m[0]));
    last = m.index + m[0].length;
  }
  frag.append(text.slice(last));
  return frag;
}

// ---------------------------------------------------------------- Veri
const state = { reels: [], byKey: new Map(), byId: new Map(), users: {}, muted: true, clean: false, loaded: false };

// Gönderi anahtarı: eski ortak depodakiler numarasıyla, kullanıcı depolarındakiler "sahip~numara"
const LEGACY_REPO = "/mesflit/reelix-feed/";
const isLegacy = (r) => !r.url || r.url.includes(LEGACY_REPO);
const keyOf = (r) => (isLegacy(r) ? String(r.number) : `${r.author}~${r.number}`);
const shareHash = (r) => (isLegacy(r) ? `#/r/${r.number}` : `#/p/${encodeURIComponent(r.author)}/${r.number}`);

async function getJson(path, opts) {
  const res = await fetch(path, opts);
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}

async function load() {
  let reels = [], users = {}, blocked = { users: [], posts: [] };
  try {
    // Küçük manifest her seferinde doğrulanır; parçalar içerik özetli olduğu için tarayıcı önbelleğinde kalır
    const m = await getJson("manifest.json", { cache: "no-cache" });
    blocked = m.blocked || blocked;
    const files = [m.recent, ...(m.days || []).slice(0, 3).map((d) => d.f)].filter(Boolean);
    const shards = await Promise.all(files.map((f) => getJson(f).catch(() => ({ reels: [] }))));
    shards.forEach((sh) => reels.push(...(sh.reels || [])));
    if (m.users) users = (await getJson(m.users).catch(() => ({}))).users || {};
  } catch (_) {
    const data = await getJson("feed.json?v=" + Math.floor(Date.now() / 60000), { cache: "no-cache" });
    reels = data.reels || [];
    users = data.users || {};
  }
  const bu = new Set((blocked.users || []).map((u) => u.toLowerCase()));
  const bp = new Set(blocked.posts || []);
  const seen = new Set();
  state.reels = reels.map(parseReel)
    .filter((r) => !seen.has(r.id) && seen.add(r.id))
    .filter((r) => (r.video || r.photos.length) && !(r.body || "").includes("<!-- reelix:deleted -->"))
    .filter((r) => !bu.has(r.author.toLowerCase()) && !bp.has(r.id) && !bp.has(r.url))
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  state.byKey = new Map(state.reels.map((r) => [keyOf(r), r]));
  state.byId = new Map(state.reels.map((r) => [r.id, r]));
  state.users = users;
  state.loaded = true;
}

function trendScore(r) {
  const ageH = Math.max(0, (Date.now() - Date.parse(r.createdAt)) / 3.6e6);
  return (r.likes + 2 * r.comments + 1) / Math.pow(ageH + 2, 1.2);
}
let forYouCache = null;
function forYou() {
  if (!forYouCache) {
    forYouCache = state.reels
      .map((r) => [r, trendScore(r) * (0.6 + Math.random() * 0.8)])
      .sort((a, b) => b[1] - a[1]).map((x) => x[0]);
    // aynı yazar art arda gelmesin
    const out = [], rest = forYouCache.slice();
    while (rest.length) {
      const recent = out.slice(-2).map((r) => r.author);
      const i = Math.max(0, rest.findIndex((r) => !recent.includes(r.author)));
      out.push(rest.splice(i, 1)[0]);
    }
    forYouCache = out;
  }
  return forYouCache;
}

// ---------------------------------------------------------------- Akış görünümü
const view = document.getElementById("view");
let observer = null;
let current = null;

function setTopbar(mode, activeTab) {
  const bar = document.getElementById("topbar");
  bar.classList.toggle("solid", mode === "page");
  document.getElementById("tabs").hidden = mode === "page";
  document.querySelectorAll("#tabs a").forEach((a) => a.classList.toggle("active", a.dataset.tab === activeTab));
}

function teardown() {
  if (observer) observer.disconnect();
  observer = null; current = null;
  view.querySelectorAll("video, audio").forEach((v) => { v.pause(); v.removeAttribute("src"); v.load(); });
  view.replaceChildren();
}

function renderFeed(list, startKey, opts = {}) {
  teardown();
  setTopbar("feed", opts.tab);
  if (!list.length) {
    view.append(h("div", { class: "page" }, h("p", { class: "empty" }, t("noReels"))));
    return;
  }
  const feed = h("div", { class: "feed" });
  const sections = list.map((r) => reelSection(r));
  feed.append(...sections);
  if (opts.back) feed.append(); // geri tuşu aşağıda
  view.append(feed);
  if (opts.back) view.append(h("button", { class: "icon-btn back", title: t("back"), onclick: () => history.back() }, icon("arrow_back")));

  observer = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting && e.intersectionRatio > 0.6) activate(e.target);
  }, { threshold: [0.6] });
  sections.forEach((s) => observer.observe(s));

  const start = Math.max(0, list.findIndex((r) => keyOf(r) === startKey));
  requestAnimationFrame(() => { sections[start].scrollIntoView({ behavior: "instant" }); activate(sections[start]); });
}

function activate(section) {
  if (current === section) return;
  if (current) {
    current.querySelector("video")?.pause();
    current.querySelector("audio")?.pause();
    current.classList.remove("playing");
  }
  current = section;
  const v = section.querySelector("video");
  const bgAudio = !v ? section.querySelector("audio") : null;
  if (v) {
    if (!v.src) v.src = v.dataset.src;
    v.muted = state.muted;
    v.currentTime = 0;
    v.play().then(() => section.classList.add("playing")).catch(() => { v.muted = true; state.muted = true; updateMuteIcons(); v.play().then(() => section.classList.add("playing")).catch(() => {}); });
  } else if (bgAudio) {
    if (!bgAudio.src) bgAudio.src = bgAudio.dataset.src;
    bgAudio.muted = state.muted;
    const startSec = Number(bgAudio.dataset.start || 0) / 1000;
    const seekStart = () => { if (startSec > 0 && bgAudio.duration && startSec < bgAudio.duration) bgAudio.currentTime = startSec; };
    if (bgAudio.readyState >= 1) seekStart(); else bgAudio.addEventListener("loadedmetadata", seekStart, { once: true });
    bgAudio.play().then(() => section.classList.add("playing")).catch(() => {});
  }
  // sonrakini önceden yükle
  const next = section.nextElementSibling;
  if (next) { const nv = next.querySelector("video"); if (nv && !nv.src) { nv.preload = "metadata"; nv.src = nv.dataset.src; } }
  const r = state.byKey.get(section.dataset.key);
  if (r && /^#\/(r|p)\//.test(location.hash)) { history.replaceState(null, "", shareHash(r)); updateAppButton(); }
}

function updateMuteIcons() {
  document.querySelectorAll(".mute .ms").forEach((el) => (el.textContent = state.muted ? "volume_off" : "volume_up"));
  document.querySelectorAll(".reel video, .reel audio").forEach((v) => (v.muted = state.muted));
  if (!state.muted && current) {
    const a = current.querySelector("audio");
    if (a && a.paused) a.play().then(() => current.classList.add("playing")).catch(() => {});
  }
}

function setCleanMode(on) {
  state.clean = on;
  document.body.classList.toggle("clean-mode", on);
}

function photoSection(r) {
  const strip = h("div", { class: "photos" }, r.photos.map((src) => h("img", { src, alt: "", loading: "lazy" })));
  const dots = r.photos.length > 1 ? h("div", { class: "dots" }, r.photos.map((_, i) => h("span", { class: i ? "" : "on" }))) : null;
  const counter = r.photos.length > 1 ? h("div", { class: "counter" }, "1/" + r.photos.length) : null;
  strip.addEventListener("scroll", () => {
    const i = Math.round(strip.scrollLeft / strip.clientWidth);
    dots?.querySelectorAll("span").forEach((d, j) => d.classList.toggle("on", j === i));
    if (counter) counter.textContent = `${i + 1}/${r.photos.length}`;
  }, { passive: true });
  const extras = [];
  if (r.audio) {
    const a = h("audio", { "data-src": r.audio.url, "data-start": String(r.audio.startMs || 0), loop: true, preload: "none" });
    a.muted = state.muted;
    extras.push(a, h("button", { class: "mute", title: t("sound"), onclick: () => { state.muted = !state.muted; updateMuteIcons(); } },
      icon(state.muted ? "volume_off" : "volume_up")));
  }
  return [strip, dots, counter, ...extras];
}

function reelSection(r) {
  if (!r.video) return reelShell(r, photoSection(r), null);
  const video = h("video", { "data-src": r.video, poster: r.thumb, playsinline: true, loop: true, preload: "none" });
  video.muted = true;
  const center = h("div", { class: "center-icon" });
  const bar = h("div");
  const progress = h("div", { class: "progress", onclick: (e) => {
    const rect = progress.getBoundingClientRect();
    if (video.duration) video.currentTime = ((e.clientX - rect.left) / rect.width) * video.duration;
  } }, bar);
  video.addEventListener("timeupdate", () => { if (video.duration) bar.style.width = (video.currentTime / video.duration) * 100 + "%"; });
  // Videolar kırpılmadan tamamen gösterilir (object-fit: contain)
  video.addEventListener("error", () => {
    if (!video.getAttribute("src")) return;
    center.replaceChildren(h("div", { class: "notice" }, h("div", { class: "card" }, icon("videocam_off"), h("p", {}, t("removed")))));
  });

  let tapTimer = null;
  const tap = h("div", { class: "tap", onclick: () => {
    if (tapTimer) { // çift dokunuş: kalp (beğeni GitHub'da)
      clearTimeout(tapTimer); tapTimer = null;
      center.replaceChildren(h("div", { class: "heart-burst" }, icon("favorite", true)));
      snack(t("likeOnGithub"));
      return;
    }
    tapTimer = setTimeout(() => {
      tapTimer = null;
      if (state.muted) { state.muted = false; updateMuteIcons(); }
      if (video.paused) { video.play(); center.replaceChildren(); } else { video.pause(); center.replaceChildren(icon("play_arrow", true)); }
    }, 250);
  } });

  const captionEl = h("div", { class: "caption" }, richText(r.caption));
  const moreBtn = r.caption.length > 90 || (r.caption.match(/\n/g) || []).length >= 2
    ? h("button", { class: "more", onclick: () => { const o = captionEl.classList.toggle("open"); moreBtn.textContent = o ? t("less") : t("more"); } }, t("more"))
    : null;

  const share = async () => {
    const url = location.origin + location.pathname + shareHash(r);
    try {
      if (navigator.share) await navigator.share({ title: "Reelix", text: "@" + r.author, url });
      else { await navigator.clipboard.writeText(url); snack(t("linkCopied")); }
    } catch (_) {}
  };

  return reelShell(r, [video, tap, center,
    h("button", { class: "mute", title: t("sound"), onclick: () => { state.muted = !state.muted; updateMuteIcons(); } },
      icon(state.muted ? "volume_off" : "volume_up"))], progress);
}

/** Video veya fotoğraf gönderisinin ortak bilgi ve eylem katmanı. */
function reelShell(r, media, progress) {
  const captionEl = h("div", { class: "caption" }, richText(r.caption));
  const moreBtn = r.caption.length > 90 || (r.caption.match(/\n/g) || []).length >= 2
    ? h("button", { class: "more", onclick: () => { const o = captionEl.classList.toggle("open"); moreBtn.textContent = o ? t("less") : t("more"); } }, t("more"))
    : null;
  const share = async () => {
    const url = location.origin + location.pathname + shareHash(r);
    try {
      if (navigator.share) await navigator.share({ title: "Reelix", text: "@" + r.author, url });
      else { await navigator.clipboard.writeText(url); snack(t("linkCopied")); }
    } catch (_) {}
  };
  const remixEl = r.remix
    ? h("a", { class: "remix-pill", href: r.remix.repo ? `#/p/${encodeURIComponent(r.remix.author)}/${r.remix.number}` : `#/r/${r.remix.number}` },
        icon("view_column"), `${t("duetWith")} @${r.remix.author}`)
    : null;
  let pollEl = null;
  if (r.poll) {
    const total = r.poll.options.reduce((s, o) => s + o.votes, 0);
    pollEl = h("div", { class: "poll-card" },
      h("div", { class: "poll-q" }, icon("poll"), r.poll.question),
      ...r.poll.options.map((o) => {
        const pct = total > 0 ? Math.round((o.votes * 100) / total) : 0;
        return h("a", { class: "poll-opt", href: r.url, target: "_blank", rel: "noopener", title: t("voteOnGithub") },
          h("span", { class: "poll-fill", style: `width:${pct}%` }),
          h("span", { class: "poll-txt" }, o.text),
          total > 0 ? h("span", { class: "poll-pct" }, pct + "%") : null);
      }),
      total > 0 ? h("div", { class: "poll-total" }, `${fmtNum(total)} ${t("votes")}`) : null);
  }
  const audioBar = r.audio
    ? h("a", { class: "audio-bar", href: "#/a/" + encodeURIComponent(r.audio.url) },
        icon("music_note"), h("span", {}, audioLabel(r.audio)))
    : null;
  const disc = r.audio
    ? h("a", { class: "disc", href: "#/a/" + encodeURIComponent(r.audio.url), title: audioLabel(r.audio) },
        r.audio.cover ? h("img", { src: r.audio.cover, alt: "", loading: "lazy" }) : icon("music_note"))
    : null;
  const exitClean = h("button", { class: "exit-clean", onclick: () => setCleanMode(false) }, icon("fullscreen_exit"), t("exitCleanMode"));
  return h("section", { class: "reel", "data-key": keyOf(r) },
    media,
    h("div", { class: "info" },
      remixEl,
      pollEl,
      h("a", { class: "author", href: "#/u/" + encodeURIComponent(r.author) },
        h("img", { src: r.avatarUrl, alt: "", loading: "lazy" }), "@" + r.author, h("time", {}, "· " + ago(r.createdAt) + (r.views > 0 ? " · " + fmtNum(r.views) + " " + t("views") : ""))),
      captionEl, moreBtn, audioBar),
    h("div", { class: "side" },
      h("a", { class: "act", href: r.url, target: "_blank", rel: "noopener", title: t("likeOnGithub") }, icon("favorite"), fmtNum(r.likes)),
      h("button", { class: "act", onclick: () => openComments(r) }, icon("chat_bubble"), fmtNum(r.comments)),
      h("button", { class: "act", onclick: share }, icon("share"), t("share")),
      h("button", { class: "act", onclick: () => setCleanMode(!state.clean), title: t("cleanMode") }, icon("fullscreen"), ""),
      h("a", { class: "act", href: r.url, target: "_blank", rel: "noopener", title: "GitHub" }, icon("open_in_new"), ""),
      disc),
    exitClean,
    progress);
}

// Yorumdaki resimler/GIF'ler: ![..](url) veya <img src="url">
const COMMENT_IMG = /!\[[^\]]*]\((https?:\/\/[^)\s]+)\)|<img[^>]*\ssrc="(https?:\/\/[^"]+)"[^>]*>/gi;
function commentBody(body) {
  const images = [...body.matchAll(COMMENT_IMG)].map((m) => m[1] || m[2]);
  const text = body.replace(COMMENT_IMG, "").trim();
  const wrap = h("div");
  if (text) {
    const el = h("div", { class: "body clamp" }, richText(text));
    wrap.append(el);
    // Uzun yorumlara "Devamını oku"
    requestAnimationFrame(() => {
      if (el.scrollHeight > el.clientHeight + 2) {
        const btn = h("button", { class: "read-more", onclick: () => {
          const open = el.classList.toggle("clamp");
          btn.textContent = open ? t("readMore") : t("showLess");
        } }, t("readMore"));
        wrap.append(btn);
      }
    });
  }
  for (const src of [...new Set(images)]) {
    wrap.append(h("a", { href: src, target: "_blank", rel: "noopener" },
      h("img", { class: "cimg", src, alt: "", loading: "lazy" })));
  }
  return wrap;
}

function openComments(r) {
  const sheet = document.getElementById("commentsSheet");
  document.getElementById("commentsTitle").textContent = fmtNum(r.comments) + " " + t("comments");
  const list = document.getElementById("commentsList");
  const one = (c, reply) => h("div", { class: "comment" + (reply ? " reply" : "") },
    h("img", { src: c.avatarUrl, alt: "", loading: "lazy" }),
    h("div", {},
      h("a", { class: "who", href: "#/u/" + encodeURIComponent(c.author), onclick: () => (sheet.hidden = true) }, "@" + c.author + " · " + ago(c.createdAt)),
      commentBody(c.body)));
  const thread = (c) => {
    const replies = c.replies || [];
    if (!replies.length) return one(c, false);
    const box = h("div", { class: "replies", hidden: true }, replies.map((x) => one(x, true)));
    const btn = h("button", { class: "read-more replies-toggle", onclick: () => {
      box.hidden = !box.hidden;
      btn.textContent = box.hidden ? `${t("viewReplies")} (${replies.length})` : t("hideReplies");
    } }, `${t("viewReplies")} (${replies.length})`);
    return h("div", { class: "thread" }, one(c, false), box, btn);
  };
  list.replaceChildren(...(r.recentComments.length ? r.recentComments.map(thread) : [h("p", { class: "empty" }, t("noComments"))]));
  document.getElementById("commentOnGithub").href = r.url + "#discussion-comment-form";
  sheet.hidden = false;
}

// ---------------------------------------------------------------- Kaydedilenler / sabitlenenler
// Uygulama bunları herkese açık olarak {login}/reels-media/collections.json'a yazar.
const collectionsCache = new Map();
function loadCollections(login) {
  const key = login.toLowerCase();
  if (!collectionsCache.has(key)) {
    collectionsCache.set(key, fetch(`https://raw.githubusercontent.com/${encodeURIComponent(login)}/reels-media/HEAD/collections.json`)
      .then((r) => (r.ok ? r.json() : null)).catch(() => null)
      .then((d) => {
        if (!d) return { items: [], collections: [], pinned: [] };
        const items = (d.items || []).map((x) => {
          // Akışta varsa güncel halini kullan
          const live = state.byId.get(x.id);
          if (live) return live;
          return parseReel({ id: x.id, number: x.n, title: x.ti || "", body: "", url: x.u, author: x.a, avatarUrl: x.av,
            createdAt: x.t, likes: x.lk || 0, comments: x.cm || 0, views: x.vw || 0, recentComments: [] });
        });
        // Yedek: anlık görüntüden kapak ve metin
        (d.items || []).forEach((x, i) => {
          const r = items[i];
          if (!state.byId.get(x.id)) Object.assign(r, { thumb: x.th || (x.p || [])[0] || null, video: x.v || null, photos: x.p || [], caption: x.c || x.ti || "" });
        });
        return { items, collections: d.collections || [], pinned: d.pinned || [] };
      }));
  }
  return collectionsCache.get(key);
}

const repostsCache = new Map();
function loadReposts(login) {
  const key = login.toLowerCase();
  if (!repostsCache.has(key)) {
    repostsCache.set(key, fetch(`https://raw.githubusercontent.com/${encodeURIComponent(login)}/reels-media/HEAD/reposts.json`)
      .then((r) => (r.ok ? r.json() : null)).catch(() => null)
      .then((d) => {
        if (!d || !Array.isArray(d.items)) return [];
        return d.items.map((x) => {
          const live = state.byId.get(x.id);
          if (live) return live;
          const r = parseReel({ id: x.id, number: x.n, title: x.ti || "", body: "", url: x.u, author: x.a, avatarUrl: x.av,
            createdAt: x.t, likes: x.lk || 0, comments: x.cm || 0, views: x.vw || 0, recentComments: [] });
          Object.assign(r, { thumb: x.th || (x.p || [])[0] || null, video: x.v || null, photos: x.p || [], caption: x.c || x.ti || "" });
          return r;
        });
      }));
  }
  return repostsCache.get(key);
}

/** Profil reelleri: sabitlenenler en üstte. */
function profileReels(login, pinned = []) {
  const mine = state.reels.filter((r) => r.author.toLowerCase() === login.toLowerCase());
  const top = pinned.map((id) => mine.find((r) => r.id === id)).filter(Boolean);
  return [...top, ...mine.filter((r) => !top.includes(r))];
}

// ---------------------------------------------------------------- Sayfalar
function tiles(list, link, pinned = []) {
  return h("div", { class: "grid" }, list.map((r) =>
    h("a", { class: "tile", href: link(r) },
      r.thumb ? h("img", { src: r.thumb, alt: "", loading: "lazy" }) : h("div", { class: "txt" }, r.caption.slice(0, 80)),
      pinned.includes(r.id) ? h("span", { class: "pin ms fill", title: t("pinned") }, "push_pin") : null,
      r.photos.length > 1 ? h("span", { class: "multi ms fill" }, "collections") : null,
      r.views > 0
        ? h("div", { class: "likes" }, icon("play_arrow", true), fmtNum(r.views))
        : h("div", { class: "likes" }, icon("favorite", true), fmtNum(r.likes)))));
}

function page(...children) {
  teardown();
  setTopbar("page");
  view.append(h("div", { class: "page" },
    h("button", { class: "icon-btn back", title: t("back"), onclick: () => (history.length > 1 ? history.back() : (location.hash = "#/")) }, icon("arrow_back")),
    h("div", { class: "page-inner" }, children)));
}

function renderProfile(login, tab = "reels") {
  const mine = state.reels.filter((r) => r.author.toLowerCase() === login.toLowerCase());
  const u = state.users[mine[0]?.author || login] || {};
  const likes = mine.reduce((s, r) => s + r.likes, 0);
  const body = h("div");
  page(
    h("div", { class: "profile-head" },
      h("img", { src: u.avatarUrl || mine[0]?.avatarUrl || `https://github.com/${encodeURIComponent(login)}.png`, alt: "" }),
      h("h1", {}, u.name || login), h("div", {}, "@" + login),
      h("div", { class: "stats" },
        h("div", {}, h("b", {}, fmtNum(mine.length)), h("span", {}, t("reels"))),
        h("div", {}, h("b", {}, fmtNum(u.following ?? 0)), h("span", {}, t("following"))),
        h("div", {}, h("b", {}, fmtNum(u.followers ?? 0)), h("span", {}, t("followers"))),
        h("div", {}, h("b", {}, fmtNum(likes)), h("span", {}, t("likes")))),
      u.bio ? h("div", { class: "bio" }, richText(u.bio)) : null,
      h("a", { class: "filled-btn", href: `https://github.com/${encodeURIComponent(login)}`, target: "_blank", rel: "noopener" },
        icon("person_add"), t("followOnGithub"))),
    h("div", { class: "ptabs" },
      h("a", { class: tab === "reels" ? "active" : "", href: "#/u/" + encodeURIComponent(login) }, icon("grid_on"), t("reels")),
      h("a", { class: tab === "reposts" ? "active" : "", href: "#/u/" + encodeURIComponent(login) + "/reposts" }, icon("repeat"), t("reposts")),
      h("a", { class: tab === "saved" ? "active" : "", href: "#/u/" + encodeURIComponent(login) + "/saved" }, icon("bookmark"), t("saved"))),
    body);
  const loading = h("div", { class: "spinner" });
  body.replaceChildren(loading);
  const mySection = view.querySelector(".page-inner");
  if (tab === "reposts") {
    loadReposts(login).then((items) => {
      if (!mySection.isConnected) return;
      const link = (r) => (state.byId.has(r.id) ? shareHash(r) : r.url);
      body.replaceChildren(items.length ? tiles(items, link) : h("p", { class: "empty" }, t("noReposts")));
    });
    return;
  }
  loadCollections(login).then((d) => {
    if (!mySection.isConnected) return;
    if (tab === "reels") {
      const list = profileReels(login, d.pinned);
      body.replaceChildren(list.length ? tiles(list, (r) => `#/u/${encodeURIComponent(login)}/${encodeURIComponent(keyOf(r))}`, d.pinned) : h("p", { class: "empty" }, t("noReels")));
      return;
    }
    if (!d.items.length) { body.replaceChildren(h("p", { class: "empty" }, t("noSaved"))); return; }
    const link = (r) => (state.byId.has(r.id) ? shareHash(r) : r.url);
    const byId = new Map(d.items.map((r) => [r.id, r]));
    const groups = [{ name: t("allSaved"), items: d.items },
      ...d.collections.map((c) => ({ name: c.name, items: (c.items || []).map((id) => byId.get(id)).filter(Boolean) }))];
    let current = 0;
    const chips = h("div", { class: "chips" });
    const grid = h("div");
    const show = (i) => {
      current = i;
      chips.replaceChildren(...groups.map((g, j) => h("button", { class: "chip" + (j === current ? " active" : ""), onclick: () => show(j) },
        g.name + " · " + g.items.length)));
      grid.replaceChildren(groups[i].items.length ? tiles(groups[i].items, link) : h("p", { class: "empty" }, t("noSaved")));
    };
    show(0);
    body.replaceChildren(chips, grid);
  });
}

function renderTag(tag) {
  const list = state.reels.filter((r) => r.tags.includes(tag.toLowerCase()));
  page(h("h2", { class: "section-title" }, "#" + tag + " · " + fmtNum(list.length)),
    list.length ? tiles(list, (r) => `#/t/${encodeURIComponent(tag)}/${encodeURIComponent(keyOf(r))}`) : h("p", { class: "empty" }, t("noResults")));
}

function renderAudio(audioUrl) {
  const list = state.reels.filter((r) => r.audio && r.audio.url === audioUrl)
    .sort((a, b) => (b.audio.isOriginal ? 1 : 0) - (a.audio.isOriginal ? 1 : 0));
  const orig = list.find((r) => r.audio.isOriginal) || list[0];
  const info = orig ? orig.audio : { url: audioUrl, author: "", title: null, cover: null };
  const player = h("audio", { src: audioUrl, controls: true, preload: "metadata", class: "audio-player" });
  page(
    h("div", { class: "audio-head" },
      h("div", { class: "audio-cover" }, info.cover ? h("img", { src: info.cover, alt: "" }) : icon("music_note")),
      h("div", { class: "audio-meta" },
        h("h1", {}, info.author ? audioLabel(info) : t("audioPage")),
        info.author ? h("a", { class: "audio-author", href: "#/u/" + encodeURIComponent(info.author) }, "@" + info.author) : null,
        h("div", { class: "audio-count" }, `${fmtNum(list.length)} ${t("reels")}`))),
    player,
    list.length ? tiles(list, (r) => shareHash(r), orig ? [orig.id] : []) : h("p", { class: "empty" }, t("noReels")));
}

function renderSearch(q) {
  const s = q.trim().toLowerCase();
  if (s.startsWith("#")) { location.replace("#/t/" + encodeURIComponent(s.slice(1))); return; }
  const term = s.replace(/^@/, "");
  const reels = state.reels.filter((r) => r.caption.toLowerCase().includes(term) || r.author.toLowerCase().includes(term));
  const authors = [...new Set(state.reels.map((r) => r.author))].filter((a) => a.toLowerCase().includes(term) ||
    (state.users[a]?.name || "").toLowerCase().includes(term));
  const audioMap = new Map();
  for (const r of state.reels) {
    if (!r.audio) continue;
    const prev = audioMap.get(r.audio.url);
    if (!prev) audioMap.set(r.audio.url, { audio: r.audio, count: 1, caption: r.caption });
    else { prev.count++; if (r.audio.isOriginal) prev.audio = r.audio; }
  }
  const audios = [...audioMap.values()].filter((x) =>
    x.audio.author.toLowerCase().includes(term) || (x.audio.title || "").toLowerCase().includes(term) || x.caption.toLowerCase().includes(term));
  page(
    authors.length ? h("h2", { class: "section-title" }, t("accounts")) : null,
    authors.map((a) => h("a", { class: "user-row", href: "#/u/" + encodeURIComponent(a) },
      h("img", { src: state.users[a]?.avatarUrl, alt: "", loading: "lazy" }),
      h("div", {}, a, state.users[a]?.name ? h("small", {}, state.users[a].name) : null))),
    audios.length ? h("h2", { class: "section-title" }, t("audios")) : null,
    audios.slice(0, 15).map((x) => h("a", { class: "user-row", href: "#/a/" + encodeURIComponent(x.audio.url) },
      h("img", { src: x.audio.cover || "", alt: "", loading: "lazy" }),
      h("div", {}, audioLabel(x.audio), h("small", {}, `@${x.audio.author} · ${fmtNum(x.count)} ${t("reels")}`)))),
    h("h2", { class: "section-title" }, t("reels")),
    reels.length ? tiles(reels, (r) => shareHash(r)) : h("p", { class: "empty" }, t("noResults")));
}

// ---------------------------------------------------------------- Uygulamada aç
const RELEASES = "https://github.com/mesflit/reelix/releases/latest";
const IS_ANDROID = /Android/i.test(navigator.userAgent);
/** Android'de: uygulama yüklüyse aynı sayfayı uygulamada aç, değilse indirme sayfasına git. */
function updateAppButton() {
  const btn = document.getElementById("appBtn");
  const label = btn.querySelector("[data-i18n]");
  if (!IS_ANDROID) { btn.href = RELEASES; label.dataset.i18n = "getApp"; label.textContent = t("getApp"); return; }
  const path = location.hash.replace(/^#\/?/, "") || "open";
  btn.href = `intent://${path}#Intent;scheme=reelix;package=com.mesflit.reelix;` +
    `S.browser_fallback_url=${encodeURIComponent(RELEASES)};end`;
  btn.removeAttribute("target");
  label.dataset.i18n = "openInApp"; label.textContent = t("openInApp");
}

// ---------------------------------------------------------------- Yönlendirme
async function route() {
  updateAppButton();
  document.querySelectorAll(".sheet-backdrop").forEach((s) => (s.hidden = true));
  if (!state.loaded) {
    teardown(); setTopbar("feed", "foryou");
    view.append(h("div", { class: "loading" }, h("div", { class: "spinner" })));
    try { await load(); } catch (e) {
      view.replaceChildren(h("div", { class: "loading" }, h("div", { class: "empty" }, t("loadError"), h("br"), h("br"),
        h("button", { class: "filled-btn", onclick: () => route() }, t("retry")))));
      return;
    }
  }
  const parts = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
  const latest = state.reels;
  switch (parts[0]) {
    case "latest": return renderFeed(latest, null, { tab: "latest" });
    case "r":
    case "p": {
      // #/r/12 (eski ortak depo) veya #/p/kullanici/5 (kullanıcının kendi deposu)
      const key = parts[0] === "r" ? String(Number(parts[1])) : `${parts[1]}~${Number(parts[2])}`;
      // Paylaşılan reel önce gelsin, ardından "Senin için" akışı
      const target = state.byKey.get(key);
      if (!target && parts[0] === "p" && parts[1]) {
        // Dizinde yok (çok eski veya çok yeni): GitHub'daki asıl sayfaya yönlendir
        location.replace(`https://github.com/${encodeURIComponent(parts[1])}/reels-media/discussions/${Number(parts[2])}`);
        return;
      }
      const list = target ? [target, ...forYou().filter((r) => r !== target)] : forYou();
      return renderFeed(list, key, { tab: target ? null : "foryou" });
    }
    case "u":
      if (parts[2] === "saved") return renderProfile(parts[1] || "", "saved");
      if (parts[2] === "reposts") return renderProfile(parts[1] || "", "reposts");
      if (parts[2]) {
        const d = await loadCollections(parts[1]);
        return renderFeed(profileReels(parts[1], d.pinned), parts[2], { back: true });
      }
      return renderProfile(parts[1] || "");
    case "a": return renderAudio(parts.slice(1).join("/"));
    case "t":
      if (parts[2]) return renderFeed(state.reels.filter((r) => r.tags.includes(parts[1].toLowerCase())), parts[2], { back: true });
      return renderTag(parts[1] || "");
    case "s": return renderSearch(parts.slice(1).join("/"));
    default: return renderFeed(forYou(), null, { tab: "foryou" });
  }
}

// ---------------------------------------------------------------- Başlat
function setup() {
  applyI18n();
  window.addEventListener("hashchange", route);

  const searchSheet = document.getElementById("searchSheet");
  document.getElementById("searchBtn").onclick = () => { searchSheet.hidden = false; document.getElementById("searchInput").focus(); };
  document.getElementById("searchClose").onclick = () => (searchSheet.hidden = true);
  document.getElementById("searchForm").onsubmit = (e) => {
    e.preventDefault();
    const q = document.getElementById("searchInput").value.trim();
    if (q) location.hash = "#/s/" + encodeURIComponent(q);
    searchSheet.hidden = true;
  };

  const langSheet = document.getElementById("langSheet");
  document.getElementById("langBtn").onclick = () => {
    const list = document.getElementById("langList");
    const saved = localStore("lang");
    const opts = [["", t("system")], ...Object.entries(LANG_NAMES)];
    list.replaceChildren(...opts.map(([code, name]) => h("button", { onclick: () => {
      localStore("lang", code || null); lang = pickLang(); applyI18n(); langSheet.hidden = true; route();
    } }, icon((saved || "") === code ? "radio_button_checked" : "radio_button_unchecked"), name)));
    langSheet.hidden = false;
  };

  // Arka plana tıklayınca alt sayfaları kapat
  document.querySelectorAll(".sheet-backdrop").forEach((s) => s.addEventListener("click", (e) => { if (e.target === s) s.hidden = true; }));

  // Klavye: yukarı/aşağı ok, boşluk, M (ses)
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT") return;
    const feed = view.querySelector(".feed");
    if (!feed || !current) return;
    if (e.key === "ArrowDown" || e.key === "j") { e.preventDefault(); current.nextElementSibling?.scrollIntoView({ behavior: "smooth" }); }
    if (e.key === "ArrowUp" || e.key === "k") { e.preventDefault(); current.previousElementSibling?.scrollIntoView({ behavior: "smooth" }); }
    if (e.key === " ") { e.preventDefault(); current.querySelector(".tap")?.click(); }
    if (e.key === "m") { state.muted = !state.muted; updateMuteIcons(); }
    if (e.key === "c") { setCleanMode(!state.clean); }
  });

  // Sekme gizlenince videoyu/sesi durdur
  document.addEventListener("visibilitychange", () => {
    const v = current?.querySelector("video") || current?.querySelector("audio");
    if (!v) return;
    if (document.hidden) v.pause(); else v.play().catch(() => {});
  });

  route();
}
setup();
