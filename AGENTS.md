# 공유 전 체크

## 프로젝트 규칙 (사용자가 정함, 항상 지킬 것)
- 가짜뉴스·혐오표현 판별 코치. 게시물을 붙여 넣으면 출처·날짜·근거·표현을 점검하고 왜 문제인지, 확인 방법을 알려 준다.
- 심사위원이 로그인 없이 링크로 바로 쓴다.
- "진짜/가짜" 판결 금지. 결과는 "공유 멈춤 / 더 확인 필요 / 확인 단서 충분" 세 가지로만.
- 정당·정치인·언론사·종교 이름으로 판단하지 않는다.
- 로그인 없음. 기록은 localStorage "shareCheck.v1" 키 하나에만. 점검한 글 원문은 저장하지 않는다.
- 모든 화면에 "🆘 도움·신고" 버튼. 글 점검 전에 피해·위기 표현을 먼저 검사한다.
- 요청한 것만 바꾸고 다른 기능·디자인은 그대로. 끝나면 바꾼 내용을 3줄로 보고.
- 사용자는 [목적][화면][데이터][하지 말 것][완료 기준] 양식으로 한 번에 한 가지씩 요청한다.

## 이 앱
- 주소는 해시 방식(#/start 등). 화면 목록은 src/routes.tsx, 화면 이름은 src/screens.ts.
- #/start 시작: 제목·부제·고지 3줄, "알겠어요, 시작할게요" → 동의 시각 저장 후 #/home.
- 동의 기록이 없으면 #/start로 보냄. 예외로 #/help는 동의 전에도 열림(피해자가 바로 가야 하므로).
- #/home 홈: 오늘 점검 수 칩, 큰 카드 "게시물 점검하기", 2열 카드 4개, 작은 "⚙️ 설정".
- #/settings 설정: 스위치 3개(글자 크게 17→20px, 움직임 줄이기, 점검한 글도 저장 — 끄면 저장된 원문도 지움),
  "판별 자가 점검"(src/selfTests.ts의 STANDARD_TESTS를 돌려 "n / N 일치", 다른 줄 빨강 — 사용자가 준 표준 테스트 32문장, 문장마다 지정 함수 하나로만 비교, 2026-12-21 기준 32/32),
  앱 정보(src/version.ts 버전·규칙 버전), "처음 고지 다시 보기"(#/start), "내 기록 모두 지우기".
- 글자 크기·움직임은 src/display.ts applyDisplay로 html에 적용(시작 전 main.tsx + Layout에서 변경 시).
- 저장할 때마다 store.save가 180일 지난 기록 삭제, 30일 지난 기록의 원문(text) 삭제.
- "내 기록 모두 지우기"(src/components/ClearAllButton.tsx): 확인 창 "기록을 모두 지울까요? 되돌릴 수 없어요." → clearAll → #/start.
- #/practice 판별 연습: 가상 게시물 10문제(src/practiceData.ts, 실제 이름 없음, 신호 이름 SIGNAL_NAMES에 OPINION·SATIRE 추가),
  섞어서 출제(다시 하기 때 직전 문제가 첫 문제로 안 나오게), "공유 OK/더 확인/공유 멈춤" → 정답·해설·핵심 신호 → "다음 문제",
  10문제 후 점수·가장 자주 놓친 신호(이번 판 기준)·"다시 하기". 답할 때마다 practice{answered, correct, missed} 저장(틀리면 핵심 신호 +1).
- #/records 내 기록: 요약 4개(점검·보류·다시 쓰기 수, 연습 정답률), 최근 7일 SVG 막대(정보 등급별로 쌓음, 의견 글은 회색, 낭독기용 숨은 표),
  점검 목록 최근 30개(시각, 두 신호등, 신호 이름 — 원문 없음), "내 기록 모두 지우기".
- #/rewrite 고쳐 쓰기: "같은 이야기도 다르게 말할 수 있어요", 걸린 신호 묶음별 예시 문장 카드(점검한 글 없으면 전부),
  "직접 다시 써 보기" + "다시 점검"(위기 검사 먼저 → 원래 글의 링크·날짜·출처는 그대로 두고 본문만 바꿔 checkInfo·checkHate),
  둘 다 초록이면 "잘 바꿨어요!". 다시 쓴 문장은 저장 안 함. 들어오면 마지막 기록 decision="rewrite".
  신호등 카드는 Result.tsx의 INFO_LIGHT·HATE_LIGHT·LightCard를 export해서 같이 씀.
- #/verify 확인하는 법: SIFT 카드 4개(체크, 저장 안 함), 검색어 칸(메모리의 본문에서 src/keywords.ts가 3~5개 뽑음, 수정 가능),
  "포털 검색"(네이버)·"뉴스 검색"(구글 뉴스) 새 탭, 접는 "이미지 출처 찾는 법", "찾은 곳 기록" 2칸(저장 안 함) →
  둘 다 채우면 setSelfCheck('C1')로 결과의 C1 자동 체크·재계산(-2점), "결과로 돌아가기".
- #/check 입력: 본문(2,000자), 접는 "추가 정보"(링크·날짜·출처·링크 종류), 체크 3개, "예시 글 넣어 보기", "점검하기".
  순서: checkSafety → 걸리면 도움 화면 → "안내를 확인했어요" 후 이어서 checkInfo·checkHate → checks에 기록 저장 → #/result.
- #/result 결과: 정보·표현 카드 2개, 신호 카드(표현 신호는 줄 번호만), 자기 확인 C1·C2로 즉시 재계산(기록도 갱신),
  "공유 보류할게요"는 기록 decision을 "hold"로. 방금 점검한 글은 메모리에만(src/currentCheck.ts) → 새로고침하면 "다시 붙여 넣어 주세요".
- 신호 설명 문장(EXPLAIN)과 결과 카드 문구(RESULT_LINES)는 src/explain.ts, 사용자가 준 문장 그대로.
  H3의 [도움·신고 안내]는 도움 화면 링크로 보임. C1·C2는 설명 문장 없음. 신호 이름은 함수 쪽 이름 유지.
- checks 기록: {id, at, date, info{level,score,signals}, hate{level,signals}, inputs{hasLink,linkType,hasDate,hasImage,quoted,satire}, selfChecks, decision}.
  원문·링크·출처는 저장 안 함(settings.saveText일 때만 text에 앞 300자).
- #/help 도움·신고 안내: "혼자 해결하지 않아도 돼요" + 기관 카드 7개(src/helpContacts.tsx, 연락처 확인일 2026-12-03, 사용자가 준 값).
- 피해·위기 감지 규칙은 src/safety.ts 맨 위 목록. checkSafety(text) → harm/harmImage/crisis/none (겹치면 위기 우선).
- 덮어 띄우는 도움 화면: guardText(text)를 부르면 감지 시 전체 화면으로 뜸(src/safetyOverlay.ts). "안내를 확인했어요"로만 닫힘.
  점검 화면을 만들 때 글을 점검하기 전에 guardText를 먼저 불러야 함.
- 정보 점검: src/checkInfo.ts의 checkInfo(input) → {level: stop/check/ok/opinion, score, signals, opinion, satire}.
  단어·점수는 RULES 한곳(I1~I8, C1·C2). 브라우저 콘솔에서 window.checkInfo로 시험 가능. 화면은 아직 없음.
- 표현 점검: src/checkHate.ts의 checkHate({text, quoted}) → {level: incite/belittle/none, signals, safetyAsk, quotedNote, positions(줄 번호)}.
  목록은 HATE_RULES 한곳(GROUPS·지역·나라, H1~H4). 결과에 문제 단어를 넣지 않음. 콘솔 window.checkHate.
  알려진 점: H1의 "다"가 평범한 문장 끝("여자는 학교에 갔다", "급식은 맛있었다")도 잡음. 사용자에게 알렸고 결정 대기.
- 공통 상단 바: 왼쪽 ←(홈으로, 시작·홈 제외)+화면 이름, 오른쪽 빨간 "🆘 도움·신고".
- 저장소(src/store.ts): load·save·update·clearAll·useStore. 처음 값 {schema:1, consent, settings, checks, practice}.
  localStorage가 막혀도 메모리로 동작. checks 항목은 at(ISO 시각)으로 오늘 수를 셈.
- 디자인(사용자 지정): 바탕 #F6F8FB, 주색 primary #2F5BEA, 신호등 stop/pause/go와 연한색(-soft). 흰 글자·작은 글자에는
  대비 때문에 진한 stop-ink·go-ink, 노랑 위 글자는 pause-ink(#7A4E00). 공통 클래스 .card .btn(52px) .btn-sm(44px)
  .btn-primary/secondary/danger/danger-outline은 src/index.css. 화면 전환 0.2초 페이드(움직임 줄이기·기기 설정이면 없음).
- 접근성: 포커스 링 3px, "본문 바로가기", 화면 이동 시 h1로 초점(Layout), 결과 신호등 영역 aria-live, 도움 화면 Tab 가둠.
  연습 버튼은 색 외에 "✓ 정답 / ✕ 내 선택" 글자로도 구분. 파비콘 public/favicon.svg(돋보기).
- GitHub Pages용: vite.config.ts에 base './'(빌드 결과의 파일 경로가 ./assets/… 상대 경로). 서버·DB 없이 브라우저만으로 동작(기록은 localStorage, 해시 주소).
  index.html은 맨 위 폴더에 있지만 빌드가 필요한 구조 — npm run build 후 dist 폴더 내용을 올린다. 글꼴만 외부(jsdelivr Pretendard).
- GitHub: 저장소 kimkiwoo-turbo/Fake-news(공개), main에 올리면 .github/workflows/pages.yml이 빌드해서
  https://kimkiwoo-turbo.github.io/Fake-news/ 에 자동 반영. BAZE 게시 주소(fakenews.baze.cloud)와는 따로 움직임.
