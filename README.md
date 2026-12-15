# 시동월드 (Sidong World)

8090·겨울 감성 라디오와 크리에이터 허브를 한 장에 담은 정적 웹사이트입니다.
빌드 도구 없이 HTML·CSS·JS 만으로 동작해서 **GitHub Pages · Cloudflare Pages 어디에나 폴더째 올리면 바로 열립니다.**

- 브랜드 소개 · LP 카세트 스타일 라디오 플레이어(유튜브 7편) · 채널 허브 · 방명록
- 모바일/PC 반응형, 다크 테마, 눈 내리는 배경, 키보드 접근성 지원
- 외부 라이브러리 없음 (YouTube IFrame API, Google Fonts만 사용)

## 폴더 구조

보기 편하게 정리했습니다.

```
sidongworld/
├── index.html              # 사이트 본문 (히어로·라디오·허브·소개·방명록)
├── 404.html                # 없는 주소로 들어왔을 때 보이는 페이지
├── site.webmanifest        # 홈 화면에 추가할 때 쓰는 정보
├── robots.txt
├── .nojekyll               # GitHub Pages에서 Jekyll 처리를 건너뛰게 함
├── assets/
│   ├── css/style.css
│   ├── js/app.js
│   └── img/                # 히어로 배경, 썸네일 7장, 프로필, 아이콘
└── README.md
```

## 로컬에서 미리 보기

```bash
cd sidongworld
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000
```

> 유튜브 재생은 인터넷이 연결돼 있어야 하고, 일부 브라우저는 자동 재생을 막습니다.
> 그때는 영상 화면의 재생 버튼을 한 번 눌러 주세요. (사이트가 안내 문구를 띄웁니다.)

## 배포 1 — GitHub Pages (무료, `아이디.github.io`)

### 방법 A. 웹에서 파일 올리기
1. github.com → **New repository** → 이름 `sidongworld` → Public → Create
2. **uploading an existing file** → 이 폴더(`sidongworld`) 안의 파일과 `assets` 폴더를 통째로 끌어다 놓기 → Commit
3. **Settings → Pages → Build and deployment**
   - Source: `Deploy from a branch`
   - Branch: `main` / 폴더: `/ (root)` → Save
4. 1~2분 뒤 `https://<아이디>.github.io/sidongworld/` 로 열립니다.

### 방법 B. git 명령으로 올리기
```bash
cd sidongworld
git init -b main
git add .
git commit -m "feat: 시동월드 웹사이트"
git remote add origin https://github.com/<아이디>/sidongworld.git
git push -u origin main
```
그다음 위 3번(Settings → Pages)을 그대로 하면 됩니다.

### 주소를 `sidongworld.github.io` 로 쓰고 싶다면
저장소 이름을 **`<아이디>.github.io`** 로 만들고 파일을 루트에 올리면
`https://sidongworld.github.io/` 처럼 아이디가 들어간 기본 주소로 열립니다.
(원하는 이름이 이미 쓰이고 있으면 GitHub가 거절하니, 그때는 `sidongworld-site` 같은 이름 + `/저장소명/` 주소를 쓰면 됩니다.)

## 배포 2 — Cloudflare Pages (무료, `*.pages.dev`)

1. dash.cloudflare.com → **Workers & Pages → Create → Pages**
2. **Upload assets** 탭에서 `sidongworld` 폴더를 통째로 끌어다 놓기 → Deploy
   (Git으로 연결하려면 Framework preset **None**, Build command 비우기, Output directory `/`)
3. `https://<프로젝트명>.pages.dev` 주소가 바로 나옵니다. 전 세계 CDN, HTTPS 자동.

## 배포 후에 바꿔 둘 것

- ✅ `index.html` 의 `og:image`, `og:url` — `https://soooveee81-design.github.io/sidongworld/` 기준으로 반영 완료
- ✅ `robots.txt` 는 인덱싱 허용 / 사이트맵은 아직 없음
- 나중에 `.com` 도메인을 사면 두 서비스 모두 **Custom domain** 에서 무료로 연결할 수 있습니다.

