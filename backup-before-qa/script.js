/*
  P∞INFINITE 교육용 프로토타입
  이번 단계: 공통 화면, 홈, RECORD, P-ONCE 저장
  라이브러리 열람은 학과 공개 카드만 읽는다.
  MY ARCHIVE는 내 기록과 내가 저장한 카드를 관리한다.
  P-TRACE는 답변 입력, 임시저장, 팝업 미리보기, 다음 단계 이동을 한다.
  P-PASSPORT는 작성자 확인과 공개 범위를 저장한다.
  PIP STUDIO는 가상 관리자가 학과 공개 요청을 검토한다. 모의 권한이다.
  저장소:
    p_infinite_records_v1
    p_infinite_bookmarks_v1
    p_infinite_inquiries_v1
    p_infinite_session_v1
    p_infinite_admin_logs_v1
*/

(function () {
  var KEYS = {
    records: "p_infinite_records_v1",
    bookmarks: "p_infinite_bookmarks_v1",
    inquiries: "p_infinite_inquiries_v1",
    session: "p_infinite_session_v1",
    logs: "p_infinite_admin_logs_v1"
  };

  var USERS = [
    { authorId: "S01", groupId: "G01", groupName: "가상 정책연구학회", role: "student" },
    { authorId: "S02", groupId: "G01", groupName: "가상 정책연구학회", role: "student" },
    { authorId: "S03", groupId: "G02", groupName: "가상 행사기획팀", role: "student" },
    { authorId: "A01", groupId: "", groupName: "지식관리 담당자", role: "admin" },
    { authorId: "A02", groupId: "", groupName: "플랫폼 운영 담당자", role: "admin" }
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
    logs: [],
    logsMode: "ok",
    userId: "S01",
    listMode: "grid",
    focusOnRender: false
  };

  var onceSavedId = null;
  var onceRouteKey = "";
  var onceRemoved = [];
  var passportNotice = null;
  var archiveNotice = "";
  var studioNotice = null;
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
    var logs = readList(KEYS.logs, false);
    state.records = records.items;
    state.recordsMode = records.mode;
    state.bookmarks = bookmarks.items.filter(function (item) {
      return item && typeof item.recordId === "string";
    });
    state.bookmarksMode = bookmarks.mode;
    state.inquiries = inquiries.items;
    state.inquiriesMode = inquiries.mode;
    state.logs = logs.items.filter(function (item) { return item && typeof item.logId === "string"; });
    state.logsMode = logs.mode;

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
    var unavailable = [state.recordsMode, state.bookmarksMode, state.inquiriesMode, state.sessionMode, state.logsMode]
      .some(function (mode) { return mode === "unavailable"; });
    var corrupt = [];
    if (state.recordsMode === "corrupt") corrupt.push("경험 기록");
    if (state.bookmarksMode === "corrupt") corrupt.push("북마크");
    if (state.inquiriesMode === "corrupt") corrupt.push("문의");
    if (state.sessionMode === "corrupt") corrupt.push("사용자");
    if (state.logsMode === "corrupt") corrupt.push("운영기록");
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

  function isAdmin(user) {
    return (user || currentUser()).role === "admin";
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
    if (!record || record.held === true) return false;
    return record.visibility === "department" &&
      record.status === "approved" &&
      record.shareConsent === true &&
      record.authorVerified === true;
  }

  function canView(record, user) {
    if (!record) return false;
    if (record.held === true) return record.authorId === user.authorId;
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

  function persistLogs() {
    if (state.logsMode !== "ok") return false;
    var wrote = safeSet(KEYS.logs, JSON.stringify(state.logs));
    if (!wrote) state.logsMode = "unavailable";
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
    record.reviewAction = "";
    delete record.held;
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
    if (record.held === true) return "비공개 보관";
    if (record.reviewAction === "unpublish") return "공개 중단";
    if (record.status === "returned") return "수정 요청";
    if (record.visibility === "department" && record.status === "approved" && record.shareConsent === true && record.authorVerified === true) return "학과 공개 완료";
    if (record.visibility === "department" && record.status === "pending" && record.shareConsent === true && record.authorVerified === true) return "학과 공개 검토 대기";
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
      '<a class="exp-tab" href="' + libraryQuery(new URLSearchParams(), { cat: [record.category || "기타"] }) + '">' + esc(record.category || "기타") + "</a>" +
      '<a class="exp-title" href="#/card/' + esc(record.recordId) + '">' + esc(record.title) + "</a>" +
      '<p class="exp-meta">' + esc(record.groupName || "소모임 미기록") + " · " + esc(record.year || "연도 미기록") + "</p>" +
      '<p class="exp-summary">' + esc(summary) + "</p>" +
      '<div class="exp-foot"><ul class="tags">' +
      tags.map(function (tag) {
        return '<li><a href="' + libraryQuery(new URLSearchParams(), { tag: [tag] }) + '">#' + esc(tag) + "</a></li>";
      }).join("") +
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
    var section = "";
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
      view = "archive"; title = "My Archive";
    } else if (path === "/faq") {
      view = "faq"; nav = "faq"; title = "이용 안내";
    } else if (path === "/ask") {
      view = "ask"; nav = "ask"; title = "Ask PIP";
    } else if (path === "/studio" || path.indexOf("/studio/") === 0) {
      view = "studio";
      title = "PIP STUDIO";
      section = path === "/studio" ? "home" : (path.split("/")[2] || "home");
    } else if (path === "/privacy") {
      view = "privacy"; title = "개인정보 보호 안내";
    }
    return { path: path, params: params, view: view, nav: nav, title: title, section: section };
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

  function userSwitchHtml(user) {
    function rows(list) {
      return list.map(function (item) {
        var on = item.authorId === user.authorId;
        return '<button type="button" data-user="' + item.authorId + '"' +
          (on ? ' aria-current="true"' : "") + ">" + item.authorId + " · " + esc(item.groupName) + "</button>";
      }).join("");
    }
    return '<p class="menu-label">학생</p>' +
      rows(USERS.filter(function (item) { return item.role !== "admin"; })) +
      '<p class="menu-label">가상 관리자</p>' +
      rows(USERS.filter(function (item) { return item.role === "admin"; }));
  }

  function updateUserUi() {
    var user = currentUser();
    var admin = isAdmin(user);
    document.getElementById("current-user").textContent = user.authorId;
    document.getElementById("menu-user").textContent = user.authorId + " · " + user.groupName;
    var author = document.getElementById("once-author");
    if (author) author.value = user.authorId;
    var html = userSwitchHtml(user);
    document.getElementById("user-switch").innerHTML = html;
    var studioSwitch = document.getElementById("studio-user-switch");
    if (studioSwitch) studioSwitch.innerHTML = html;
    var who = document.getElementById("studio-who");
    if (who) who.textContent = user.authorId + " · " + user.groupName;
    var footerStudio = document.getElementById("footer-studio");
    if (footerStudio) footerStudio.hidden = !admin;
    var menuStudio = document.getElementById("menu-studio");
    if (menuStudio) menuStudio.hidden = !admin;
  }

  function closeMenus() {
    document.getElementById("profile-menu").hidden = true;
    document.getElementById("profile-btn").setAttribute("aria-expanded", "false");
    document.getElementById("site-nav").classList.remove("is-open");
    document.getElementById("nav-toggle").setAttribute("aria-expanded", "false");
    var studioMenu = document.getElementById("studio-user-menu");
    var studioBtn = document.getElementById("studio-user-btn");
    if (studioMenu) studioMenu.hidden = true;
    if (studioBtn) studioBtn.setAttribute("aria-expanded", "false");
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

  function selectedValues(params, key) {
    return params.getAll(key).map(function (value) { return String(value || "").trim(); }).filter(Boolean);
  }

  function libraryQuery(params, changes) {
    changes = changes || {};
    var next = new URLSearchParams();
    ["q", "sort"].forEach(function (key) {
      var value = Object.prototype.hasOwnProperty.call(changes, key) ? changes[key] : (params.get(key) || "");
      if (value) next.set(key, value);
    });
    ["cat", "tag"].forEach(function (key) {
      var values = Object.prototype.hasOwnProperty.call(changes, key) ? changes[key] : params.getAll(key);
      (values || []).forEach(function (value) {
        if (value) next.append(key, value);
      });
    });
    var qs = next.toString();
    return "#/library/search" + (qs ? "?" + qs : "");
  }

  function toggleValue(list, value) {
    var next = list.slice();
    var index = next.indexOf(value);
    if (index === -1) next.push(value);
    else next.splice(index, 1);
    return next;
  }

  function searchPool(params) {
    var q = (params.get("q") || "").trim().toLowerCase();
    var cats = selectedValues(params, "cat");
    var tags = selectedValues(params, "tag");
    var list = publicRecords().filter(function (record) {
      if (cats.length && cats.indexOf(record.category) === -1) return false;
      var recordTags = Array.isArray(record.tags) ? record.tags : [];
      if (tags.length && tags.some(function (tag) { return recordTags.indexOf(tag) === -1; })) return false;
      if (!q) return true;
      var hay = [
        record.recordId, record.title, record.groupName, record.year, record.category,
        record.situation, record.difficulty, record.action, record.lesson, record.source
      ].concat(recordTags).join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    if (params.get("sort") === "old") list.reverse();
    return list;
  }

  function renderResults(params) {
    var input = document.getElementById("result-q");
    input.value = params.get("q") || "";
    var chosenCats = selectedValues(params, "cat");
    var chosenTags = selectedValues(params, "tag");
    var queryText = (params.get("q") || "").trim();
    var filtered = chosenCats.length || chosenTags.length || queryText;
    var matches = searchPool(params);
    document.getElementById("result-count").textContent = (filtered ? "검색 결과 " : "전체 ") + matches.length + "개";
    document.getElementById("result-sort").value = params.get("sort") === "old" ? "old" : "new";

    var cats = document.getElementById("side-cats");
    cats.innerHTML = '<a href="' + libraryQuery(params, { cat: [] }) + '"' +
      (chosenCats.length ? "" : ' aria-current="true"') + ">전체</a>" +
      CATEGORIES.map(function (cat) {
        var on = chosenCats.indexOf(cat) !== -1;
        return '<a href="' + libraryQuery(params, { cat: toggleValue(chosenCats, cat) }) + '"' +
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
        var on = chosenTags.indexOf(tag) !== -1;
        return '<a href="' + libraryQuery(params, { tag: toggleValue(chosenTags, tag) }) + '"' +
          (on ? ' aria-current="page"' : "") + ">#" + esc(tag) + "</a>";
      }).join("")
      : '<span class="muted">공개 카드의 태그가 없습니다.</span>';

    var chips = [];
    if (queryText) {
      chips.push('<a href="' + libraryQuery(params, { q: "" }) + '">검색: ' + esc(queryText) + " ×</a>");
    }
    chosenCats.forEach(function (cat) {
      chips.push('<a href="' + libraryQuery(params, { cat: chosenCats.filter(function (item) { return item !== cat; }) }) + '">' + esc(cat) + " ×</a>");
    });
    chosenTags.forEach(function (tag) {
      chips.push('<a href="' + libraryQuery(params, { tag: chosenTags.filter(function (item) { return item !== tag; }) }) + '">#' + esc(tag) + " ×</a>");
    });
    if (filtered) chips.push('<a href="#/library/search">필터 지우기</a>');
    document.getElementById("result-filters").innerHTML = chips.join("");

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
    var saved = isBookmarked(record.recordId);
    var tags = Array.isArray(record.tags) ? record.tags : [];
    var tagHtml = tags.length
      ? '<ul class="tags">' + tags.map(function (tag) {
        return '<li><a href="' + libraryQuery(new URLSearchParams(), { tag: [tag] }) + '">#' + esc(tag) + "</a></li>";
      }).join("") + "</ul>"
      : "<p>미기록</p>";
    var reviewText = String(record.reviewReason || record.reviewComment || "").trim();
    var reviewLabel = record.reviewAction === "unpublish" ? "공개 중단 사유" : "관리자 검토 의견";
    var privateHtml = owner
      ? '<section class="detail-section"><h2>외부 링크</h2><p>' + externalLinkText(record, true) + "</p></section>" +
        '<section class="detail-section"><h2>첨부파일</h2><p>' + attachmentText(record, true) + "</p><p class=\"muted\">원본 파일은 경험카드와 따로 두며 공개되지 않습니다.</p></section>" +
        '<section class="detail-section"><h2>원본 자료</h2><p>' + esc(fieldText(record.originalContent)) + "</p></section>" +
        '<section class="detail-section"><h2>기록 상태</h2><ul class="plain-list">' +
        "<li>공개 범위: " + esc(VIS_LABEL[record.visibility] || "미기록") + "</li>" +
        "<li>작성자 확인: " + (record.authorVerified === true ? "완료" : "미완료") + "</li>" +
        "<li>공개 동의: " + (record.shareConsent === true ? "동의" : "미동의") + "</li>" +
        "<li>현재 상태: " + esc(phaseLabel(record)) + "</li></ul></section>" +
        '<section class="detail-section" id="owner-review"><h2>' + reviewLabel + "</h2><p>" + esc(reviewText || "남겨진 의견이 없습니다.") + "</p></section>" +
        '<p><a class="text-link" href="#/trace?id=' + esc(record.recordId) + '">정리 화면</a> · <a class="text-link" href="#/passport?id=' + esc(record.recordId) + '">공개 상태</a></p>'
      : '<section class="detail-section"><h2>원본 자료</h2><p>원본 본문, 외부 링크, 첨부파일은 작성자에게만 열려 있습니다.</p></section>';
    var related = publicRecords().filter(function (item) {
      return item.recordId !== record.recordId && item.category && item.category === record.category;
    }).slice(0, 3);
    root.innerHTML =
      '<a class="back-link" href="' + (owner ? "#/archive?tab=mine" : "#/library/search") + '">' + (owner ? "← 나의 기록" : "← 라이브러리") + "</a>" +
      '<article class="paper-doc detail-card">' +
      '<div class="detail-head"><div><p class="kicker">' + esc(record.recordId) + "</p><h1>" + esc(record.title) + "</h1>" +
      '<p class="exp-meta">' + esc(record.groupName || "소모임 미기록") + " · " + esc(record.year || "연도 미기록") + " · 작성 " + esc(record.authorId) + "</p></div>" +
      '<button type="button" class="icon-btn" data-bookmark="' + esc(record.recordId) + '" aria-pressed="' + (saved ? "true" : "false") + '" aria-label="' +
      (saved ? "저장 취소" : "경험카드 저장") + '">' + bookmarkIcon(saved) + "</button></div>" +
      '<div class="meta-row"><a class="chip blue" href="' + libraryQuery(new URLSearchParams(), { cat: [record.category || ""] }) + '">' +
      esc(record.category || "유형 미기록") + "</a></div>" +
      QUESTIONS.map(function (item) {
        return '<section class="detail-section"><h2>' + item[2] + "</h2><p>" + esc(fieldText(record[item[0]])) + "</p></section>";
      }).join("") +
      '<section class="detail-section"><h2>검색 태그</h2>' + tagHtml + "</section>" +
      '<section class="detail-section"><h2>공개 가능한 자료 출처</h2><p>' + esc(fieldText(record.source)) + "</p></section>" +
      privateHtml +
      '<p class="muted">최종 수정일 ' + esc(formatDate(record.updatedAt)) + "</p></article>" +
      '<h2 class="related-title">같은 유형의 공개 카드</h2><div id="detail-related" class="card-grid"></div>';
    renderCards(
      document.getElementById("detail-related"),
      related,
      "같은 유형의 다른 공개 카드가 없습니다."
    );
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

  function phaseKey(record) {
    if (record.held === true) return "held";
    var label = phaseLabel(record);
    var map = {
      "작성 중": "writing",
      "개인 기록 완료": "personal",
      "동아리 공유": "club",
      "학과 공개 검토 대기": "pending",
      "학과 공개 완료": "published",
      "수정 요청": "returned",
      "공개 중단": "stopped"
    };
    return map[label] || "writing";
  }

  function phaseMatch(record, phase) {
    if (!phase) return true;
    var key = phaseKey(record);
    if (phase === "private") return key === "writing" || key === "personal" || key === "held";
    if (phase === "share") return key === "club" || key === "pending" || key === "published" || key === "returned" || key === "stopped";
    if (phase === "public") return key === "club" || key === "published";
    return key === phase;
  }

  function isOpenShare(record) {
    var key = phaseKey(record);
    return key === "club" || key === "published";
  }

  function archiveQuery(params, changes) {
    changes = changes || {};
    var next = new URLSearchParams();
    var tab = Object.prototype.hasOwnProperty.call(changes, "tab") ? changes.tab : (params.get("tab") || "");
    if (tab && tab !== "mine") next.set("tab", tab);
    ["phase", "q", "cat", "sort"].forEach(function (key) {
      var value = Object.prototype.hasOwnProperty.call(changes, key) ? changes[key] : (params.get(key) || "");
      if (value) next.set(key, value);
    });
    var qs = next.toString();
    return "#/archive" + (qs ? "?" + qs : "");
  }

  function archiveContext(params) {
    var rawTab = params.get("tab") || "mine";
    var tab = rawTab === "saved" ? "saved" : "mine";
    var phase = params.get("phase") || "";
    if (!phase && tab === "mine") {
      if (rawTab === "private") phase = "private";
      else if (rawTab === "pending") phase = "pending";
      else if (rawTab === "public") phase = "public";
      else if (rawTab === "returned") phase = "returned";
    }
    return {
      tab: tab,
      phase: phase,
      q: (params.get("q") || "").trim(),
      cat: params.get("cat") || "",
      sort: params.get("sort") || "new"
    };
  }

  function textHits(record, q) {
    if (!q) return true;
    var hay = [record.title, record.category].concat(record.tags || []).join(" ").toLowerCase();
    return hay.indexOf(q.toLowerCase()) !== -1;
  }

  function hasPublicationHistory(record) {
    if (!record || record.held === true) return true;
    if (record.reviewAction || record.reviewComment || record.reviewReason || record.reviewedAt || record.reviewedBy) return true;
    if (record.status === "pending" || record.status === "approved" || record.status === "returned") return true;
    if (record.visibility === "club" || record.visibility === "department") return true;
    if (record.shareConsent === true) return true;
    return false;
  }

  function continueHref(record) {
    var title = String(record.title || "").trim();
    var content = String(record.originalContent || "").trim();
    if (!title || !content) return onceHref(record);
    return "#/trace?id=" + encodeURIComponent(record.recordId);
  }

  function editHref(record) {
    if (!String(record.title || "").trim()) return onceHref(record);
    return "#/trace?id=" + encodeURIComponent(record.recordId);
  }

  function actionLink(href, label) {
    return '<a class="btn btn-line" href="' + href + '">' + label + "</a>";
  }

  function archiveActions(record) {
    var key = phaseKey(record);
    var id = esc(record.recordId);
    var detail = actionLink("#/card/" + id, "상세 보기");
    var edit = actionLink(editHref(record), "수정하기");
    var passport = actionLink("#/passport?id=" + id, key === "personal" ? "공개 설정" : "공개 관리");
    var buttons = [];
    if (key === "writing") {
      buttons.push(actionLink(continueHref(record), "이어 작성하기"));
      buttons.push(detail);
    } else if (key === "personal") {
      buttons.push(detail, edit, passport);
    } else if (key === "club" || key === "published") {
      buttons.push(detail, edit, passport);
    } else if (key === "pending") {
      buttons.push(actionLink("#/card/" + id, "검토 상태 확인"));
      buttons.push('<button type="button" class="btn btn-line" data-withdraw="' + id + '">공개 요청 철회</button>');
    } else if (key === "returned") {
      buttons.push(actionLink("#/card/" + id, "검토 의견 확인"));
      buttons.push(edit);
    } else if (key === "stopped") {
      buttons.push(actionLink("#/card/" + id, "공개 중단 사유 확인"));
      buttons.push(edit);
    } else {
      buttons.push(detail);
    }
    if (key !== "held") {
      if (hasPublicationHistory(record)) {
        buttons.push('<button type="button" class="btn btn-line" data-archive-hold="' + id + '">비공개 보관</button>');
      } else {
        buttons.push('<button type="button" class="btn btn-line" data-archive-delete="' + id + '">삭제</button>');
      }
    }
    return buttons.join("");
  }

  function archiveCard(record, params) {
    var tags = Array.isArray(record.tags) ? record.tags.slice(0, 4) : [];
    var reason = String(record.reviewReason || record.reviewComment || "").trim();
    var key = phaseKey(record);
    var note = "";
    if ((key === "returned" || key === "stopped") && reason) {
      note = '<p class="review-note">' + (key === "stopped" ? "공개 중단 사유" : "검토 의견") + ": " + esc(reason) + "</p>";
    }
    return '<article class="exp-card archive-card">' +
      '<a class="exp-tab" href="' + archiveQuery(params, { tab: "mine", phase: "", cat: record.category || "" }) + '">' + esc(record.category || "유형 미기록") + "</a>" +
      '<a class="exp-title" href="#/card/' + esc(record.recordId) + '">' + esc(record.title || "제목 미기록") + "</a>" +
      '<p class="exp-meta">' + esc(record.recordId) + " · " + esc(record.year || "연도 미기록") + " · " + esc(record.groupName || "소모임 미기록") + "</p>" +
      '<p class="exp-meta">' + esc(phaseLabel(record)) + " · 수정 " + esc(formatDate(record.updatedAt)) + "</p>" +
      (tags.length ? '<ul class="tags">' + tags.map(function (tag) {
        return '<li><a href="' + archiveQuery(params, { tab: "mine", phase: "", q: tag }) + '">#' + esc(tag) + "</a></li>";
      }).join("") + "</ul>" : "") +
      note +
      '<div class="archive-actions">' + archiveActions(record) + "</div></article>";
  }

  function savedCard(item, params) {
    var record = findRecord(item.recordId);
    var user = currentUser();
    if (!record || !canView(record, user)) {
      return '<article class="exp-card archive-locked"><p>현재 열람할 수 없는 자료입니다.</p>' +
        '<div class="archive-actions"><button type="button" class="btn btn-line" data-bookmark="' + esc(item.recordId) + '">북마크 취소</button></div></article>';
    }
    var tags = Array.isArray(record.tags) ? record.tags.slice(0, 4) : [];
    return '<article class="exp-card archive-card">' +
      '<a class="exp-tab" href="' + archiveQuery(params, { tab: "saved", cat: record.category || "" }) + '">' + esc(record.category || "유형 미기록") + "</a>" +
      '<a class="exp-title" href="#/card/' + esc(record.recordId) + '">' + esc(record.title || "제목 미기록") + "</a>" +
      '<p class="exp-meta">' + esc(record.recordId) + " · " + esc(record.year || "연도 미기록") + " · " + esc(record.groupName || "소모임 미기록") + "</p>" +
      '<p class="exp-meta">저장 ' + esc(formatDate(item.savedAt)) + "</p>" +
      (tags.length ? '<ul class="tags">' + tags.map(function (tag) {
        return "<li>#" + esc(tag) + "</li>";
      }).join("") + "</ul>" : "") +
      '<div class="archive-actions"><a class="btn btn-line" href="#/card/' + esc(record.recordId) + '">상세 보기</a>' +
      '<button type="button" class="btn btn-line" data-bookmark="' + esc(record.recordId) + '">북마크 취소</button></div></article>';
  }

  function emptyArchive(text, href, button, image) {
    return '<div class="archive-empty"><img src="' + image + '" alt="">' +
      "<p>" + esc(text) + '</p><a class="btn btn-yellow" href="' + href + '">' + button + "</a></div>";
  }

  function renderArchiveStats() {
    var mine = ownRecords();
    var saved = state.bookmarks.filter(function (item) { return item.authorId === currentUser().authorId; }).length;
    var items = [
      ["전체 기록", mine.length],
      ["작성 중", mine.filter(function (record) { return phaseKey(record) === "writing"; }).length],
      ["공개 기록", mine.filter(isOpenShare).length],
      ["저장한 카드", saved]
    ];
    document.getElementById("archive-stats").innerHTML = items.map(function (item) {
      return '<article class="stat-card"><h2>' + item[0] + "</h2><p>" + item[1] + "</p></article>";
    }).join("");
  }

  function renderArchive(params) {
    var ctx = archiveContext(params);
    renderArchiveStats();
    document.querySelectorAll("#archive-tabs a").forEach(function (link) {
      var name = link.getAttribute("data-tab");
      if (name === ctx.tab) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
      link.setAttribute("href", archiveQuery(params, { tab: name, phase: "" }));
    });

    var note = document.getElementById("archive-note");
    if (archiveNotice) {
      note.hidden = false;
      note.textContent = archiveNotice;
      archiveNotice = "";
    } else {
      note.hidden = true;
    }

    var form = document.getElementById("archive-search");
    var phaseBox = document.getElementById("archive-phases");
    var root = document.getElementById("archive-root");
    var catSelect = document.getElementById("archive-cat");
    var sortSelect = document.getElementById("archive-sort");
    if (catSelect.options.length === 1) {
      CATEGORIES.forEach(function (cat) {
        var option = document.createElement("option");
        option.value = cat;
        option.textContent = cat;
        catSelect.appendChild(option);
      });
    }

    if (ctx.tab === "saved") {
      phaseBox.innerHTML = "";
      var mineMarks = state.bookmarks.filter(function (item) {
        return item && item.authorId === currentUser().authorId;
      });
      if (state.bookmarksMode === "corrupt") {
        form.hidden = true;
        root.innerHTML = '<p class="empty">북마크 저장소를 읽지 못했습니다.</p>';
        return;
      }
      if (!mineMarks.length) {
        form.hidden = true;
        root.innerHTML = emptyArchive("아직 저장한 카드가 없어요.", "#/library", "라이브러리 둘러보기", "assets/pip-rest.png");
        return;
      }
      form.hidden = false;
      document.getElementById("archive-q").value = ctx.q;
      catSelect.value = CATEGORIES.indexOf(ctx.cat) === -1 ? "" : ctx.cat;
      sortSelect.innerHTML = '<option value="new">최근 저장순</option><option value="old">오래 저장순</option>';
      sortSelect.value = ctx.sort === "old" ? "old" : "new";
      var saved = mineMarks.filter(function (item) {
        var record = findRecord(item.recordId);
        if (!record || !canView(record, currentUser())) return !ctx.q && !ctx.cat;
        if (ctx.cat && record.category !== ctx.cat) return false;
        return textHits(record, ctx.q);
      }).sort(function (a, b) {
        var order = String(a.savedAt).localeCompare(String(b.savedAt));
        return ctx.sort === "old" ? order : -order;
      });
      root.innerHTML = saved.length
        ? '<div class="card-grid">' + saved.map(function (item) { return savedCard(item, params); }).join("") + "</div>"
        : '<p class="empty">해당하는 카드가 없습니다.</p>';
      return;
    }

    var phases = [
      ["", "전체"],
      ["writing", "작성 중"],
      ["personal", "개인 기록 완료"],
      ["club", "동아리 공유"],
      ["pending", "공개 검토 대기"],
      ["published", "학과 공개 완료"],
      ["returned", "수정 요청"],
      ["stopped", "공개 중단"]
    ];
    phaseBox.innerHTML = phases.map(function (item) {
      var on = ctx.phase === item[0];
      return '<a href="' + archiveQuery(params, { tab: "mine", phase: item[0] }) + '"' +
        (on ? ' aria-current="page"' : "") + ">" + item[1] + "</a>";
    }).join("");

    var mine = ownRecords();
    if (!mine.length) {
      form.hidden = true;
      root.innerHTML = emptyArchive("아직 남겨진 기록이 없어요.", "#/record", "첫 기록 시작하기", "assets/pip-rest.png");
      return;
    }
    form.hidden = false;
    document.getElementById("archive-q").value = ctx.q;
    catSelect.value = CATEGORIES.indexOf(ctx.cat) === -1 ? "" : ctx.cat;
    sortSelect.innerHTML = '<option value="new">최신 수정순</option><option value="old">오래된순</option><option value="year">활동연도순</option>';
    sortSelect.value = ctx.sort === "old" || ctx.sort === "year" ? ctx.sort : "new";
    var records = mine.filter(function (record) {
      if (!phaseMatch(record, ctx.phase)) return false;
      if (ctx.cat && record.category !== ctx.cat) return false;
      return textHits(record, ctx.q);
    });
    records.sort(function (a, b) {
      if (ctx.sort === "year") {
        var year = String(b.year || "").localeCompare(String(a.year || ""));
        if (year) return year;
      }
      var edited = String(a.updatedAt).localeCompare(String(b.updatedAt));
      return ctx.sort === "old" ? edited : -edited;
    });
    root.innerHTML = records.length
      ? '<div class="card-grid">' + records.map(function (record) { return archiveCard(record, params); }).join("") + "</div>"
      : '<p class="empty">해당하는 기록이 없습니다.</p>';
  }

  function holdRecord(id) {
    var record = findRecord(id);
    if (!record || record.authorId !== currentUser().authorId || record.held === true) return;
    if (!window.confirm("공개 또는 검토 이력이 있어 기록을 삭제하지 않고 비공개로 보관합니다. 계속할까요?")) return;
    if (state.recordsMode !== "ok") {
      archiveNotice = "저장소를 사용할 수 없어 보관하지 않았습니다.";
      render();
      return;
    }
    var snap = cloneRecord(record);
    record.held = true;
    record.visibility = "private";
    record.shareConsent = false;
    record.rightsConfirmed = false;
    record.fileShareConsent = false;
    record.status = "draft";
    record.passportDraft = null;
    record.updatedAt = new Date().toISOString();
    if (!persistRecords()) {
      restoreRecord(record, snap);
      archiveNotice = "보관하지 못했습니다. 기록은 그대로 두었습니다.";
    }
    render();
  }

  function deleteOwnRecord(id) {
    var record = findRecord(id);
    if (!record || record.authorId !== currentUser().authorId) return;
    if (hasPublicationHistory(record)) {
      holdRecord(id);
      return;
    }
    if (!window.confirm("이 기록을 삭제할까요? 라이브러리와 내 기록에서 사라집니다.")) return;
    if (state.recordsMode !== "ok") {
      archiveNotice = "저장소를 사용할 수 없어 삭제하지 않았습니다.";
      render();
      return;
    }
    var snap = cloneRecord(record);
    var index = state.records.indexOf(record);
    state.records.splice(index, 1);
    if (!persistRecords()) {
      state.records.splice(index, 0, snap);
      archiveNotice = "삭제하지 못했습니다. 기록은 그대로 두었습니다.";
      render();
      return;
    }
    var files = (snap.attachments || []).filter(function (file) { return file && file.fileId && file.stored; });
    Promise.all(files.map(function (file) { return deleteStoredFile(snap.recordId, file.fileId); })).then(function (results) {
      if (results.length && results.some(function (ok) { return !ok; })) {
        state.records.splice(index, 0, snap);
        if (!persistRecords()) {
          archiveNotice = "파일 정리를 마치지 못했고 기록도 되돌리지 못했습니다. 새로고침 후 기록을 확인해 주세요.";
        } else {
          archiveNotice = "파일 정리를 마치지 못해 기록을 되돌렸습니다.";
        }
        render();
      }
    });
    render();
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
      var note = "";
      if (record.reviewComment) {
        var noteLabel = record.reviewAction === "unpublish" && record.status === "returned"
          ? "공개 중단 사유"
          : (record.status === "returned" ? "검토 의견" : "이전 검토 의견");
        note = '<p class="review-note">' + noteLabel + ": " + esc(record.reviewComment) + "</p>";
      }
      return '<article class="row-card"><span class="row-id">' + esc(record.recordId) + "</span><span><a href=\"#/card/" +
        esc(record.recordId) + '"><strong>' + esc(record.title) + "</strong></a><small>" +
        esc(phaseLabel(record)) + " · " + esc(record.category || "유형 미기록") + "</small>" + note +
        "</span><span class=\"row-actions\"><a href=\"#/trace?id=" +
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

  function byUpdated(a, b) {
    return String(b.updatedAt).localeCompare(String(a.updatedAt));
  }

  function canApprove(record) {
    return !!record &&
      record.authorVerified === true &&
      record.shareConsent === true &&
      record.rightsConfirmed === true &&
      record.visibility === "department" &&
      record.status === "pending";
  }

  function reviewQueue() {
    return state.records.filter(canApprove).sort(byUpdated);
  }

  function returnedReviewRecords() {
    return state.records.filter(function (record) {
      return record.status === "returned" &&
        record.reviewAction !== "unpublish" &&
        record.visibility === "department" &&
        record.shareConsent === true &&
        record.authorVerified === true;
    }).sort(byUpdated);
  }

  function unpublishedRecords() {
    return state.records.filter(function (record) {
      return record.reviewAction === "unpublish";
    }).sort(byUpdated);
  }

  function clubSharedRecords() {
    return state.records.filter(function (record) {
      return record.visibility === "club" &&
        record.status === "approved" &&
        record.shareConsent === true &&
        record.authorVerified === true;
    }).sort(byUpdated);
  }

  function reviewBucket(tab) {
    if (tab === "approved") return publicRecords();
    if (tab === "returned") return returnedReviewRecords();
    if (tab === "unpublished") return unpublishedRecords();
    return reviewQueue();
  }

  function reviewTab(params) {
    var tab = params && params.get("tab") || "pending";
    if (["pending", "approved", "returned", "unpublished"].indexOf(tab) === -1) tab = "pending";
    return tab;
  }

  function matchesReview(record, query) {
    var q = String(query || "").trim().toLowerCase();
    if (!q) return true;
    return (String(record.title || "") + " " + String(record.category || "")).toLowerCase().indexOf(q) !== -1;
  }

  function reviewStatusLabel(record) {
    if (record.reviewAction === "unpublish") return "공개 중단";
    if (record.status === "returned") return "수정 요청";
    if (record.status === "approved" && record.visibility === "department") return "승인 완료";
    if (record.status === "pending") return "검토 대기";
    return STATUS_LABEL[record.status] || record.status || "미기록";
  }

  function reviewStamp(record) {
    return [
      record.updatedAt, record.authorVerified, record.shareConsent, record.rightsConfirmed,
      record.visibility, record.status, record.reviewAction, record.title, record.situation,
      record.difficulty, record.action, record.lesson, record.source, record.groupName,
      record.year, record.category
    ].join("\u001f");
  }

  function readStoredRecord(id) {
    var got = safeGet(KEYS.records);
    if (!got.ok || got.value == null) return null;
    try {
      var list = JSON.parse(got.value);
      if (!Array.isArray(list)) return null;
      return list.filter(function (item) { return item && item.recordId === id; })[0] || null;
    } catch (err) {
      return null;
    }
  }

  function nextLogId() {
    var max = 0;
    state.logs.forEach(function (item) {
      var match = /^L(\d+)$/.exec(item.logId || "");
      if (match) max = Math.max(max, parseInt(match[1], 10));
    });
    return "L" + String(max + 1).padStart(2, "0");
  }

  function adminCanOpen(record) {
    if (!record) return false;
    if (canApprove(record)) return true;
    if (isLibraryVisible(record)) return true;
    if (record.reviewAction === "unpublish") return true;
    return record.status === "returned" &&
      record.reviewAction !== "unpublish" &&
      record.visibility === "department" &&
      record.shareConsent === true &&
      record.authorVerified === true;
  }

  function reviewRowsMarkup(tab, query) {
    var items = reviewBucket(tab).filter(function (record) { return matchesReview(record, query); });
    if (!items.length) {
      var empty = query
        ? "검색 결과가 없습니다."
        : (tab === "approved"
          ? "승인된 경험카드가 없습니다."
          : tab === "returned"
            ? "수정 요청한 자료가 없습니다."
            : tab === "unpublished"
              ? "공개를 중단한 자료가 없습니다."
              : "검토 대기 중인 자료가 없습니다.");
      return '<tr><td colspan="7">' + empty + "</td></tr>";
    }
    return items.map(function (record) {
      var when = tab === "pending" ? record.updatedAt : (record.reviewedAt || record.updatedAt);
      return "<tr><td>" + esc(record.recordId) + "</td><td>" + esc(fieldText(record.title)) + "</td><td>" +
        esc(record.authorId) + "</td><td>" + esc(fieldText(record.category)) + "</td><td>" +
        esc(formatDate(when)) + "</td><td>" + esc(reviewStatusLabel(record)) + "</td><td>" +
        '<a class="btn btn-line" href="#/studio/review?id=' + esc(record.recordId) + '">검토하기</a></td></tr>';
    }).join("");
  }

  function reviewTableHtml(tab, query) {
    return '<div class="table-wrap"><table class="data-table" id="review-table" data-tab="' + esc(tab) + '"><thead><tr>' +
      "<th>자료 번호</th><th>활동명</th><th>작성자</th><th>활동 유형</th><th>공개 요청일</th><th>검토 상태</th><th></th>" +
      "</tr></thead><tbody id=\"review-rows\">" + reviewRowsMarkup(tab, query) + "</tbody></table></div>";
  }

  function dashboardHtml() {
    var stats = [
      ["학과 공개 경험카드", publicRecords().length],
      ["공개 검토 대기", reviewQueue().length],
      ["동아리 공유 경험카드", clubSharedRecords().length],
      ["수정 요청 자료", returnedReviewRecords().length]
    ];
    var cards = stats.map(function (item) {
      return '<article class="stat-card"><h2>' + item[0] + "</h2><p>" + item[1] + "</p></article>";
    }).join("");
    var recent = publicRecords().slice(0, 5);
    var recentHtml = recent.length
      ? '<ul class="studio-links">' + recent.map(function (record) {
        return '<li><a href="#/studio/review?id=' + esc(record.recordId) + '"><strong>' + esc(record.recordId) +
          "</strong> " + esc(record.title) + "</a><small>" + esc(record.authorId) + " · " +
          esc(formatDate(record.reviewedAt || record.updatedAt)) + "</small></li>";
      }).join("") + "</ul>"
      : '<p class="empty">최근 공개된 경험카드가 없습니다.</p>';
    return '<div class="studio-hello"><div><h1 class="script" lang="en">Good to see you.</h1>' +
      "<p>오늘의 지식관리 업무를 확인해 보세요.</p>" +
      '<p class="muted">교육용 가상 관리자 화면입니다. 실제 보안 접근통제가 아닙니다.</p></div>' +
      '<img src="assets/pip-handoff.png" alt="서류를 전달하는 PIP"></div>' +
      '<div class="stat-grid">' + cards + "</div>" +
      "<section><h2>검토 대기 자료</h2>" + reviewTableHtml("pending", "") + "</section>" +
      "<section><h2>최근 공개 자료</h2>" + recentHtml + "</section>";
  }

  function reviewListHtml(params) {
    var tab = reviewTab(params);
    var labels = [
      ["pending", "검토 대기"],
      ["approved", "승인 완료"],
      ["returned", "수정 요청"],
      ["unpublished", "공개 중단"]
    ];
    var tabs = labels.map(function (item) {
      var current = item[0] === tab ? ' aria-current="page"' : "";
      return '<a href="#/studio/review?tab=' + item[0] + '"' + current + ">" + item[1] + " " +
        reviewBucket(item[0]).length + "</a>";
    }).join("");
    return "<header class=\"studio-block\"><h1>경험카드 검토</h1>" +
      "<p>학과 전체 공개를 요청한 자료만 다룹니다. 개인 기록과 동아리 내부 공유는 이 목록에 넣지 않습니다.</p></header>" +
      '<nav class="studio-tabs" aria-label="검토 상태">' + tabs + "</nav>" +
      '<label class="studio-search">활동명 또는 활동 유형<input id="review-q" type="search" autocomplete="off"></label>' +
      reviewTableHtml(tab, "");
  }

  function reviewDetailHtml(id) {
    var record = findRecord(id);
    if (!record || !adminCanOpen(record)) {
      return '<a class="back-link" href="#/studio/review">← 검토 목록</a><article class="review-card"><h1>검토 대상이 아닙니다.</h1>' +
        "<p>개인 기록과 동아리 내부 공유는 학과 공개 검토 화면에 열지 않습니다. 원본 파일과 비공개 링크도 보여 주지 않습니다.</p></article>";
    }
    var facts = [
      ["자료 번호", record.recordId],
      ["활동명", record.title],
      ["작성자", record.authorId],
      ["동아리 및 소모임", record.groupName],
      ["활동연도", record.year],
      ["활동 유형", record.category],
      ["상황", record.situation],
      ["어려움", record.difficulty],
      ["행동", record.action],
      ["교훈", record.lesson],
      ["검색 태그", (record.tags || []).join(", ")],
      ["공개 가능한 자료 출처", record.source],
      ["작성일", formatDate(record.createdAt)],
      ["최종 수정일", formatDate(record.updatedAt)]
    ].map(function (item) {
      return '<div class="review-fact"><h2>' + item[0] + "</h2><p>" + esc(fieldText(item[1])) + "</p></div>";
    }).join("");
    var student = "<h2>작성자 확인 상태</h2><ul class=\"plain-list\">" +
      "<li>작성자 확인: " + (record.authorVerified === true ? "완료" : "미완료") + "</li>" +
      "<li>공개 동의: " + (record.shareConsent === true ? "유지" : "없음") + "</li>" +
      "<li>개인정보·저작권 확인: " + (record.rightsConfirmed === true ? "완료" : "미완료") + "</li>" +
      "<li>공개 범위: " + esc(VIS_LABEL[record.visibility] || record.visibility || "미기록") + "</li>" +
      "<li>검토 상태: " + esc(reviewStatusLabel(record)) + "</li></ul>" +
      "<p>작성자의 동의와 기록 내용은 관리자가 대신 바꾸지 않습니다.</p>";
    var previous = record.reviewComment
      ? '<p class="review-note">이전 검토 의견: ' + esc(record.reviewComment) + "</p>"
      : "";
    var form = "";
    if (canApprove(record) || isLibraryVisible(record)) {
      var checks = canApprove(record)
        ? '<fieldset><legend>검토 항목</legend>' +
          '<label class="check"><input type="checkbox" name="consent"><span>작성자의 공개 동의를 확인했습니다.</span></label>' +
          '<label class="check"><input type="checkbox" name="rights"><span>개인정보 및 저작권 관련 내용을 검토했습니다.</span></label>' +
          '<label class="check"><input type="checkbox" name="source"><span>공개되는 내용과 자료 출처를 확인했습니다.</span></label>' +
          '<label class="check"><input type="checkbox" name="fit"><span>학과 구성원이 활용하기에 적절한 내용인지 검토했습니다.</span></label></fieldset>'
        : "";
      var buttons = canApprove(record)
        ? '<button type="button" class="btn btn-blue" id="review-approve" data-admin-action="approve" data-id="' + esc(record.recordId) + '" disabled>공개 승인하기</button>' +
          '<button type="button" class="btn btn-line" data-admin-action="return" data-id="' + esc(record.recordId) + '">수정 요청하기</button>'
        : '<button type="button" class="btn btn-line" data-admin-action="unpublish" data-id="' + esc(record.recordId) + '">공개 중단하기</button>';
      var reasonHint = canApprove(record)
        ? "수정 요청에는 사유가 필요합니다. 승인 의견은 비워 둘 수 있습니다."
        : "공개 중단 사유를 입력해 주세요.";
      form = '<form id="review-form" data-id="' + esc(record.recordId) + '" data-stamp="' + esc(reviewStamp(record)) + '">' +
        student + checks +
        '<label class="stack">검토 의견<textarea name="comment" maxlength="1000"></textarea></label>' +
        "<p>" + reasonHint + "</p>" + previous +
        '<div class="trace-actions-right">' + buttons + "</div>" +
        '<p id="review-status" role="status"></p></form>';
    } else {
      form = student + previous + "<p>작성자가 내용을 고치고 다시 공개를 요청하면 검토 대기로 돌아옵니다.</p>";
    }
    return '<a class="back-link" href="#/studio/review">← 검토 목록</a><div class="review-layout">' +
      '<article class="review-card">' + facts + "</article>" +
      '<aside class="review-panel">' + form + "</aside></div>";
  }

  function logsHtml() {
    var items = state.logs.slice().sort(function (a, b) {
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });
    var body = items.length
      ? items.map(function (item) {
        return "<tr><td>" + esc(item.logId) + "</td><td>" + esc(item.adminId) + "</td><td>" + esc(item.recordId) +
          "</td><td>" + esc(item.action) + "</td><td>" + esc(item.beforeStatus) + "</td><td>" + esc(item.afterStatus) +
          "</td><td>" + esc(fieldText(item.reason)) + "</td><td>" + esc(formatDate(item.createdAt)) + "</td></tr>";
      }).join("")
      : '<tr><td colspan="8">저장된 운영기록이 없습니다.</td></tr>';
    return "<header class=\"studio-block\"><h1>운영기록</h1><p>공개 승인, 수정 요청, 공개 중단만 이 목록에 남습니다.</p></header>" +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>기록</th><th>관리자</th><th>자료</th><th>처리</th><th>이전</th><th>이후</th><th>사유</th><th>일시</th></tr></thead><tbody>' +
      body + "</tbody></table></div>";
  }

  function laterHtml(section) {
    var pages = {
      knowledge: ["지식자료 관리", "학과 공식 안내자료, 동아리 운영 노하우, 인수인계 자료, 검토된 Q&A 답변, 학과 행정절차를 다룰 예정입니다. 인수인계서 양식은 아직 정하지 않았습니다. 이 메뉴는 후속 개발 예정입니다."],
      qa: ["Q&A 관리", "학생 질문과 답변을 검토하고, 유용한 답변을 지식자료로 바꾸는 기능은 후속 개발 예정입니다."],
      faq: ["FAQ 관리", "학생용 FAQ를 등록하고 수정하는 기능은 후속 개발 예정입니다."],
      refresh: ["정보 갱신", "오래되었거나 수정이 필요한 정보를 관리하는 기능은 후속 개발 예정입니다."],
      handover: ["관리자 인수인계", "운영 매뉴얼과 미처리 업무, 주요 운영기록을 넘기는 기능은 후속 개발 예정입니다. 지금까지의 처리 이력은 운영기록에 저장됩니다."],
      settings: ["설정", "관리자 설정은 후속 개발 예정입니다. 지금 계정은 교육용 가상 관리자이며, 실제 장학생 선발이나 정식 운영제도가 아닙니다."]
    };
    var item = pages[section];
    if (!item) return '<article class="review-card"><h1>메뉴를 찾지 못했습니다.</h1></article>';
    var extra = section === "handover" ? '<p><a class="btn btn-line" href="#/studio/logs">운영기록 보기</a></p>' : "";
    return '<article class="review-card"><h1>' + item[0] + "</h1><p>" + item[1] + "</p>" + extra + "</article>";
  }

  function commitAdmin(recordId, action) {
    function fail(message) { return { ok: false, message: message }; }
    if (!isAdmin()) return fail("가상 관리자만 처리할 수 있습니다.");
    if (state.recordsMode !== "ok" || state.logsMode !== "ok") return fail("저장소를 사용할 수 없어 처리하지 않았습니다.");
    var record = findRecord(recordId);
    if (!record) return fail("기록을 찾지 못했습니다.");
    var form = document.getElementById("review-form");
    if (!form || form.getAttribute("data-id") !== recordId) return fail("검토 화면을 다시 열어 주세요.");
    var comment = form.elements.comment ? form.elements.comment.value.trim() : "";
    var stored = readStoredRecord(recordId);
    var seen = form.getAttribute("data-stamp");
    if (!stored || reviewStamp(stored) !== seen || reviewStamp(record) !== seen) {
      return fail("기록이 바뀌어 이 화면에서는 처리할 수 없습니다. 검토 목록을 다시 열어 주세요.");
    }
    if (action === "approve") {
      if (!canApprove(stored)) return fail("공개 동의나 검토 요청 상태가 바뀌어 승인할 수 없습니다.");
      var names = ["consent", "rights", "source", "fit"];
      if (names.some(function (name) { return !form.elements[name] || !form.elements[name].checked; })) {
        return fail("검토 항목을 모두 확인해 주세요.");
      }
    } else if (action === "return") {
      if (!canApprove(stored)) return fail("검토 대기 자료만 수정 요청할 수 있습니다.");
      if (!comment) return fail("사유를 입력해 주세요.");
    } else if (action === "unpublish") {
      if (!isLibraryVisible(stored)) return fail("학과에 공개된 자료만 공개를 중단할 수 있습니다.");
      if (!comment) return fail("사유를 입력해 주세요.");
    } else {
      return fail("처리할 수 없는 요청입니다.");
    }
    var labels = { approve: "공개 승인", return: "수정 요청", unpublish: "공개 중단" };
    var snap = cloneRecord(record);
    var before = record.status;
    var now = new Date().toISOString();
    record.reviewedBy = currentUser().authorId;
    record.reviewedAt = now;
    record.reviewComment = comment;
    record.fileShareConsent = false;
    record.updatedAt = now;
    if (action === "approve") {
      record.visibility = "department";
      record.status = "approved";
      record.reviewAction = "approve";
      record.reviewReason = "";
    } else if (action === "return") {
      record.status = "returned";
      record.reviewAction = "return";
      record.reviewReason = comment;
    } else {
      record.status = "returned";
      record.reviewAction = "unpublish";
      record.reviewReason = comment;
    }
    if (!persistRecords()) {
      restoreRecord(record, snap);
      return fail("기록 저장에 실패해 처리하지 않았습니다.");
    }
    var log = {
      logId: nextLogId(),
      adminId: currentUser().authorId,
      recordId: record.recordId,
      action: labels[action],
      beforeStatus: before,
      afterStatus: record.status,
      reason: comment,
      createdAt: now
    };
    state.logs.push(log);
    if (!persistLogs()) {
      state.logs.pop();
      restoreRecord(record, snap);
      var rolled = persistRecords();
      return fail(rolled
        ? "운영기록 저장에 실패해 자료 상태도 되돌렸습니다."
        : "운영기록 저장에 실패했고 자료 상태도 되돌리지 못했습니다. 새로고침 후 기록을 확인해 주세요.");
    }
    var done = {
      approve: "공개 승인했습니다. 라이브러리에 반영했습니다.",
      return: "수정 요청을 저장했습니다.",
      unpublish: "공개를 중단했습니다. 라이브러리에서 제외했습니다."
    };
    return {
      ok: true,
      message: done[action],
      tab: action === "approve" ? "approved" : action === "unpublish" ? "unpublished" : "returned"
    };
  }

  function renderStudio() {
    var admin = isAdmin();
    document.getElementById("studio-denied").hidden = admin;
    document.getElementById("studio-app").hidden = !admin;
    var main = document.getElementById("studio-main");
    if (!admin) {
      if (main) main.innerHTML = "";
      return;
    }
    var route = parseRoute();
    var section = route.section || "home";
    document.querySelectorAll("#studio-side a").forEach(function (link) {
      if (link.getAttribute("data-studio") === section) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    document.getElementById("studio-side").classList.remove("is-open");
    document.getElementById("studio-nav-toggle").setAttribute("aria-expanded", "false");
    document.getElementById("studio-alert").textContent = "알림 " + reviewQueue().length;
    var note = "";
    if (studioNotice) {
      note = '<p class="studio-notice" role="status">' + esc(studioNotice) + "</p>";
      studioNotice = null;
    }
    var body = laterHtml(section);
    if (section === "home") body = dashboardHtml();
    else if (section === "review") body = route.params.get("id") ? reviewDetailHtml(route.params.get("id")) : reviewListHtml(route.params);
    else if (section === "logs") body = logsHtml();
    main.innerHTML = note + body;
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
      record.reviewAction = "";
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
    document.body.classList.toggle("is-studio", route.view === "studio" && isAdmin());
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
    if (state.bookmarksMode === "corrupt") {
      showBanner();
      return;
    }
    var me = currentUser().authorId;
    var exists = isBookmarked(id);
    var before = state.bookmarks.slice();
    if (exists) {
      state.bookmarks = state.bookmarks.filter(function (item) {
        return !(item.recordId === id && item.authorId === me);
      });
    } else {
      var record = findRecord(id);
      if (!record || !canView(record, currentUser())) return;
      state.bookmarks.push({ recordId: id, authorId: me, savedAt: new Date().toISOString() });
    }
    if (state.bookmarksMode === "ok") {
      if (!safeSet(KEYS.bookmarks, JSON.stringify(state.bookmarks))) {
        state.bookmarks = before;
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

    document.getElementById("studio-nav-toggle").addEventListener("click", function () {
      var side = document.getElementById("studio-side");
      var open = !side.classList.contains("is-open");
      side.classList.toggle("is-open", open);
      this.setAttribute("aria-expanded", open ? "true" : "false");
    });

    document.getElementById("studio-user-btn").addEventListener("click", function () {
      var menu = document.getElementById("studio-user-menu");
      var open = menu.hidden;
      menu.hidden = !open;
      this.setAttribute("aria-expanded", open ? "true" : "false");
    });

    var studioMain = document.getElementById("studio-main");
    studioMain.addEventListener("submit", function (event) {
      if (event.target.id === "review-form") event.preventDefault();
    });
    studioMain.addEventListener("change", function (event) {
      var form = document.getElementById("review-form");
      var approve = document.getElementById("review-approve");
      if (!form || !approve || !form.contains(event.target)) return;
      var names = ["consent", "rights", "source", "fit"];
      approve.disabled = names.some(function (name) { return !form.elements[name].checked; });
    });
    studioMain.addEventListener("input", function (event) {
      if (event.target.id !== "review-q") return;
      var rows = document.getElementById("review-rows");
      var table = document.getElementById("review-table");
      if (!rows || !table) return;
      rows.innerHTML = reviewRowsMarkup(table.getAttribute("data-tab"), event.target.value);
    });
    studioMain.addEventListener("click", function (event) {
      var button = event.target.closest("[data-admin-action]");
      if (!button || button.disabled) return;
      var result = commitAdmin(button.getAttribute("data-id"), button.getAttribute("data-admin-action"));
      if (!result.ok) {
        var status = document.getElementById("review-status");
        if (status) status.textContent = result.message;
        return;
      }
      studioNotice = result.message;
      var next = "#/studio/review?tab=" + result.tab;
      if ((location.hash || "") === next) render();
      else location.hash = next;
    });

    document.addEventListener("click", function (event) {
      var profile = document.querySelector(".profile");
      if (!profile.contains(event.target)) {
        document.getElementById("profile-menu").hidden = true;
        document.getElementById("profile-btn").setAttribute("aria-expanded", "false");
      }
      var studioProfile = document.querySelector(".studio-profile");
      if (studioProfile && !studioProfile.contains(event.target)) {
        document.getElementById("studio-user-menu").hidden = true;
        document.getElementById("studio-user-btn").setAttribute("aria-expanded", "false");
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

    document.getElementById("result-sort").addEventListener("change", function () {
      var route = parseRoute();
      var next = libraryQuery(route.params, { sort: this.value === "old" ? "old" : "" });
      if ((location.hash || "") === next) render();
      else location.hash = next;
    });

    document.getElementById("view-grid").addEventListener("click", function () {
      state.listMode = "grid";
      render();
    });
    document.getElementById("view-list").addEventListener("click", function () {
      state.listMode = "list";
      render();
    });

    function goArchive(next) {
      if ((location.hash || "") === next) render();
      else location.hash = next;
    }

    document.getElementById("archive-search").addEventListener("submit", function (event) {
      event.preventDefault();
      var route = parseRoute();
      goArchive(archiveQuery(route.params, { q: document.getElementById("archive-q").value.trim() }));
    });
    document.getElementById("archive-cat").addEventListener("change", function () {
      var route = parseRoute();
      goArchive(archiveQuery(route.params, { cat: this.value }));
    });
    document.getElementById("archive-sort").addEventListener("change", function () {
      var route = parseRoute();
      goArchive(archiveQuery(route.params, { sort: this.value === "new" ? "" : this.value }));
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
      var hold = event.target.closest("[data-archive-hold]");
      if (hold) {
        holdRecord(hold.getAttribute("data-archive-hold"));
        return;
      }
      var remove = event.target.closest("[data-archive-delete]");
      if (remove) {
        deleteOwnRecord(remove.getAttribute("data-archive-delete"));
        return;
      }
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
      record.reviewAction = "";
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
