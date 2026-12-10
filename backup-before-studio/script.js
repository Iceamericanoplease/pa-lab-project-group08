/*
  P∞INFINITE 교육용 프로토타입
  이번 단계: 공통 화면, 홈, RECORD, P-ONCE 저장
  라이브러리 열람은 학과 공개 카드만 읽는다.
  P-TRACE는 답변 입력, 임시저장, 팝업 미리보기, 다음 단계 이동을 한다.
  P-PASSPORT는 작성자 확인과 공개 범위를 저장한다. 관리자 승인은 아직 없다.
  저장소:
    p_infinite_records_v1
    p_infinite_bookmarks_v1
    p_infinite_inquiries_v1
    p_infinite_session_v1
*/

(function () {
  var KEYS = {
    records: "p_infinite_records_v1",
    bookmarks: "p_infinite_bookmarks_v1",
    inquiries: "p_infinite_inquiries_v1",
    session: "p_infinite_session_v1"
  };

  var USERS = [
    { authorId: "S01", groupId: "G01", groupName: "가상 정책연구학회" },
    { authorId: "S02", groupId: "G01", groupName: "가상 정책연구학회" },
    { authorId: "S03", groupId: "G02", groupName: "가상 행사기획팀" }
  ];

  var STATUS_LABEL = {
    draft: "초안",
    pending: "검토 대기",
    approved: "승인",
    returned: "수정 요청"
  };

  var VIS_LABEL = {
    private: "나만 보기",
    club: "우리 동아리",
    department: "행정학과 전체"
  };

  var CATEGORIES = [
    "학과 활동",
    "동아리 활동",
    "동아리 운영 및 인수인계",
    "인턴십 및 대외활동",
    "공모전",
    "프로젝트",
    "수업 및 학습자료",
    "기타"
  ];

  var QUESTIONS = [
    ["situation", "어떤 상황에서 활동을 진행했나요?", "상황"],
    ["difficulty", "활동 중 어떤 어려움을 겪었나요?", "어려움"],
    ["action", "문제를 해결하기 위해 어떤 행동을 했나요?", "행동"],
    ["lesson", "활동을 통해 무엇을 배웠나요?", "교훈"]
  ];

  var state = {
    recordsMode: "ok",
    bookmarksMode: "ok",
    inquiriesMode: "ok",
    sessionMode: "ok",
    records: [],
    bookmarks: [],
    inquiries: [],
    userId: "S01",
    listMode: "grid",
    focusOnRender: false
  };

  var onceSavedId = null;
  var onceRouteKey = "";
  var onceRemoved = [];
  var passportNotice = null;
  var leaveTarget = "";
  var FILE_LIMIT = 8 * 1024 * 1024;

  function seedRecords() {
    return [
      {
        recordId: "X01",
        authorId: "S01",
        groupId: "G01",
        groupName: "가상 정책연구학회",
        title: "동아리 활동 기록",
        year: "2026",
        category: "동아리 활동",
        documentType: "직접 작성",
        originalContent: "가상 정책연구학회에서 한 학기 동안 읽은 자료와 회의에서 나눈 내용을 개인적으로 메모했다. 이 기록은 아직 비공개 초안이다.",
        source: "개인 메모",
        tags: ["동아리", "회의"],
        aiConsent: false,
        situation: "",
        difficulty: "",
        action: "",
        lesson: "",
        authorVerified: false,
        shareConsent: false,
        visibility: "private",
        status: "draft",
        createdAt: "2026-03-02T09:00:00.000Z",
        updatedAt: "2026-03-02T09:00:00.000Z"
      },
      {
        recordId: "X02",
        authorId: "S02",
        groupId: "G01",
        groupName: "가상 정책연구학회",
        title: "정책토론 준비 경험",
        year: "2026",
        category: "동아리 활동",
        documentType: "회의록",
        originalContent: "가상 정책연구학회 내부 토론을 앞두고 주제 정리와 역할 나누기를 회의록으로 남겼다.",
        source: "가상 정책연구학회 회의록",
        tags: ["토론", "동아리"],
        aiConsent: false,
        situation: "학기 중 내부 정책토론을 앞두고 자료가 여러 사람에게 흩어져 있었다.",
        difficulty: "어떤 자료를 먼저 읽어야 하는지 순서가 합의되어 있지 않았다.",
        action: "회의에서 읽을 자료의 순서와 발언 역할을 나누고 회의록에 적었다.",
        lesson: "토론 전에 읽을 순서와 역할을 한 장에 적어두면 다음 준비 시간이 줄어든다.",
        authorVerified: true,
        shareConsent: true,
        visibility: "club",
        status: "approved",
        createdAt: "2026-04-11T09:00:00.000Z",
        updatedAt: "2026-04-12T09:00:00.000Z"
      },
      {
        recordId: "X03",
        authorId: "S03",
        groupId: "G02",
        groupName: "가상 행사기획팀",
        title: "행사 운영 노하우",
        year: "2025",
        category: "동아리 운영 및 인수인계",
        documentType: "인수인계서",
        originalContent: "가상 행사기획팀의 작은 행사 준비 순서를 다음 운영을 위해 정리했다.",
        source: "가상 행사기획팀 인수인계 메모",
        tags: ["행사", "인수인계"],
        aiConsent: false,
        situation: "행사를 맡은 사람이 바뀌면서 준비 순서가 말로만 남아 있었다.",
        difficulty: "장소, 홍보, 당일 역할이 서로 다른 메모에 나뉘어 있었다.",
        action: "준비 순서를 행사 전, 당일, 행사 후로 나누어 한 기록에 모았다.",
        lesson: "역할이 바뀌기 전에 순서를 세 구간으로 남겨 두면 다음 사람이 같은 질문을 반복하지 않는다.",
        authorVerified: true,
        shareConsent: true,
        visibility: "department",
        status: "approved",
        createdAt: "2025-11-02T09:00:00.000Z",
        updatedAt: "2026-01-20T09:00:00.000Z"
      }
    ];
  }

  function safeGet(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch (err) {
      return { ok: false, error: err };
    }
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (err) {
      return false;
    }
  }

  function readList(key, allowSeed) {
    var got = safeGet(key);
    if (!got.ok) return { items: allowSeed ? seedRecords() : [], mode: "unavailable" };
    if (got.value === null) {
      if (allowSeed) {
        var seeded = seedRecords();
        if (!safeSet(key, JSON.stringify(seeded))) {
          return { items: seeded, mode: "unavailable" };
        }
        return { items: seeded, mode: "ok" };
      }
      return { items: [], mode: "ok" };
    }
    try {
      var parsed = JSON.parse(got.value);
      if (!Array.isArray(parsed)) return { items: [], mode: "corrupt" };
      return { items: parsed, mode: "ok" };
    } catch (err) {
      return { items: [], mode: "corrupt" };
    }
  }

  function loadAll() {
    var records = readList(KEYS.records, true);
    var bookmarks = readList(KEYS.bookmarks, false);
    var inquiries = readList(KEYS.inquiries, false);
    state.records = records.items;
    state.recordsMode = records.mode;
    state.bookmarks = bookmarks.items.filter(function (item) {
      return item && typeof item.recordId === "string";
    });
    state.bookmarksMode = bookmarks.mode;
    state.inquiries = inquiries.items;
    state.inquiriesMode = inquiries.mode;

    var session = safeGet(KEYS.session);
    if (!session.ok) {
      state.sessionMode = "unavailable";
      state.userId = "S01";
    } else if (session.value === null) {
      state.userId = "S01";
      state.sessionMode = safeSet(KEYS.session, JSON.stringify({ authorId: "S01" })) ? "ok" : "unavailable";
    } else {
      try {
        var parsedSession = JSON.parse(session.value);
        var known = USERS.some(function (user) { return user.authorId === parsedSession.authorId; });
        state.userId = known ? parsedSession.authorId : "S01";
        state.sessionMode = known ? "ok" : "corrupt";
      } catch (err) {
        state.userId = "S01";
        state.sessionMode = "corrupt";
      }
    }
    showBanner();
  }

  function showBanner() {
    var banner = document.getElementById("storage-banner");
    var unavailable = [state.recordsMode, state.bookmarksMode, state.inquiriesMode, state.sessionMode]
      .some(function (mode) { return mode === "unavailable"; });
    var corrupt = [];
    if (state.recordsMode === "corrupt") corrupt.push("경험 기록");
    if (state.bookmarksMode === "corrupt") corrupt.push("북마크");
    if (state.inquiriesMode === "corrupt") corrupt.push("문의");
    if (state.sessionMode === "corrupt") corrupt.push("사용자");
    if (unavailable) {
      banner.hidden = false;
      banner.textContent = "이 브라우저 저장소를 사용할 수 없습니다. 새로고침하면 이번 입력이 사라집니다.";
      return;
    }
    if (corrupt.length) {
      banner.hidden = false;
      banner.textContent = corrupt.join(", ") + " 저장소를 읽지 못했습니다. 기존 데이터는 덮어쓰지 않았습니다.";
      return;
    }
    banner.hidden = true;
  }

  function currentUser() {
    return USERS.filter(function (user) { return user.authorId === state.userId; })[0] || USERS[0];
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function fieldText(value) {
    var text = String(value || "").trim();
    return text ? text : "미기록";
  }

  function formatDate(iso) {
    var date = new Date(iso);
    if (!iso || Number.isNaN(date.getTime())) return "미기록";
    return new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium" }).format(date);
  }

  function isLibraryVisible(record) {
    return record.visibility === "department" &&
      record.status === "approved" &&
      record.shareConsent === true &&
      record.authorVerified === true;
  }

  function canView(record, user) {
    if (!record) return false;
    if (record.authorId === user.authorId) return true;
    if (record.shareConsent !== true || record.authorVerified !== true || record.status !== "approved") return false;
    if (record.visibility === "department") return true;
    if (record.visibility === "club") return record.groupId === user.groupId;
    return false;
  }

  function publicRecords() {
    return state.records.filter(isLibraryVisible).sort(function (a, b) {
      return String(b.updatedAt).localeCompare(String(a.updatedAt));
    });
  }

  function findRecord(id) {
    return state.records.filter(function (record) { return record.recordId === id; })[0] || null;
  }

  function isBookmarked(id) {
    var me = currentUser().authorId;
    return state.bookmarks.some(function (item) {
      return item.recordId === id && item.authorId === me;
    });
  }

  function nextRecordId() {
    var max = 3;
    state.records.forEach(function (record) {
      var match = /^X(\d+)$/.exec(record.recordId || "");
      if (match) max = Math.max(max, parseInt(match[1], 10));
    });
    return "X" + String(max + 1).padStart(2, "0");
  }

  function nextInquiryId() {
    var max = 0;
    state.inquiries.forEach(function (item) {
      var match = /^Q(\d+)$/.exec(item && item.inquiryId || "");
      if (match) max = Math.max(max, parseInt(match[1], 10));
    });
    return "Q" + String(max + 1).padStart(2, "0");
  }

  function persistRecords() {
    if (state.recordsMode !== "ok") return false;
    var wrote = safeSet(KEYS.records, JSON.stringify(state.records));
    if (!wrote) state.recordsMode = "unavailable";
    showBanner();
    return wrote;
  }

  function publicationActive(record) {
    return record.authorVerified === true ||
      record.shareConsent === true ||
      record.visibility !== "private" ||
      record.status === "pending" ||
      record.status === "approved" ||
      record.status === "returned";
  }

  function applyReset(record) {
    record.authorVerified = false;
    record.shareConsent = false;
    record.visibility = "private";
    record.status = "draft";
    record.rightsConfirmed = false;
    record.fileShareConsent = false;
    record.passportDraft = null;
  }

  function cloneRecord(record) {
    return JSON.parse(JSON.stringify(record));
  }

  function restoreRecord(record, snap) {
    Object.keys(record).forEach(function (key) {
      if (!Object.prototype.hasOwnProperty.call(snap, key)) delete record[key];
    });
    Object.keys(snap).forEach(function (key) { record[key] = snap[key]; });
  }

  function phaseLabel(record) {
    if (record.status === "returned") return "수정 요청";
    if (record.visibility === "department" && record.status === "approved" && record.shareConsent === true && record.authorVerified === true) return "학과 공개 완료";
    if (record.visibility === "department" && record.status === "pending" && record.shareConsent === true && record.authorVerified === true) return "공개 검토 대기";
    if (record.visibility === "club" && record.status === "approved" && record.shareConsent === true && record.authorVerified === true) return "동아리 공유";
    if (record.authorVerified === true && record.visibility === "private" && record.shareConsent !== true) return "개인 기록 완료";
    return "작성 중";
  }

  function shareOpen(record) {
    return record.visibility !== "private" || record.shareConsent === true;
  }

  function onceHref(record) {
    var mode = record.entryMode === "direct" ? "direct" : "material";
    return "#/once?id=" + encodeURIComponent(record.recordId) + "&mode=" + mode;
  }

  function resolveGroup(name) {
    var user = currentUser();
    var groupName = String(name || "").trim() || user.groupName;
    var known = USERS.filter(function (item) { return item.groupName === groupName; })[0];
    return {
      groupId: known ? known.groupId : (groupName === user.groupName ? user.groupId : "G-UNLISTED"),
      groupName: groupName
    };
  }

  function stepperHtml(active, id) {
    var items = [
      { n: 1, label: "활동 등록", href: id ? "#/once?id=" + encodeURIComponent(id) : "" },
      { n: 2, label: "경험 정리", href: id ? "#/trace?id=" + encodeURIComponent(id) : "" },
      { n: 3, label: "확인 및 공유", href: id ? "#/passport?id=" + encodeURIComponent(id) : "" }
    ];
    return '<nav class="stepper" aria-label="기록 단계">' + items.map(function (item, index) {
      var cls = item.n === active ? "is-current" : (item.n < active ? "is-done" : "");
      var text = (item.n < active ? "✓ " : item.n + " ") + item.label;
      var node = item.href && item.n !== active
        ? '<a class="step ' + cls + '" href="' + item.href + '">' + text + "</a>"
        : '<span class="step ' + cls + '"' + (item.n === active ? ' aria-current="step"' : "") + ">" + text + "</span>";
      return node + (index < items.length - 1 ? '<span class="step-line" aria-hidden="true"></span>' : "");
    }).join("") + "</nav>";
  }

  function openFileDb() {
    if (!window.indexedDB) return Promise.reject(new Error("indexedDB 없음"));
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open("p_infinite_files_v1", 1);
      req.onupgradeneeded = function () {
        if (!req.result.objectStoreNames.contains("files")) req.result.createObjectStore("files");
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }

  function idbPut(key, value) {
    return openFileDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction("files", "readwrite");
        tx.objectStore("files").put(value, key);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }

  function idbGet(key) {
    return openFileDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction("files", "readonly");
        var req = tx.objectStore("files").get(key);
        req.onsuccess = function () { resolve(req.result || null); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function deleteStoredFile(recordId, fileId) {
    return openFileDb().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction("files", "readwrite");
        tx.objectStore("files").delete(recordId + ":" + fileId);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { resolve(false); };
      });
    }).catch(function () { return false; });
  }

  function storeAttachment(recordId, file) {
    var fileId = "F" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    var meta = {
      fileId: fileId,
      name: file.name,
      mime: file.type || "application/octet-stream",
      size: file.size,
      stored: false
    };
    if (file.size > FILE_LIMIT) {
      meta.note = "8MB를 넘어 보관하지 않았습니다.";
      return Promise.resolve(meta);
    }
    return idbPut(recordId + ":" + fileId, { name: file.name, mime: meta.mime, blob: file }).then(function () {
      meta.stored = true;
      return meta;
    }).catch(function () {
      meta.note = "이 브라우저에 보관하지 못했습니다.";
      return meta;
    });
  }

  function openStoredFile(recordId, fileId) {
    var note = document.getElementById("once-alert");
    idbGet(recordId + ":" + fileId).then(function (data) {
      if (!data || !data.blob) {
        note.hidden = false;
        note.textContent = "보관한 파일을 찾지 못했습니다.";
        return;
      }
      var url = URL.createObjectURL(data.blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = data.name || "file";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }).catch(function () {
      note.hidden = false;
      note.textContent = "보관한 파일을 열지 못했습니다.";
    });
  }

  function bookmarkIcon(on) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4 H17 V20 L12 16 L7 20 Z" fill="' +
      (on ? "#292929" : "none") + '" stroke="#292929" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  }

  function cardHtml(record) {
    var saved = isBookmarked(record.recordId);
    var summary = String(record.lesson || record.situation || "").trim() || "경험 정리는 아직 미기록입니다.";
    var tags = Array.isArray(record.tags) ? record.tags.slice(0, 3) : [];
    return '<article class="exp-card">' +
      '<div class="exp-tab">' + esc(record.category || "기타") + "</div>" +
      '<a class="exp-title" href="#/card/' + esc(record.recordId) + '">' + esc(record.title) + "</a>" +
      '<p class="exp-meta">' + esc(record.groupName || "소모임 미기록") + " · " + esc(record.year || "연도 미기록") + "</p>" +
      '<p class="exp-summary">' + esc(summary) + "</p>" +
      '<div class="exp-foot"><ul class="tags">' +
      tags.map(function (tag) { return "<li>#" + esc(tag) + "</li>"; }).join("") +
      '</ul><button type="button" class="icon-btn" data-bookmark="' + esc(record.recordId) +
      '" aria-pressed="' + (saved ? "true" : "false") + '" aria-label="' +
      (saved ? "저장 취소" : "경험카드 저장") + '">' + bookmarkIcon(saved) + "</button></div></article>";
  }

  function renderCards(target, records, emptyText) {
    if (!target) return;
    if (!records.length) {
      target.innerHTML = '<p class="empty">' + esc(emptyText) + "</p>";
      return;
    }
    target.innerHTML = records.map(cardHtml).join("");
  }

  function parseRoute() {
    var raw = (location.hash || "#/").replace(/^#/, "");
    if (!raw || raw === "/") raw = "/";
    var cut = raw.indexOf("?");
    var path = cut === -1 ? raw : raw.slice(0, cut);
    var params = new URLSearchParams(cut === -1 ? "" : raw.slice(cut + 1));
    if (path.charAt(0) !== "/") path = "/" + path;
    var view = "home";
    var nav = "";
    var title = "홈";
    if (path === "/" || path === "/home") {
      view = "home"; title = "홈";
    } else if (path === "/about") {
      view = "about"; nav = "about"; title = "서비스 소개";
    } else if (path === "/library") {
      view = "library"; nav = "library"; title = "Library";
    } else if (path === "/library/search") {
      view = "results"; nav = "library"; title = "라이브러리 검색";
    } else if (path.indexOf("/card/") === 0) {
      view = "detail"; nav = "library"; title = "경험카드";
    } else if (path === "/record") {
      view = "record"; nav = "record"; title = "기록";
    } else if (path === "/once") {
      view = "once"; nav = "record"; title = "활동자료 등록";
    } else if (path === "/trace") {
      view = "trace"; nav = "record"; title = "경험 정리";
    } else if (path === "/passport") {
      view = "passport"; nav = "record"; title = "공개 상태";
    } else if (path === "/archive") {
      view = "archive"; title = "나의 기록";
    } else if (path === "/faq") {
      view = "faq"; nav = "faq"; title = "이용 안내";
    } else if (path === "/ask") {
      view = "ask"; nav = "ask"; title = "Ask PIP";
    } else if (path === "/studio") {
      view = "studio"; title = "PIP STUDIO";
    } else if (path === "/privacy") {
      view = "privacy"; title = "개인정보 보호 안내";
    }
    return { path: path, params: params, view: view, nav: nav, title: title };
  }

  function activateView(name) {
    document.querySelectorAll(".view").forEach(function (view) {
      view.hidden = view.id !== "view-" + name;
    });
  }

  function updateNav(nav) {
    document.querySelectorAll("#site-nav a").forEach(function (link) {
      if (link.getAttribute("data-nav") === nav && nav) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function updateUserUi() {
    var user = currentUser();
    document.getElementById("current-user").textContent = user.authorId;
    document.getElementById("menu-user").textContent = user.authorId + " · " + user.groupName;
    var author = document.getElementById("once-author");
    if (author) author.value = user.authorId;
    var box = document.getElementById("user-switch");
    box.innerHTML = USERS.map(function (item) {
      var on = item.authorId === user.authorId;
      return '<button type="button" data-user="' + item.authorId + '"' +
        (on ? ' aria-current="true"' : "") + ">" + item.authorId + " · " + esc(item.groupName) + "</button>";
    }).join("");
  }

  function closeMenus() {
    document.getElementById("profile-menu").hidden = true;
    document.getElementById("profile-btn").setAttribute("aria-expanded", "false");
    document.getElementById("site-nav").classList.remove("is-open");
    document.getElementById("nav-toggle").setAttribute("aria-expanded", "false");
  }

  function renderHome() {
    renderCards(
      document.getElementById("home-recent"),
      publicRecords().slice(0, 3),
      "아직 학과에 공개된 경험카드가 없습니다."
    );
  }

  function renderLibrary() {
    renderCards(
      document.getElementById("library-recent"),
      publicRecords().slice(0, 3),
      "아직 학과에 공개된 경험카드가 없습니다."
    );
  }

  function searchPool(params) {
    var q = (params.get("q") || "").trim().toLowerCase();
    var cat = params.get("cat") || "";
    var tag = params.get("tag") || "";
    return publicRecords().filter(function (record) {
      if (cat && record.category !== cat) return false;
      var tags = Array.isArray(record.tags) ? record.tags : [];
      if (tag && tags.indexOf(tag) === -1) return false;
      if (!q) return true;
      var hay = [record.title, record.groupName, record.year, record.category, record.lesson, record.situation, record.action]
        .concat(tags)
        .join(" ")
        .toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function renderResults(params) {
    var input = document.getElementById("result-q");
    input.value = params.get("q") || "";
    var matches = searchPool(params);
    document.getElementById("result-count").textContent = "검색 결과 " + matches.length + "개";

    var cats = document.getElementById("side-cats");
    cats.innerHTML = '<a href="#/library/search"' + (params.get("cat") || params.get("tag") || params.get("q") ? "" : ' aria-current="true"') + ">전체</a>" +
      CATEGORIES.map(function (cat) {
        var on = params.get("cat") === cat;
        return '<a href="#/library/search?cat=' + encodeURIComponent(cat) + '"' +
          (on ? ' aria-current="true"' : "") + ">" + esc(cat) + "</a>";
      }).join("");

    var tagSet = [];
    publicRecords().forEach(function (record) {
      (record.tags || []).forEach(function (tag) {
        if (tagSet.indexOf(tag) === -1) tagSet.push(tag);
      });
    });
    var tagBox = document.getElementById("side-tags");
    tagBox.innerHTML = tagSet.length
      ? tagSet.map(function (tag) {
        var on = params.get("tag") === tag;
        return '<a href="#/library/search?tag=' + encodeURIComponent(tag) + '"' +
          (on ? ' aria-current="page"' : "") + ">#" + esc(tag) + "</a>";
      }).join("")
      : '<span class="muted">공개 카드의 태그가 없습니다.</span>';

    var pageSize = 6;
    var pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
    var page = parseInt(params.get("page") || "1", 10);
    if (!page || page < 1) page = 1;
    if (page > pageCount) page = pageCount;
    var slice = matches.slice((page - 1) * pageSize, page * pageSize);
    var list = document.getElementById("result-list");
    list.classList.toggle("is-list", state.listMode === "list");
    renderCards(list, slice, "학과에 공개된 경험카드 중에서 해당하는 기록이 없습니다.");

    var pager = document.getElementById("result-pages");
    if (matches.length <= pageSize) {
      pager.innerHTML = "";
    } else {
      var base = new URLSearchParams(params);
      base.delete("page");
      var html = "";
      for (var i = 1; i <= pageCount; i += 1) {
        var next = new URLSearchParams(base);
        if (i > 1) next.set("page", String(i));
        var qs = next.toString();
        html += '<a href="#/library/search' + (qs ? "?" + qs : "") + '"' +
          (i === page ? ' aria-current="page"' : "") + ">" + i + "</a>";
      }
      pager.innerHTML = html;
    }
    document.getElementById("view-grid").setAttribute("aria-pressed", state.listMode === "grid" ? "true" : "false");
    document.getElementById("view-list").setAttribute("aria-pressed", state.listMode === "list" ? "true" : "false");
  }

  function renderDetail(path) {
    var root = document.getElementById("detail-root");
    var id = decodeURIComponent(path.split("/")[2] || "");
    var record = /^X\d+$/.test(id) ? findRecord(id) : null;
    if (!record) {
      root.innerHTML = '<a class="back-link" href="#/library">← Library</a><div class="paper-doc"><h1>없는 경험카드입니다.</h1><p>번호가 없거나 이 브라우저에 저장되어 있지 않습니다.</p></div>';
      return;
    }
    var user = currentUser();
    if (!canView(record, user)) {
      root.innerHTML = '<a class="back-link" href="#/library">← Library</a><div class="paper-doc"><h1>이 경험카드는 열려 있지 않습니다.</h1><p>' + "이 기록은 지금 가상 사용자의 열람 범위 밖에 있습니다. 공개 범위는 모의 권한입니다.</p></div>";
      return;
    }
    var owner = record.authorId === user.authorId;
    var tags = (record.tags || []).map(function (tag) { return "#" + esc(tag); }).join(" ");
    root.innerHTML =
      '<a class="back-link" href="#/library/search">← 라이브러리</a>' +
      '<article class="paper-doc">' +
      '<p class="kicker">' + esc(record.recordId) + "</p>" +
      "<h1>" + esc(record.title) + "</h1>" +
      '<div class="meta-row">' +
      '<span class="chip blue">' + esc(record.category || "유형 미기록") + "</span>" +
      '<span class="chip">' + esc(record.groupName || "소모임 미기록") + "</span>" +
      '<span class="chip">' + esc(record.year || "연도 미기록") + "</span>" +
      '<span class="chip">' + esc(VIS_LABEL[record.visibility] || record.visibility) + "</span>" +
      '<span class="chip">' + esc(STATUS_LABEL[record.status] || record.status) + "</span>" +
      "</div>" +
      QUESTIONS.map(function (item) {
        return '<h2 class="block-label">' + item[2] + "</h2><p>" + esc(fieldText(record[item[0]])) + "</p>";
      }).join("") +
      '<h2 class="block-label">관련 태그</h2><p>' + (tags || "미기록") + "</p>" +
      '<h2 class="block-label">원본 출처</h2><p>' + esc(fieldText(record.source)) + "</p>" +
      '<h2 class="block-label">외부 링크</h2><p>' + externalLinkText(record, owner) + "</p>" +
      '<h2 class="block-label">첨부파일</h2><p>' + attachmentText(record, owner) + "</p>" +
      '<h2 class="block-label">원본 자료</h2><p>' +
      (owner ? esc(fieldText(record.originalContent)) : "원본 본문은 작성자에게만 열려 있습니다.") +
      "</p>" +
      '<h2 class="block-label">작성 방식과 검토</h2><p>' + esc(fieldText(record.documentType)) +
      " · 작성자 확인 " + (record.authorVerified ? "완료" : "전") +
      " · 공개 동의 " + (record.shareConsent ? "있음" : "없음") +
      " · AI 처리 동의 " + (record.aiConsent ? "있음" : "없음") + "</p>" +
      '<p class="muted">최종 수정일 ' + esc(formatDate(record.updatedAt)) + " · 작성 " + esc(record.authorId) + "</p>" +
      (owner ? '<p><a class="text-link" href="#/trace?id=' + esc(record.recordId) + '">정리 화면</a> · <a class="text-link" href="#/passport?id=' + esc(record.recordId) + '">공개 상태</a></p>' : "") +
      "</article>";
  }

  function ownRecords() {
    var me = currentUser().authorId;
    return state.records.filter(function (record) { return record.authorId === me; })
      .sort(function (a, b) { return String(b.updatedAt).localeCompare(String(a.updatedAt)); });
  }

  function recordLinks(records, emptyText) {
    if (!records.length) return '<p class="empty">' + esc(emptyText) + "</p>";
    return records.map(function (record) {
      return '<article class="row-card"><span class="row-id">' + esc(record.recordId) + "</span><span><a href=\"#/card/" +
        esc(record.recordId) + '"><strong>' + esc(record.title) + "</strong></a><small>" +
        esc(record.category || "유형 미기록") + " · " + esc(VIS_LABEL[record.visibility] || "") + " · " +
        esc(STATUS_LABEL[record.status] || "") + "</small></span><span><a href=\"#/trace?id=" +
        esc(record.recordId) + '">이어서 작성</a></span></article>';
    }).join("");
  }

  function renderArchive(params) {
    var tab = params.get("tab") || "mine";
    var allowed = ["mine", "private", "pending", "public", "returned", "saved"];
    if (allowed.indexOf(tab) === -1) tab = "mine";
    document.querySelectorAll("#archive-tabs a").forEach(function (link) {
      if (link.getAttribute("data-tab") === tab) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    var mine = ownRecords();
    var records = mine;
    var empty = "아직 작성한 경험카드가 없습니다.";
    if (tab === "private") {
      records = mine.filter(function (record) { return record.visibility === "private" || record.status === "draft"; });
      empty = "비공개 초안이 없습니다.";
    } else if (tab === "pending") {
      records = mine.filter(function (record) { return record.status === "pending"; });
      empty = "검토를 기다리는 자료가 없습니다.";
    } else if (tab === "public") {
      records = mine.filter(function (record) { return record.status === "approved" && record.visibility !== "private"; });
      empty = "공개된 자료가 없습니다.";
    } else if (tab === "returned") {
      records = mine.filter(function (record) { return record.status === "returned"; });
      empty = "수정 요청된 자료가 없습니다.";
    } else if (tab === "saved") {
      var me = currentUser().authorId;
      records = state.bookmarks.filter(function (item) { return item.authorId === me; }).map(function (item) {
        return findRecord(item.recordId);
      }).filter(function (record) { return record && canView(record, currentUser()); });
      empty = state.bookmarksMode === "corrupt"
        ? "북마크 저장소를 읽지 못했습니다."
        : "저장한 경험카드가 없습니다.";
    }
    document.getElementById("archive-root").innerHTML = tab === "saved"
      ? recordLinks(records, empty)
      : archiveRows(records, empty);
  }

  var QUESTION_HINTS = {
    situation: "활동의 배경과 목적을 작성해 주세요.",
    difficulty: "예상하지 못한 문제나 고민이 있었나요?",
    action: "직접 시도했던 해결 방법을 작성해 주세요.",
    lesson: "다른 학생에게 전달하고 싶은 노하우를 남겨주세요."
  };

  function externalLinkText(record, owner) {
    if (!owner) return "외부 링크는 작성자에게만 열려 있습니다.";
    if (record.externalLink && /^https?:\/\//i.test(record.externalLink)) {
      return '<a href="' + esc(record.externalLink) + '" rel="noopener noreferrer">' + esc(record.externalLink) + "</a>";
    }
    return esc(fieldText(record.externalLink));
  }

  function attachmentText(record, owner) {
    var files = Array.isArray(record.attachments) ? record.attachments : [];
    if (!files.length) return "미기록";
    if (!owner) return "원본 파일은 작성자에게만 열려 있습니다.";
    return files.map(function (file) {
      return esc(file.name) + (file.stored ? " · 이 브라우저에 보관됨" : " · 보관되지 않음");
    }).join("<br>");
  }

  function archiveRows(records, emptyText) {
    if (!records.length) return '<p class="empty">' + esc(emptyText) + "</p>";
    var me = currentUser().authorId;
    return records.map(function (record) {
      var withdraw = record.authorId === me && shareOpen(record)
        ? '<button type="button" class="text-btn" data-withdraw="' + esc(record.recordId) + '">공개 철회</button>'
        : "";
      return '<article class="row-card"><span class="row-id">' + esc(record.recordId) + "</span><span><a href=\"#/card/" +
        esc(record.recordId) + '"><strong>' + esc(record.title) + "</strong></a><small>" +
        esc(phaseLabel(record)) + " · " + esc(record.category || "유형 미기록") + "</small></span><span class=\"row-actions\"><a href=\"#/trace?id=" +
        esc(record.recordId) + '">이어서 작성</a><a href="#/passport?id=' + esc(record.recordId) + '">공개 설정</a>' +
        withdraw + "</span></article>";
    }).join("");
  }

  function previewBlocks(record) {
    var rows = [
      ["활동명", fieldText(record.title)],
      ["활동 유형", fieldText(record.category)],
      ["활동연도", fieldText(record.year)],
      ["동아리 및 소모임", fieldText(record.groupName)],
      ["상황", fieldText(record.situation)],
      ["어려움", fieldText(record.difficulty)],
      ["행동", fieldText(record.action)],
      ["교훈", fieldText(record.lesson)],
      ["검색 태그", fieldText((record.tags || []).join(", "))],
      ["자료 출처", fieldText(record.source)]
    ];
    var html = rows.map(function (row) {
      return '<div class="preview-block"><h2>' + row[0] + "</h2><p>" + esc(row[1]) + "</p></div>";
    }).join("");
    html += '<div class="preview-block"><h2>관련 링크</h2><p>' + externalLinkText(record, true) + "</p></div>";
    html += '<div class="preview-block"><h2>첨부자료</h2><p>' + attachmentText(record, true) + "</p></div>";
    if ((record.attachments || []).length) {
      html += '<p class="muted">첨부파일은 경험카드와 따로 두며, 작성자만 열 수 있습니다.</p>';
    }
    return html;
  }

  function previewFromFields(record, fields) {
    var copy = {
      title: record.title,
      category: record.category,
      year: record.year,
      groupName: record.groupName,
      situation: fields.situation,
      difficulty: fields.difficulty,
      action: fields.action,
      lesson: fields.lesson,
      tags: record.tags,
      source: record.source,
      externalLink: record.externalLink,
      attachments: record.attachments
    };
    return previewBlocks(copy);
  }

  function renderTrace(params) {
    var root = document.getElementById("trace-root");
    var id = params.get("id") || "";
    var record = findRecord(id);
    var user = currentUser();
    if (!record || record.authorId !== user.authorId) {
      root.innerHTML = '<div class="flow"><header class="flow-head"><p class="badge">P-TRACE</p><h1 class="script flow-title" lang="en">Beyond the record.</h1><p>정리할 내 기록을 고르세요.</p></header>' +
        recordLinks(ownRecords(), "아직 올린 활동자료가 없습니다. 기록 방법에서 먼저 남길 수 있습니다.") + "</div>";
      return;
    }
    var link = record.externalLink && /^https?:\/\//i.test(record.externalLink)
      ? '<a href="' + esc(record.externalLink) + '" rel="noopener noreferrer">' + esc(record.externalLink) + "</a>"
      : esc(fieldText(record.externalLink));
    root.innerHTML =
      '<div class="flow">' +
      stepperHtml(2, record.recordId) +
      '<div class="flow-head-row"><div><p class="badge">P-TRACE</p><h1 class="script flow-title" lang="en">Beyond the record.</h1><p>기록 속에 담긴 나만의 경험을 발견해 보세요.</p></div>' +
      '<img class="flow-pip" src="assets/pip-stand.png" alt="기록을 살펴보는 PIP"></div>' +
      '<form id="trace-form" data-id="' + esc(record.recordId) + '" novalidate>' +
      '<div class="trace-layout"><article class="flow-card"><h2>기존 활동 기록</h2>' +
      infoRow("활동명", esc(fieldText(record.title))) +
      infoRow("활동 유형", esc(fieldText(record.category))) +
      infoRow("활동연도", esc(fieldText(record.year))) +
      infoRow("활동 내용", esc(fieldText(record.originalContent))) +
      infoRow("자료 출처", esc(fieldText(record.source))) +
      infoRow("외부 링크", link) +
      '</article><div class="flow-card">' +
      "<h2>경험 돌아보기</h2><p>기존 기록을 참고하여 질문에 답해 주세요.</p>" +
      QUESTIONS.map(function (item, index) {
        return '<div class="q-block"><h2><span class="q-num">' + String(index + 1).padStart(2, "0") + "</span>" + item[1] + "</h2>" +
          '<textarea name="' + item[0] + '" maxlength="4000" placeholder="' + esc(QUESTION_HINTS[item[0]]) + '">' + esc(record[item[0]] || "") + "</textarea></div>";
      }).join("") +
      "</div></div>" +
      '<p id="trace-status" role="status"></p>' +
      '<div class="trace-actions"><button type="button" class="btn btn-line" id="trace-back">← 이전 단계</button>' +
      '<div class="trace-actions-right"><button type="button" class="btn btn-line" id="trace-save">임시저장</button>' +
      '<button type="button" class="btn btn-outline" id="trace-preview">미리보기</button>' +
      '<button type="button" class="btn btn-blue" id="trace-next">다음 단계로 <span aria-hidden="true">→</span></button></div></div></form></div>';
  }

  function infoRow(label, html) {
    return '<div class="info-row"><strong>' + label + "</strong><p>" + html + "</p></div>";
  }

  function renderPassport(params) {
    var root = document.getElementById("passport-root");
    var id = params.get("id") || "";
    var record = findRecord(id);
    var user = currentUser();
    if (!record || record.authorId !== user.authorId) {
      root.innerHTML = '<div class="flow"><header class="flow-head"><p class="badge">P-PASSPORT</p><h1 class="script flow-title" lang="en">Pass it forward.</h1><p>공개 설정을 볼 내 기록을 고르세요.</p></header>' +
        archiveRows(ownRecords(), "설정할 기록이 없습니다.") + "</div>";
      return;
    }
    if (passportNotice && passportNotice.id === record.recordId) {
      var doneCopy = {
        private: "소중한 경험 하나를 남겼어요!",
        club: "우리 동아리와 경험을 나눴어요!",
        department: "공개 검토 요청이 완료되었어요!"
      };
      root.innerHTML = '<div class="flow">' + stepperHtml(3, record.recordId) +
        '<div class="flow-card success-sheet"><img src="assets/pip-handoff.png" alt="자료를 전달하는 PIP"><div><h2>' +
        (doneCopy[passportNotice.kind] || doneCopy.private) + "</h2><p>" + esc(record.recordId) + " · " + esc(record.title) +
        '</p><div class="hero-actions"><a class="btn btn-blue" href="#/archive?tab=mine">내 기록으로 이동</a>' +
        '<a class="btn btn-line" href="#/library">라이브러리 둘러보기</a></div></div></div></div>';
      return;
    }
    var draft = record.passportDraft || null;
    var visibility = draft && draft.visibility ? draft.visibility : (record.visibility || "private");
    if (["private", "club", "department"].indexOf(visibility) === -1) visibility = "private";
    var authorOn = draft ? draft.authorVerified === true : record.authorVerified === true;
    var shareOn = draft ? draft.shareConsent === true : record.shareConsent === true;
    var rightsOn = draft ? draft.rightsConfirmed === true : record.rightsConfirmed === true;
    var clubAllowed = !!(user.groupId && user.groupId !== "G-UNLISTED" && record.groupId && record.groupId !== "G-UNLISTED");
    var finalLabel = visibility === "club" ? "동아리 공유하기" : (visibility === "department" ? "공개 검토 요청하기" : "기록 완료하기");
    var ready = authorOn && (visibility === "private" || (shareOn && rightsOn)) && (visibility !== "club" || clubAllowed);
    root.innerHTML = '<div class="flow">' + stepperHtml(3, record.recordId) +
      '<div class="flow-head-row"><div><p class="badge">P-PASSPORT</p><h1 class="script flow-title" lang="en">Pass it forward.</h1><p>나의 경험을 확인하고 공유 방법을 선택해 보세요.</p></div>' +
      '<img class="flow-pip" src="assets/pip-handoff.png" alt="자료를 전달하는 PIP"></div>' +
      '<form id="passport-form" data-id="' + esc(record.recordId) + '" data-scope="' + esc(visibility) + '" novalidate>' +
      '<div class="trace-layout passport-layout"><article class="flow-card"><div class="card-tools"><p class="muted">' +
      esc(record.recordId) + " · " + esc(phaseLabel(record)) + '</p><a class="btn btn-line" href="#/trace?id=' +
      esc(record.recordId) + '">수정하기</a></div>' + previewBlocks(record) +
      '</article><aside class="flow-card"><h2>작성자 확인</h2><label class="check"><input type="checkbox" name="authorVerified"' +
      (authorOn ? " checked" : "") + '><span>경험카드 내용을 확인했습니다.</span></label><h2>공개 범위</h2><div class="choice-list">' +
      '<label><input type="radio" name="visibility" value="private"' + (visibility === "private" ? " checked" : "") + "><span>나만 보기</span></label>" +
      '<label><input type="radio" name="visibility" value="club"' + (visibility === "club" ? " checked" : "") + (clubAllowed ? "" : " disabled") +
      "><span>우리 동아리" + (clubAllowed ? "" : " · 소속이 확인되지 않아 선택할 수 없습니다") + "</span></label>" +
      '<label><input type="radio" name="visibility" value="department"' + (visibility === "department" ? " checked" : "") + "><span>행정학과 전체</span></label></div>" +
      '<div id="passport-consents"' + (visibility === "private" ? " hidden" : "") + ">" +
      '<label class="check"><input type="checkbox" name="shareConsent"' + (shareOn ? " checked" : "") + "><span>선택한 범위에 자료를 공유하는 것에 동의합니다.</span></label>" +
      '<label class="check"><input type="checkbox" name="rightsConfirmed"' + (rightsOn ? " checked" : "") + "><span>개인정보 및 저작권 문제를 확인했습니다.</span></label></div>" +
      "</aside></div>" +
      '<p id="passport-status" role="status"></p>' +
      '<div class="trace-actions"><a class="btn btn-line" id="passport-back" href="#/trace?id=' + esc(record.recordId) + '">← 이전 단계</a>' +
      '<div class="trace-actions-right"><button type="button" class="btn btn-line" id="passport-save">임시저장</button>' +
      '<button type="button" class="btn btn-blue" id="passport-final"' + (ready ? "" : " disabled") + ">" + finalLabel + "</button></div></div></form></div>";
  }

  function renderStudio() {
    var counts = { draft: 0, pending: 0, approved: 0, returned: 0 };
    state.records.forEach(function (record) {
      if (counts[record.status] != null) counts[record.status] += 1;
    });
    var openInquiries = state.inquiries.length;
    var cards = [
      ["운영 현황", "저장된 경험카드의 상태 수입니다. 실제 운영 통계 시스템이 아닙니다.", "초안 " + counts.draft + " · 검토 대기 " + counts.pending + " · 승인 " + counts.approved + " · 수정 요청 " + counts.returned],
      ["경험카드 공개 승인", "학과 공개 전에 가상 담당자가 검토하는 자리입니다. 승인 버튼은 다음 단계에서 연결됩니다.", "승인 대기 " + counts.pending + "건"],
      ["학과 안내자료 관리", "공식 안내를 올릴 자리입니다. 양식과 자료는 아직 없습니다.", "등록된 안내자료 0건"],
      ["인수인계 자료 관리", "인수인계 양식은 개발팀이 나중에 정합니다. 임의의 양식을 만들어 두지 않았습니다.", "양식 미정"],
      ["ASK PIP 미해결 질문", "확인 자료가 없어 답하지 않은 질문을 모을 자리입니다. 지금은 예시 질문만 있고 질문을 저장하지 않습니다.", "쌓인 미해결 질문 0건"],
      ["오류 신고 및 문의", "FAQ의 모의 접수가 이 브라우저에 남은 수입니다. 관리자에게 전송되지 않습니다.", "모의 접수 " + openInquiries + "건"],
      ["오래된 정보 확인", "오래되어 다시 볼 기록을 고르는 자리입니다. 기간 기준은 아직 정하지 않았습니다.", "기준 미정"],
      ["AI 사용량 관리", "AI를 호출하지 않으므로 사용량을 측정하지 않습니다.", "측정하지 않음"],
      ["운영기록", "운영 장학생의 작업 기록을 남길 자리입니다.", "기록 없음"],
      ["관리자 인수인계", "운영 담당이 바뀔 때 볼 자리입니다. 실제 권한 이관은 이후 단계입니다.", "이관 기능 없음"]
    ];
    document.getElementById("studio-root").innerHTML = cards.map(function (card) {
      return '<article class="studio-card"><h2>' + card[0] + "</h2><p>" + card[1] + '</p><p class="count">' + card[2] + "</p></article>";
    }).join("");
  }

  function showOnceForm() {
    document.getElementById("once-form").hidden = false;
    document.getElementById("once-success").hidden = true;
  }

  function showOnceSuccess(record, options) {
    options = options || {};
    document.getElementById("once-form").hidden = true;
    var box = document.getElementById("once-success");
    box.hidden = false;
    var heading = document.getElementById("once-success-title");
    heading.textContent = options.updated ? "기록을 갱신했습니다." : "소중한 경험 하나 확보!";
    var failed = (options.files || []).filter(function (file) { return !file.stored; });
    var detail = record.recordId + " · " + record.title + (options.updated ? " 기록을 같은 번호로 저장했습니다." : " 기록을 비공개 초안으로 저장했습니다.");
    if (options.reset) detail += " 내용이 바뀌어 비공개 초안으로 되돌렸습니다.";
    if (failed.length) detail += " 보관하지 못한 파일: " + failed.map(function (file) { return file.name; }).join(", ") + ".";
    else detail += " 공개 동의와 AI 처리 동의는 따로 남아 있습니다.";
    document.getElementById("once-success-detail").textContent = detail;
    document.getElementById("once-to-trace").setAttribute("href", "#/trace?id=" + record.recordId);
    heading.focus();
  }

  function renderOnceFiles(record) {
    var list = document.getElementById("once-file-list");
    var form = document.getElementById("once-form");
    var kept = record && Array.isArray(record.attachments) ? record.attachments.filter(function (item) {
      return onceRemoved.indexOf(item.fileId) === -1;
    }) : [];
    var pending = form && form.elements.files ? Array.prototype.slice.call(form.elements.files.files || []) : [];
    var html = kept.map(function (item) {
      var status = item.stored ? "이 브라우저에 보관됨" : ("보관되지 않음" + (item.note ? " · " + item.note : ""));
      return "<li><span>" + esc(item.name) + '</span> <span class="muted">' + esc(status) + "</span>" +
        (item.stored ? ' <button type="button" class="text-btn" data-open-file="' + esc(item.fileId) + '">열기</button>' : "") +
        ' <button type="button" class="text-btn" data-drop-file="' + esc(item.fileId) + '">빼기</button></li>';
    }).join("");
    html += pending.map(function (file) {
      return "<li>" + esc(file.name) + ' <span class="muted">저장 전 · 분석하지 않음</span></li>';
    }).join("");
    list.innerHTML = html;
  }

  function renderOnce() {
    updateUserUi();
    var route = parseRoute();
    var id = route.params.get("id") || "";
    var mode = route.params.get("mode") === "direct" ? "direct" : "material";
    var record = id ? findRecord(id) : null;
    var owner = !!(record && record.authorId === currentUser().authorId);
    document.getElementById("once-stepper").innerHTML = stepperHtml(1, owner ? id : "");
    if (onceSavedId && findRecord(onceSavedId)) {
      showOnceSuccess(findRecord(onceSavedId));
      return;
    }
    var alertBox = document.getElementById("once-alert");
    var form = document.getElementById("once-form");
    if (id && !owner) {
      form.hidden = true;
      document.getElementById("once-success").hidden = true;
      alertBox.hidden = false;
      alertBox.textContent = "이 활동 기록은 현재 가상 사용자가 수정할 수 없습니다.";
      return;
    }
    showOnceForm();
    alertBox.hidden = true;
    alertBox.textContent = "";
    var sample = document.getElementById("load-sample");
    var submit = document.getElementById("once-submit");
    var hint = document.getElementById("once-hint");
    var lead = document.getElementById("once-lead");
    sample.hidden = mode !== "material" || !!id;
    var key = id + "|" + mode + "|" + currentUser().authorId;
    if (key === onceRouteKey) return;
    onceRouteKey = key;
    onceRemoved = [];
    form.reset();
    document.getElementById("once-author").value = currentUser().authorId;
    if (owner) {
      form.elements.title.value = record.title || "";
      form.elements.groupName.value = record.groupName || "";
      form.elements.year.value = record.year || "";
      form.elements.category.value = record.category || "";
      form.elements.documentType.value = record.documentType || "";
      form.elements.originalContent.value = record.originalContent || "";
      form.elements.source.value = record.source || "";
      form.elements.externalLink.value = record.externalLink || "";
      form.elements.tags.value = (record.tags || []).join(", ");
      form.elements.aiConsent.checked = record.aiConsent === true;
      lead.textContent = "저장된 활동 정보를 고칩니다. 저장해도 같은 기록 번호가 유지됩니다.";
      submit.textContent = "수정하고 경험 정리로";
      hint.textContent = "활동명과 활동 내용이 있어야 저장됩니다.";
    } else if (mode === "direct") {
      form.elements.groupName.value = currentUser().groupName;
      form.elements.documentType.value = "직접 작성";
      lead.textContent = "직접 기록은 활동 정보를 먼저 남긴 뒤, 네 가지 질문으로 이어집니다.";
      hint.textContent = "활동 내용 칸에 직접 적어 주세요.";
    } else {
      form.elements.groupName.value = currentUser().groupName;
      lead.textContent = "이미 있는 문장을 붙여 넣거나 샘플 자료를 불러오세요. 파일을 골라도 내용은 분석하지 않습니다.";
      hint.textContent = "샘플을 불러와도 작성자는 현재 가상 사용자로 저장됩니다.";
    }
    if (!owner) submit.textContent = "비공개 초안으로 저장";
    renderOnceFiles(owner ? record : null);
  }

  function saveOnce(form) {
    var alertBox = document.getElementById("once-alert");
    var submit = document.getElementById("once-submit");
    clearInvalid(form);
    var title = form.elements.title.value.trim();
    var content = form.elements.originalContent.value.trim();
    var year = form.elements.year.value.trim();
    var link = form.elements.externalLink.value.trim();
    var messages = [];
    if (!title) {
      messages.push("활동명을 입력해 주세요.");
      form.elements.title.classList.add("is-invalid");
    }
    if (!content) {
      messages.push("활동 내용을 입력해 주세요.");
      form.elements.originalContent.classList.add("is-invalid");
    }
    if (year && !/^\d{4}$/.test(year)) {
      messages.push("활동연도를 선택해 주세요.");
      form.elements.year.classList.add("is-invalid");
    }
    if (link && !/^https?:\/\//i.test(link)) {
      messages.push("외부 자료 링크는 http 또는 https로 시작해 주세요.");
      form.elements.externalLink.classList.add("is-invalid");
    }
    if (messages.length) {
      alertBox.hidden = false;
      alertBox.textContent = messages.join(" ");
      var firstInvalid = form.querySelector(".is-invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    if (state.recordsMode !== "ok") {
      alertBox.hidden = false;
      alertBox.textContent = state.recordsMode === "corrupt"
        ? "기존 저장 기록을 읽지 못해 새 기록을 덮어쓰지 않았습니다."
        : "이 브라우저에는 기록이 저장되지 않았습니다.";
      return;
    }
    var route = parseRoute();
    var existing = findRecord(route.params.get("id") || "");
    if (route.params.get("id") && (!existing || existing.authorId !== currentUser().authorId)) {
      alertBox.hidden = false;
      alertBox.textContent = "이 기록을 수정할 수 없습니다.";
      return;
    }
    submit.disabled = true;
    var recordId = existing ? existing.recordId : nextRecordId();
    var files = Array.prototype.slice.call(form.elements.files.files || []);
    Promise.all(files.map(function (file) { return storeAttachment(recordId, file); })).then(function (added) {
      var group = resolveGroup(form.elements.groupName.value);
      var tags = form.elements.tags.value.split(",").map(function (tag) { return tag.trim(); }).filter(Boolean);
      var now = new Date().toISOString();
      var kept = existing && Array.isArray(existing.attachments) ? existing.attachments.filter(function (item) {
        return onceRemoved.indexOf(item.fileId) === -1;
      }) : [];
      onceRemoved.forEach(function (fileId) { deleteStoredFile(recordId, fileId); });
      if (existing) {
        var next = {
          title: title,
          year: year,
          category: form.elements.category.value,
          documentType: form.elements.documentType.value,
          originalContent: content,
          source: form.elements.source.value.trim(),
          externalLink: link,
          groupName: group.groupName,
          groupId: group.groupId,
          tags: tags,
          attachments: kept.concat(added)
        };
        var changed = ["title", "year", "category", "documentType", "originalContent", "source", "externalLink", "groupName", "groupId"].some(function (key) {
          return String(existing[key] || "") !== String(next[key] || "");
        }) || JSON.stringify(existing.tags || []) !== JSON.stringify(tags) || JSON.stringify((existing.attachments || []).map(function (item) { return item.fileId; })) !== JSON.stringify(next.attachments.map(function (item) { return item.fileId; }));
        var wasPublic = publicationActive(existing);
        Object.keys(next).forEach(function (key) { existing[key] = next[key]; });
        existing.aiConsent = form.elements.aiConsent.checked === true;
        existing.updatedAt = now;
        var reset = false;
        if (changed && wasPublic) {
          applyReset(existing);
          reset = true;
        }
        if (!persistRecords()) {
          alertBox.hidden = false;
          alertBox.textContent = "이 브라우저에는 기록이 저장되지 않았습니다.";
          submit.disabled = false;
          return;
        }
        onceRemoved = [];
        onceSavedId = existing.recordId;
        showOnceSuccess(existing, { updated: true, reset: reset, files: added });
      } else {
        var created = {
          recordId: recordId,
          authorId: currentUser().authorId,
          groupId: group.groupId,
          groupName: group.groupName,
          title: title,
          year: year,
          category: form.elements.category.value,
          documentType: form.elements.documentType.value,
          originalContent: content,
          source: form.elements.source.value.trim(),
          externalLink: link,
          tags: tags,
          attachments: added,
          entryMode: route.params.get("mode") === "direct" ? "direct" : "material",
          aiConsent: form.elements.aiConsent.checked === true,
          situation: "",
          difficulty: "",
          action: "",
          lesson: "",
          authorVerified: false,
          shareConsent: false,
          visibility: "private",
          status: "draft",
          createdAt: now,
          updatedAt: now
        };
        state.records.push(created);
        if (!persistRecords()) {
          state.records.pop();
          alertBox.hidden = false;
          alertBox.textContent = "이 브라우저에는 기록이 저장되지 않았습니다. 새로고침하면 입력 내용이 사라집니다.";
          submit.disabled = false;
          return;
        }
        onceSavedId = created.recordId;
        showOnceSuccess(created, { updated: false, reset: false, files: added });
      }
      alertBox.hidden = true;
      form.reset();
      submit.disabled = false;
    }).catch(function () {
      submit.disabled = false;
      alertBox.hidden = false;
      alertBox.textContent = "파일을 확인하는 중 문제가 생겨 저장하지 않았습니다.";
    });
  }

  function traceFields(form) {
    var fields = {};
    QUESTIONS.forEach(function (item) {
      fields[item[0]] = form.elements[item[0]].value.trim();
    });
    return fields;
  }

  function traceDirty() {
    var form = document.getElementById("trace-form");
    if (!form) return false;
    var record = findRecord(form.getAttribute("data-id"));
    if (!record) return false;
    var fields = traceFields(form);
    return QUESTIONS.some(function (item) {
      return String(record[item[0]] || "") !== fields[item[0]];
    });
  }

  function commitTrace() {
    var form = document.getElementById("trace-form");
    var status = document.getElementById("trace-status");
    if (!form || !status) return false;
    var record = findRecord(form.getAttribute("data-id"));
    if (!record || record.authorId !== currentUser().authorId) {
      status.textContent = "작성자만 이 기록을 저장할 수 있습니다.";
      return false;
    }
    var fields = traceFields(form);
    var changed = QUESTIONS.some(function (item) {
      return String(record[item[0]] || "") !== fields[item[0]];
    });
    if (!changed) {
      if (state.recordsMode !== "ok") {
        status.textContent = "이 브라우저에는 기록이 저장되지 않았습니다.";
        return false;
      }
      status.textContent = "임시저장했습니다.";
      return true;
    }
    if (state.recordsMode !== "ok") {
      status.textContent = state.recordsMode === "corrupt"
        ? "기존 저장 기록을 읽지 못해 덮어쓰지 않았습니다."
        : "이 브라우저에는 기록이 저장되지 않았습니다.";
      return false;
    }
    var snap = cloneRecord(record);
    var wasPublic = publicationActive(record);
    QUESTIONS.forEach(function (item) { record[item[0]] = fields[item[0]]; });
    record.updatedAt = new Date().toISOString();
    var reset = false;
    if (wasPublic) {
      applyReset(record);
      reset = true;
    }
    if (!persistRecords()) {
      restoreRecord(record, snap);
      status.textContent = "이 브라우저에는 기록이 저장되지 않았습니다.";
      return false;
    }
    status.textContent = reset
      ? "임시저장했습니다. 내용이 바뀌어 비공개 초안으로 되돌렸습니다."
      : "임시저장했습니다.";
    return true;
  }

  function openPreview() {
    var form = document.getElementById("trace-form");
    if (!form) return;
    var record = findRecord(form.getAttribute("data-id"));
    if (!record) return;
    document.getElementById("card-modal-body").innerHTML = previewFromFields(record, traceFields(form));
    document.getElementById("card-modal").hidden = false;
    document.getElementById("card-modal-close").focus();
  }

  function closePreview() {
    var modal = document.getElementById("card-modal");
    if (modal) modal.hidden = true;
  }

  function openLeave(target) {
    leaveTarget = target;
    document.getElementById("leave-modal").hidden = false;
    document.getElementById("leave-save").focus();
  }

  function closeLeave() {
    leaveTarget = "";
    var modal = document.getElementById("leave-modal");
    if (modal) modal.hidden = true;
  }

  function passportChoice(form) {
    var selected = form.querySelector('input[name="visibility"]:checked');
    return selected ? selected.value : "private";
  }

  function syncPassport(form) {
    var visibility = passportChoice(form);
    var consents = document.getElementById("passport-consents");
    if (consents) consents.hidden = visibility === "private";
    var button = document.getElementById("passport-final");
    if (!button) return;
    button.textContent = visibility === "club" ? "동아리 공유하기" : (visibility === "department" ? "공개 검토 요청하기" : "기록 완료하기");
    var clubInput = form.querySelector('input[value="club"]');
    var clubOk = visibility !== "club" || (clubInput && !clubInput.disabled);
    var verified = form.elements.authorVerified.checked === true;
    var shared = visibility === "private" || (form.elements.shareConsent.checked && form.elements.rightsConfirmed.checked);
    button.disabled = !(verified && shared && clubOk);
  }

  function commitPassport(finalSave) {
    var form = document.getElementById("passport-form");
    var status = document.getElementById("passport-status");
    if (!form || !status) return false;
    var record = findRecord(form.getAttribute("data-id"));
    if (!record || record.authorId !== currentUser().authorId) {
      status.textContent = "작성자만 이 기록을 저장할 수 있습니다.";
      return false;
    }
    if (state.recordsMode !== "ok") {
      status.textContent = state.recordsMode === "corrupt"
        ? "기존 저장 기록을 읽지 못해 덮어쓰지 않았습니다."
        : "이 브라우저에는 기록이 저장되지 않았습니다.";
      return false;
    }
    var visibility = passportChoice(form);
    var verified = form.elements.authorVerified.checked === true;
    var share = form.elements.shareConsent.checked === true;
    var rights = form.elements.rightsConfirmed.checked === true;
    var clubInput = form.querySelector('input[value="club"]');
    if (finalSave) {
      if (!verified) {
        status.textContent = "경험카드 내용을 확인해 주세요.";
        return false;
      }
      if (visibility === "club" && clubInput && clubInput.disabled) {
        status.textContent = "동아리 소속이 확인되지 않아 공유할 수 없습니다.";
        return false;
      }
      if (visibility !== "private" && (!share || !rights)) {
        status.textContent = "공유 동의와 개인정보·저작권 확인이 필요합니다.";
        return false;
      }
    }
    var snap = cloneRecord(record);
    if (!finalSave) {
      record.passportDraft = {
        authorVerified: verified,
        visibility: visibility,
        shareConsent: visibility === "private" ? false : share,
        rightsConfirmed: visibility === "private" ? false : rights
      };
    } else {
      record.passportDraft = null;
      record.authorVerified = true;
      record.fileShareConsent = false;
      if (visibility === "private") {
        record.shareConsent = false;
        record.rightsConfirmed = false;
        record.visibility = "private";
        record.status = "draft";
      } else if (visibility === "club") {
        record.shareConsent = true;
        record.rightsConfirmed = true;
        record.visibility = "club";
        record.status = "approved";
      } else {
        record.shareConsent = true;
        record.rightsConfirmed = true;
        record.visibility = "department";
        record.status = "pending";
      }
    }
    record.updatedAt = new Date().toISOString();
    if (!persistRecords()) {
      restoreRecord(record, snap);
      status.textContent = "이 브라우저에는 기록이 저장되지 않았습니다.";
      return false;
    }
    if (!finalSave) {
      status.textContent = "임시저장했습니다. 공개 범위는 아직 반영하지 않았습니다.";
      return true;
    }
    passportNotice = { id: record.recordId, kind: visibility };
    render();
    return true;
  }

  function renderFaq(params) {
    var form = document.getElementById("contact-form");
    if (params.get("type") === "error") form.elements.type.value = "오류 신고";
    else if (params.get("tab") === "contact") form.elements.type.value = "관리자 문의";
    if (params.get("tab") === "contact") {
      var contact = document.getElementById("contact");
      window.setTimeout(function () { contact.scrollIntoView({ block: "start" }); }, 0);
    }
  }

  function render() {
    var route = parseRoute();
    activateView(route.view);
    updateNav(route.nav);
    updateUserUi();
    document.title = route.title + " · P∞INFINITE";
    if (route.view === "home") renderHome();
    if (route.view === "library") renderLibrary();
    if (route.view === "results") renderResults(route.params);
    if (route.view === "detail") renderDetail(route.path);
    if (route.view === "archive") renderArchive(route.params);
    if (route.view === "trace") renderTrace(route.params);
    if (route.view === "passport") renderPassport(route.params);
    if (route.view === "studio") renderStudio();
    if (route.view === "once") renderOnce();
    if (route.view === "faq") renderFaq(route.params);
    if (state.focusOnRender) {
      var view = document.getElementById("view-" + route.view);
      var heading = view ? view.querySelector("h1") : null;
      if (heading) {
        if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
        heading.focus();
      }
      state.focusOnRender = false;
    }
  }

  function setUser(id) {
    if (!USERS.some(function (user) { return user.authorId === id; })) return;
    state.userId = id;
    onceSavedId = null;
    onceRouteKey = "";
    if (state.sessionMode === "ok") {
      if (!safeSet(KEYS.session, JSON.stringify({ authorId: id }))) {
        state.sessionMode = "unavailable";
        showBanner();
      }
    }
    closeMenus();
    render();
  }

  function toggleBookmark(id) {
    var record = findRecord(id);
    if (!record || !canView(record, currentUser())) return;
    if (state.bookmarksMode === "corrupt") {
      showBanner();
      return;
    }
    var me = currentUser().authorId;
    var exists = isBookmarked(id);
    if (exists) {
      state.bookmarks = state.bookmarks.filter(function (item) {
        return !(item.recordId === id && item.authorId === me);
      });
    } else {
      state.bookmarks.push({ recordId: id, authorId: me, savedAt: new Date().toISOString() });
    }
    if (state.bookmarksMode === "ok") {
      if (!safeSet(KEYS.bookmarks, JSON.stringify(state.bookmarks))) {
        state.bookmarksMode = "unavailable";
        showBanner();
      }
    }
    render();
  }

  function clearInvalid(form) {
    form.querySelectorAll(".is-invalid").forEach(function (el) { el.classList.remove("is-invalid"); });
  }

  function bind() {
    document.getElementById("profile-btn").addEventListener("click", function () {
      var menu = document.getElementById("profile-menu");
      var open = menu.hidden;
      menu.hidden = !open;
      this.setAttribute("aria-expanded", open ? "true" : "false");
    });

    document.getElementById("nav-toggle").addEventListener("click", function () {
      var nav = document.getElementById("site-nav");
      var open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      this.setAttribute("aria-expanded", open ? "true" : "false");
    });

    document.addEventListener("click", function (event) {
      var profile = document.querySelector(".profile");
      if (!profile.contains(event.target)) {
        document.getElementById("profile-menu").hidden = true;
        document.getElementById("profile-btn").setAttribute("aria-expanded", "false");
      }
      var userBtn = event.target.closest("[data-user]");
      if (userBtn) setUser(userBtn.getAttribute("data-user"));
      var bookmark = event.target.closest("[data-bookmark]");
      if (bookmark) toggleBookmark(bookmark.getAttribute("data-bookmark"));
      var ask = event.target.closest("[data-ask]");
      if (ask) {
        document.querySelectorAll("[data-ask]").forEach(function (btn) {
          btn.setAttribute("aria-pressed", btn === ask ? "true" : "false");
        });
        document.getElementById("ask-question").textContent = ask.getAttribute("data-ask");
        document.getElementById("ask-panel").hidden = false;
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenus();
    });

    document.getElementById("site-nav").addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenus();
    });

    document.getElementById("library-search").addEventListener("submit", function (event) {
      event.preventDefault();
      var q = new FormData(event.target).get("q");
      location.hash = "#/library/search" + (String(q || "").trim() ? "?q=" + encodeURIComponent(String(q).trim()) : "");
    });

    document.getElementById("result-search").addEventListener("submit", function (event) {
      event.preventDefault();
      var route = parseRoute();
      var params = new URLSearchParams(route.params);
      var q = document.getElementById("result-q").value.trim();
      if (q) params.set("q", q);
      else params.delete("q");
      params.delete("page");
      var qs = params.toString();
      location.hash = "#/library/search" + (qs ? "?" + qs : "");
    });

    document.getElementById("view-grid").addEventListener("click", function () {
      state.listMode = "grid";
      render();
    });
    document.getElementById("view-list").addEventListener("click", function () {
      state.listMode = "list";
      render();
    });

    document.getElementById("load-sample").addEventListener("click", function () {
      var form = document.getElementById("once-form");
      form.elements.title.value = "청년정책 공모전";
      form.elements.groupName.value = "가상 정책연구학회";
      form.elements.year.value = "2026";
      form.elements.category.value = "공모전";
      form.elements.documentType.value = "활동보고서";
      form.elements.originalContent.value = "청년 주거 문제를 분석하고 해결방안을 마련하기 위해 공모전에 참여하였다. 선행연구 조사와 설문조사를 진행하고 정책제안서를 작성하였다.";
      form.elements.source.value = "청년정책 공모전 활동보고서";
      form.elements.externalLink.value = "";
      form.elements.tags.value = "청년정책, 공모전, 주거";
      form.elements.aiConsent.checked = false;
      clearInvalid(form);
      document.getElementById("once-alert").hidden = true;
      form.elements.title.focus();
    });

    document.getElementById("once-another").addEventListener("click", function () {
      onceSavedId = null;
      onceRouteKey = "";
      document.getElementById("once-submit").disabled = false;
      if ((location.hash || "").indexOf("#/once?mode=material") === 0) render();
      else location.hash = "#/once?mode=material";
    });

    document.getElementById("once-form").addEventListener("submit", function (event) {
      event.preventDefault();
      saveOnce(event.target);
    });

    document.getElementById("once-form").elements.files.addEventListener("change", function () {
      var route = parseRoute();
      renderOnceFiles(findRecord(route.params.get("id") || ""));
    });

    document.getElementById("once-form").addEventListener("click", function (event) {
      var drop = event.target.closest("[data-drop-file]");
      var open = event.target.closest("[data-open-file]");
      var route = parseRoute();
      var id = route.params.get("id") || "";
      if (drop) {
        onceRemoved.push(drop.getAttribute("data-drop-file"));
        renderOnceFiles(findRecord(id));
      }
      if (open && id) openStoredFile(id, open.getAttribute("data-open-file"));
    });

    document.getElementById("trace-root").addEventListener("click", function (event) {
      var saveBtn = event.target.closest("#trace-save");
      var previewBtn = event.target.closest("#trace-preview");
      var nextBtn = event.target.closest("#trace-next");
      if (saveBtn) {
        event.preventDefault();
        commitTrace();
        return;
      }
      if (previewBtn) {
        event.preventDefault();
        openPreview();
        return;
      }
      if (nextBtn) {
        event.preventDefault();
        var nextForm = document.getElementById("trace-form");
        if (!nextForm) return;
        var nextId = nextForm.getAttribute("data-id");
        if (commitTrace()) location.hash = "#/passport?id=" + nextId;
        return;
      }
      var back = event.target.closest("#trace-back");
      var link = event.target.closest("a[href]");
      if (!back && !link) return;
      var form = document.getElementById("trace-form");
      var record = form ? findRecord(form.getAttribute("data-id")) : null;
      var target = back && record ? onceHref(record) : (link ? link.getAttribute("href") : "");
      if (!target || target.charAt(0) !== "#") return;
      if (link && target.indexOf("#/once") !== 0 && target.indexOf("#/passport") !== 0) return;
      event.preventDefault();
      if (traceDirty()) openLeave(target);
      else location.hash = target;
    });

    document.getElementById("trace-root").addEventListener("submit", function (event) {
      if (!event.target || event.target.id !== "trace-form") return;
      event.preventDefault();
    });

    document.getElementById("card-modal-close").addEventListener("click", closePreview);
    document.getElementById("card-modal").addEventListener("click", function (event) {
      if (event.target.id === "card-modal") closePreview();
    });
    document.getElementById("leave-cancel").addEventListener("click", closeLeave);
    document.getElementById("leave-discard").addEventListener("click", function () {
      var target = leaveTarget;
      closeLeave();
      if (target) location.hash = target;
    });
    document.getElementById("leave-save").addEventListener("click", function () {
      var target = leaveTarget;
      if (!commitTrace()) return;
      closeLeave();
      if (target) location.hash = target;
    });
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      closePreview();
      closeLeave();
    });

    document.getElementById("passport-root").addEventListener("change", function (event) {
      var form = document.getElementById("passport-form");
      if (!form || !form.contains(event.target)) return;
      if (event.target.name === "visibility") {
        var next = passportChoice(form);
        var prev = form.getAttribute("data-scope") || "private";
        if (next !== prev && next !== "private") {
          form.elements.shareConsent.checked = false;
          form.elements.rightsConfirmed.checked = false;
        }
        form.setAttribute("data-scope", next);
      }
      syncPassport(form);
    });

    document.getElementById("passport-root").addEventListener("click", function (event) {
      var saveBtn = event.target.closest("#passport-save");
      var finalBtn = event.target.closest("#passport-final");
      if (saveBtn) {
        event.preventDefault();
        commitPassport(false);
      }
      if (finalBtn) {
        event.preventDefault();
        commitPassport(true);
      }
    });

    document.getElementById("main").addEventListener("click", function (event) {
      var button = event.target.closest("[data-withdraw]");
      if (!button) return;
      var record = findRecord(button.getAttribute("data-withdraw"));
      if (!record || record.authorId !== currentUser().authorId) return;
      if (!window.confirm("공개 동의를 철회하고 비공개로 바꿀까요?")) return;
      if (state.recordsMode !== "ok") return;
      var snap = cloneRecord(record);
      record.shareConsent = false;
      record.rightsConfirmed = false;
      record.fileShareConsent = false;
      record.visibility = "private";
      record.status = "draft";
      record.passportDraft = null;
      record.updatedAt = new Date().toISOString();
      if (!persistRecords()) {
        restoreRecord(record, snap);
        return;
      }
      render();
    });

    document.getElementById("contact-form").addEventListener("submit", function (event) {
      event.preventDefault();
      var form = event.target;
      var alertBox = document.getElementById("contact-alert");
      var result = document.getElementById("contact-result");
      clearInvalid(form);
      result.hidden = true;
      var title = form.elements.title.value.trim();
      var body = form.elements.body.value.trim();
      var recordId = form.elements.recordId.value.trim();
      var messages = [];
      if (!title) {
        messages.push("문의 제목을 입력해 주세요.");
        form.elements.title.classList.add("is-invalid");
      }
      if (!body) {
        messages.push("문의 내용을 입력해 주세요.");
        form.elements.body.classList.add("is-invalid");
      }
      if (recordId && !/^X\d+$/.test(recordId)) {
        messages.push("자료 번호는 X와 숫자 형식입니다.");
        form.elements.recordId.classList.add("is-invalid");
      }
      if (messages.length) {
        alertBox.hidden = false;
        alertBox.textContent = messages.join(" ");
        return;
      }
      if (state.inquiriesMode !== "ok") {
        alertBox.hidden = false;
        alertBox.textContent = "문의 저장소를 사용할 수 없어 접수 내용을 남기지 않았습니다. 관리자에게 전송되지 않았습니다.";
        return;
      }
      var inquiry = {
        inquiryId: nextInquiryId(),
        type: form.elements.type.value,
        title: title,
        body: body,
        recordId: recordId,
        authorId: currentUser().authorId,
        createdAt: new Date().toISOString()
      };
      state.inquiries.push(inquiry);
      if (!safeSet(KEYS.inquiries, JSON.stringify(state.inquiries))) {
        state.inquiries.pop();
        state.inquiriesMode = "unavailable";
        showBanner();
        alertBox.hidden = false;
        alertBox.textContent = "이 브라우저에는 문의가 저장되지 않았습니다. 관리자에게 전송되지 않았습니다.";
        return;
      }
      alertBox.hidden = true;
      form.reset();
      result.hidden = false;
      result.textContent = inquiry.inquiryId + " 교육용 모의 접수로 이 브라우저에만 남겼습니다. 관리자에게 전송되지 않았습니다.";
    });

    window.addEventListener("hashchange", function () {
      onceSavedId = null;
      onceRouteKey = "";
      passportNotice = null;
      closePreview();
      closeLeave();
      state.focusOnRender = true;
      closeMenus();
      render();
      window.scrollTo(0, 0);
    });
  }

  loadAll();
  bind();
  render();
})();