## 지금 공개된 주소

- **https://soooveee81-design.github.io/sidongworld/** (GitHub Pages, `main` / `/`)
- 저장소: https://github.com/soooveee81-design/sidongworld (Public)

## 방명록을 모두에게 공유하기

지금 방명록은 방문자 **브라우저(localStorage)** 에만 저장됩니다.
서버가 없는 정적 사이트라서, 모든 사람이 같은 글을 보려면 작은 저장소를 하나 붙여야 합니다.
바꿀 곳은 `assets/js/app.js` 의 방명록 부분 **두 함수**뿐입니다.

```js
// 지금
function loadEntries() { ... localStorage ... }
function saveEntries(arr) { ... localStorage ... }

// 바꿀 모습 (예: Google Apps Script 웹앱)
function loadEntries() {
  return fetch(API_URL).then(function (r) { return r.json(); });
}
function saveEntries(arr) {
  return fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(arr[0])   // 새 글 한 개만 보내기
  });
}
```
`render()` 가 비동기 결과를 받도록 `loadEntries().then(render)` 형태로 손보면 됩니다.

### 추천: Google Apps Script + Google Sheet (무료)
1. 구글 시트를 만들고 1행에 `ts, name, mood, text` 를 적습니다.
2. 확장 프로그램 → **Apps Script** 에 아래를 붙여 넣고 **배포 → 웹 앱**(액세스: 모든 사용자)으로 배포해 URL을 받습니다.

```js
function doGet() {
  const sh = SpreadsheetApp.getActiveSheet();
  const rows = sh.getDataRange().getValues().slice(1);
  return ContentService
    .createTextOutput(JSON.stringify(rows.map(r => ({ ts: +r[0], name: r[1], mood: r[2], text: r[3] }))))
    .setMimeType(ContentService.MimeType.JSON);
}
function doPost(e) {
  const b = JSON.parse(e.postData.contents);
  SpreadsheetApp.getActiveSheet().appendRow([Date.now(), b.name, b.mood, b.text]);
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
```
3. `app.js` 의 두 함수를 위 fetch 버전으로 바꾸고 `API_URL` 을 넣습니다.
   (스팸이 걱정되면 Apps Script 쪽에서 하루 3개 제한, 욕설 필터를 추가하세요.)

Firebase Firestore, Supabase, Formspree 같은 서비스도 같은 방식으로 붙일 수 있습니다.

## 내용 고치기

| 무엇을 | 어디서 |
| --- | --- |
| 라디오 곡 추가·변경 | `assets/js/app.js` 위쪽 `tracks` 배열 (유튜브 영상 ID 11자리) |
| 곡 소개 문구·길이 | 같은 배열의 `title` / `meta` / `dur` |
| 첫 화면 문구 | `index.html` 의 `.hero` 부분 |
| 채널 카드 링크 | `index.html` 의 `#hub` 안 `href` |
| 방명록 첫 인사 | `app.js` 의 `seeds` 배열 |
| 색·분위기 | `assets/css/style.css` 맨 위 `:root` 변수 (`--amber`, `--bg` 등) |
| 썸네일·배경 이미지 | `assets/img/` (같은 파일명으로 바꾸면 그대로 반영) |

## 확인해 둔 것

- 7편의 영상 ID는 실제 업로드된 공개 영상 기준입니다. 영상을 **비공개**로 바꾸면 플레이어에서 재생되지 않습니다.
- 라디오는 유튜브 정책상 실제 재생이 유튜브 플레이어에서 이루어지므로, 일부 기기에서는 첫 재생 시 한 번 더 눌러야 할 수 있습니다.
- 이미지 최적화: 히어로 1920×1080 208KB, 썸네일 720×405 48~78KB, 전체 이미지 약 1.2MB.
