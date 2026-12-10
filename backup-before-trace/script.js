/*
  P∞INFINITE 교육용 프로토타입
  이번 단계: 공통 화면, 홈, RECORD, P-ONCE 저장
  라이브러리 열람은 학과 공개 카드만 읽는다.
  P-TRACE, P-PASSPORT, MY ARCHIVE, ASK PIP, PIP STUDIO는 저장 없이 상태를 보여 주는 골격이다.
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
        esc(record.recordId) + '">정리 화면</a></span></article>';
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
    document.getElementById("archive-root").innerHTML = recordLinks(records, empty);
  }

  function renderTrace(params) {
    var root = document.getElementById("trace-root");
    var id = params.get("id") || "";
    var record = findRecord(id);
    var user = currentUser();
    if (!record || record.authorId !== user.authorId) {
      root.innerHTML = '<div class="paper-doc"><p>정리할 내 기록을 고르세요.</p>' +
        recordLinks(ownRecords(), "아직 올린 활동자료가 없습니다. P-ONCE에서 먼저 남길 수 있습니다.") + "</div>";
      return;
    }
    root.innerHTML =
      '<div class="trace-grid"><article class="paper-doc"><h2>활동 내용</h2><p class="muted">' +
      esc(record.recordId) + " · " + esc(record.title) + "</p><p>" + esc(fieldText(record.originalContent)) +
      '</p><p class="muted">출처 ' + esc(fieldText(record.source)) + "</p></article><article class=\"paper-doc\"><h2>질문</h2>" +
      QUESTIONS.map(function (item) {
        return '<div class="q-item"><strong>' + item[1] + '</strong><p><span class="muted">' + item[2] + "</span> · " +
          esc(fieldText(record[item[0]])) + "</p></div>";
      }).join("") +
      "<p>답변을 고쳐 저장하는 칸은 다음 단계에서 연결됩니다. 자료에 없는 문장은 채우지 않습니다.</p></article></div>";
  }

  function renderPassport(params) {
    var root = document.getElementById("passport-root");
    var id = params.get("id") || "";
    var record = findRecord(id);
    var user = currentUser();
    if (!record || record.authorId !== user.authorId) {
      root.innerHTML = '<div class="paper-doc"><p>상태를 볼 내 기록을 고르세요.</p>' +
        recordLinks(ownRecords(), "확인할 기록이 없습니다.") + "</div>";
      return;
    }
    var rows = [
      ["활동명", record.title],
      ["경험카드", record.recordId],
      ["기존 활동자료", fieldText(record.documentType)],
      ["원본 출처", fieldText(record.source)],
      ["작성자 확인", record.authorVerified ? "확인함" : "확인 전"],
      ["공개 동의", record.shareConsent ? "동의함" : "동의하지 않음"],
      ["공개 범위", VIS_LABEL[record.visibility] || record.visibility],
      ["승인 상태", STATUS_LABEL[record.status] || record.status],
      ["AI 처리 동의", record.aiConsent ? "동의함" : "동의하지 않음"]
    ];
    root.innerHTML = '<article class="paper-doc"><h2>' + esc(record.title) + "</h2>" +
      rows.map(function (row) {
        return '<h3 class="block-label">' + row[0] + "</h3><p>" + esc(row[1]) + "</p>";
      }).join("") +
      "<h3 class=\"block-label\">이후 단계에서 적용할 규칙</h3><p>기본 범위는 나만 보기입니다. 작성자 확인과 공개 동의가 없으면 공개되지 않습니다. 동아리 공개는 그 소모임에만 보이고, 학과 공개는 검토 승인 뒤에 라이브러리에 나옵니다. 동의를 철회하면 바로 비공개가 됩니다. 범위를 바꾸거나 승인된 카드를 고치면 공개를 멈추고 검토를 다시 합니다. AI 처리 동의와 공개 동의는 따로 둡니다.</p>" +
      "<p>이번 화면에서는 값을 바꾸지 않습니다.</p></article>";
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

  function showOnceSuccess(record) {
    document.getElementById("once-form").hidden = true;
    var box = document.getElementById("once-success");
    box.hidden = false;
    document.getElementById("once-success-detail").textContent =
      record.recordId + " · " + record.title + " 기록을 비공개 초안으로 저장했습니다. 공개 동의와 AI 처리 동의는 따로 남아 있습니다.";
    document.getElementById("once-to-trace").setAttribute("href", "#/trace?id=" + record.recordId);
    var heading = box.querySelector("h2");
    if (heading) heading.focus();
  }

  function renderOnce() {
    updateUserUi();
    var group = document.querySelector("#once-form [name=groupName]");
    if (group && !group.value) group.value = currentUser().groupName;
    if (onceSavedId && findRecord(onceSavedId)) showOnceSuccess(findRecord(onceSavedId));
    else showOnceForm();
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
      form.elements.tags.value = "청년정책, 공모전, 주거";
      form.elements.aiConsent.checked = false;
      clearInvalid(form);
      document.getElementById("once-alert").hidden = true;
      form.elements.title.focus();
    });

    document.getElementById("once-another").addEventListener("click", function () {
      onceSavedId = null;
      document.getElementById("once-form").reset();
      document.getElementById("once-form").elements.year.value = "2026";
      document.getElementById("once-form").elements.groupName.value = currentUser().groupName;
      showOnceForm();
    });

    document.getElementById("once-form").addEventListener("submit", function (event) {
      event.preventDefault();
      var form = event.target;
      var alertBox = document.getElementById("once-alert");
      clearInvalid(form);
      var title = form.elements.title.value.trim();
      var content = form.elements.originalContent.value.trim();
      var year = form.elements.year.value.trim();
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
        messages.push("활동연도는 네 자리 숫자로 입력해 주세요.");
        form.elements.year.classList.add("is-invalid");
      }
      if (messages.length) {
        alertBox.hidden = false;
        alertBox.textContent = messages.join(" ");
        var first = form.querySelector(".is-invalid");
        if (first) first.focus();
        return;
      }
      if (state.recordsMode !== "ok") {
        alertBox.hidden = false;
        alertBox.textContent = state.recordsMode === "corrupt"
          ? "기존 저장 기록을 읽지 못해 새 기록을 덮어쓰지 않았습니다."
          : "이 브라우저에는 기록이 저장되지 않았습니다.";
        return;
      }
      var user = currentUser();
      var groupName = form.elements.groupName.value.trim() || user.groupName;
      var known = USERS.filter(function (item) { return item.groupName === groupName; })[0];
      var groupId = known ? known.groupId : (groupName === user.groupName ? user.groupId : "G-UNLISTED");
      var now = new Date().toISOString();
      var tags = form.elements.tags.value.split(",").map(function (tag) { return tag.trim(); }).filter(Boolean);
      var record = {
        recordId: nextRecordId(),
        authorId: user.authorId,
        groupId: groupId,
        groupName: groupName,
        title: title,
        year: year,
        category: form.elements.category.value,
        documentType: form.elements.documentType.value,
        originalContent: content,
        source: form.elements.source.value.trim(),
        tags: tags,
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
      state.records.push(record);
      if (!persistRecords()) {
        state.records.pop();
        alertBox.hidden = false;
        alertBox.textContent = "이 브라우저에는 기록이 저장되지 않았습니다. 새로고침하면 입력 내용이 사라집니다.";
        return;
      }
      alertBox.hidden = true;
      onceSavedId = record.recordId;
      form.reset();
      showOnceSuccess(record);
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
