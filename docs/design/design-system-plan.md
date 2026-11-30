# 디자인 시스템 적용 계획

작성 2026-11-27. 기준 문서: `docs/design/design-system.md`(무엇을 따르고 왜 다른지). 이 문서는 **어떤 순서로, 어디까지, 무엇을 확인하고 끝내는지**를 정한다. 작업은 이 문서의 체크 목록만 따라 진행하고, 단계가 끝날 때마다 체크를 표시해 커밋한다.

## 0. 최종 결과와 완료 정의

최종 결과: `uwi`의 모든 화면이 Primer를 바탕으로 한 하나의 토큰·부품 체계로 그려지고, 그 체계에서 벗어난 값은 모두 이유가 적힌 예외 목록에만 있다.

완료는 아래 여덟 개가 **모두** 참일 때다. 하나라도 거짓이면 완료가 아니다.

1. 디자인 점검 스크립트(`uwi/check/design_guard.py`)의 위반이 0이다. 위반은 옛 이름, tokens.css 밖의 색 값, 숫자로 직접 쓴 새 크기(px·rem), 토큰 밖의 글자 크기·모서리·그림자, 대비 미달이다. 토큰과 화면 높이를 계산으로 조합한 배치 값과 움직일 속성 목록은 새 값이 아니므로 허용한다.
2. 대비 점검: 모든 글자 색과 바탕 짝이 라이트·다크 모두 4.5:1 이상, 강조 테두리와 포커스 링은 3:1 이상, 기본 선은 Primer 기본 선과 같은 수준(라이트 1.4, 다크 1.85 이상)이다. Primer 기본 선 자체가 1.43:1이라 3:1을 요구하면 Primer와 어긋난다.
3. 결정 셋(밀도·모서리·색 범위)이 정해졌고, 고르지 않은 쪽 토큰은 지웠다.
4. 부품 24개가 전부 4단계 체크를 통과했다.
5. 화면 18개가 전부 라이트·다크 × 데스크톱(1440)·휴대폰(390) 캡처로 점검됐다(72장).
6. 기존 동작 점검이 그대로 통과한다: 수정 직후 옛 데이터 점검 6개, 로그인 두 경로, 지연 250ms 화면 이동 측정.
7. `next build` 경고 없이 성공, 타입 검사 통과.
8. `design-system.md`가 실제 값과 일치하고, UI 일관성 규칙이 Primer 사용 지침과 대조돼 있다.

## 1. 범위

### 하는 것

- `app/tokens.css`, `app/globals.css`(토큰 연결과 직접 만든 클래스 28개)
- `ui/` 부품 24개
- `features/` 화면 파일 40개 중 모양을 직접 짠 곳
- 화면 18개: `/` `/agent` `/friend-link` `/friends` `/invitations` `/join` `/login` `/me` `/new-space` `/notifications` `/settings` `/space` `/space/documents` `/space/manage` `/space/participation` `/space/settings` `/workspaces`, 개발용 `/design-check`(부품 모음으로 다시 씀)

### 하지 않는 것

- 새 기능, 화면 구성·흐름 변경, 문구 변경(사용 지침 대조에서 필요한 경우만 예외. 바꾸기 전에 성진 확인)
- 백엔드, DB
- 찬양·콘티 영역(성민), AI Agent 기능
- Next·React·Tailwind 업그레이드, 새 라이브러리(`@primer/react`, `@primer/primitives` 설치 포함)
- 화면 폭 기준점 변경(design-system.md 4.2에 이유)

범위 밖의 문제를 발견하면 고치지 않고 7절 "나중 목록"에 적기만 한다.

## 2. 흔들리지 않기 위한 규칙

1. 순서를 지킨다. 단계의 완료 기준을 채우기 전에는 다음 단계로 가지 않는다. 예외는 3단계(결정 대기) 하나뿐이고, 기다리는 동안 4단계를 진행한다.
2. 생략하지 않는다. 체크 항목은 "완료"이거나 "제외: 이유 + 성진 승인 날짜" 둘 중 하나로만 닫는다. 말없이 건너뛴 항목이 있으면 그 단계는 끝난 것이 아니다.
3. 새 값을 만들지 않는다. 필요한 값이 토큰에 없으면 design-system.md에 근거를 먼저 적고 토큰에 더한 뒤 쓴다.
4. 성진이 정할 것은 결정 셋뿐이다. 그 밖에 판단이 필요하면 design-system.md의 근거 다섯(한글·사용 맥락·레퍼런스·세 기준·성진 확정 결정)으로 정하고, 근거로도 안 되면 "질문:"으로 묻는다. 답을 기다리는 동안 다른 항목을 진행한다.
5. 매 단계가 끝나면: 체크 표시 → 점검 스크립트 실행 → 커밋 → 3030 운영 서버 재배포 → 이 문서 6절 진행 기록에 한 줄.
6. 새 세션이나 문맥 압축 뒤에는 이 문서를 먼저 읽고, 6절 마지막 줄의 다음 할 일부터 이어 간다.

## 3. 단계

### 1단계. 기준선 캡처

- 할 일: 지금 화면 18개를 라이트·다크 × 1440·390으로 캡처한다(72장). 기존 동작 점검 셋의 결과를 저장한다.
- 산출물: `~/Downloads/Worship_DesignSystem/before/`(캡처), `before/checks.txt`
- 완료 기준: 캡처 72장이 있고, 동작 점검 셋이 모두 통과한 기록이 있다.

### 2단계. Primer 원문 보강

- 할 일:
  - 사용 지침 원문(primer.style)을 읽고 우리 규칙과 대조한다: 로딩, 빈 화면, 저장, 확인 창, 폼(라벨·설명·오류), 내비게이션, 알림·피드백 메시지, 버튼 사용법.
  - 부품 규격 원문을 읽는다: Button, IconButton, TextInput·FormControl, Dialog·ConfirmationDialog, UnderlineNav, ActionList, ActionMenu·Overlay, Banner, Label, CounterLabel, Blankslate, SkeletonBox, Avatar.
  - 지금 UI 일관성 규칙(확인 창, 처리 중 표시, 정보와 상태 구분, 이동 화살표, 요청 버튼 순서, 추가 아이콘 등) 항목마다 "Primer와 같음 / 다름(근거)"을 적는다.
- 산출물: design-system.md 7절 "사용 지침 대조", 8절 "부품 규격"
- 완료 기준: 위 지침 8개, 부품 13개, 우리 규칙 전부에 판정이 적혀 있다. 원문 주소를 함께 적는다.

### 3단계. 토큰 교체와 점검 장치

- 할 일:
  - `tokens.css`를 Primer 구조로 다시 쓴다. 이름은 Primer 역할 이름을 따른다(fgColor·bgColor·borderColor × default·muted·emphasis, 의미 색, text 단계, control 크기, borderRadius, motion).
  - 결정 셋은 A·B 두 벌을 모두 토큰으로 만든다. `<html data-density data-shape data-tint>`로 바꿔 끼운다. 기본값은 지금 모양(B)으로 둔다.
  - `globals.css`의 Tailwind 연결 이름을 새 역할 이름으로 바꾸고, 화면의 클래스 이름을 스크립트로 한 번에 옮긴다. 옛 이름이 하나도 남지 않게 한다.
  - `globals.css`의 직접 쓴 색 81곳을 토큰으로 바꾼다. 고유 표현 자리(커버, 밤 분위기, 오브, 홈 머리)의 색은 "고유 표현 토큰"으로 모은다.
  - 점검 스크립트 `uwi/check/design_guard.py`를 만든다. 검사:
    - `features/` `ui/`에 색 값(hex, rgb, hsl) 직접 사용 0
    - 대괄호 직접 값(`-[...]`)은 예외 목록에 있는 것만
    - 글자 크기·모서리·그림자 클래스는 토큰 이름만
    - 토큰 짝의 대비(완료 정의 2번)를 라이트·다크 모두 계산
    - 예외 목록은 스크립트 안에 파일·값·이유로 적는다
- 산출물: 새 `tokens.css`, 점검 스크립트, A·B 전환 장치
- 완료 기준: 점검 스크립트의 색·이름 위반 0(대괄호 값 위반은 6단계에서 0으로 만든다), 빌드 통과, 기준선과 비교해 B 설정 화면이 의도한 차이(글자 단계, 선 색, 그림자, 의미 색) 말고는 그대로다.

### 4단계. 결정 셋 고르기 (성진)

- 할 일: 홈, 워크스페이스 목록, 구성원, 알림 네 화면을 결정마다 A·B, 라이트·다크로 캡처해 한 장의 비교 페이지로 만든다. 세 기준과 레퍼런스 키워드("깔끔", "agentic")로 비교하는 질문을 붙인다.
- 회의: 11/28(토) 회의에서 팀과 같이 본다.
- 산출물: 비교 페이지, design-system.md 5절에 결정과 날짜
- 완료 기준: 셋 모두 결정이 적혔고, 고르지 않은 쪽 토큰과 전환 장치를 지웠다.

### 5단계. 부품 맞추기

부품마다 같은 체크를 한다: (가) 크기·간격이 토큰만 씀, (나) 종류가 Primer 규격과 같거나 차이에 근거, (다) 상태 다섯(평소·올림·누름·포커스·비활성)과 해당되면 처리 중·오류, (라) 라이트·다크, (마) 터치 영역 44px.

`/design-check`를 부품 모음 화면으로 다시 써서, 모든 부품의 모든 종류·상태를 한 화면에 늘어놓고 캡처로 점검한다.

- [x] Button
- [x] IconButton
- [x] TextInput
- [x] Check
- [x] Dialog
- [x] Popup
- [x] Popover
- [x] Tabs
- [x] ListRow
- [x] PeopleRows
- [x] SectionHead
- [x] PageHeader
- [x] Page
- [x] Panel
- [x] Surface
- [x] Notice → Banner로 바꾸고 지움
- [x] State
- [x] Skeleton
- [x] Avatar
- [x] AdminBadge
- [x] Crown
- [x] Icon
- [x] Toaster → Announcer(화면 낭독기 알림)·InlineMessage·Banner로 바꾸고 지움 (성진 11/27 승인)
- [x] LeaveGuard(모양 없음, 확인 창 연결만 점검)
- [x] 새 부품: Label·CounterLabel, Banner, InlineMessage, Announcer, FlashBanner(lib/flash)

- 회의: 12/1(화)에 부품 모음 화면을 보여 준다.
- 완료 기준: 24개 모두 체크, 부품 모음 캡처(라이트·다크), 점검 스크립트 통과.

### 6단계. 화면 맞추기

화면 파일에서 모양을 직접 짠 곳을 부품으로 바꾸고, 대괄호 직접 값은 토큰으로 바꾸거나 이유를 적어 예외 목록에 넣는다. 많은 순서로:

- [x] features/agent/Agent.tsx (모양 13, 직접 값 5)
- [x] features/workspaces/WorkspaceCard.tsx (7, 2)
- [x] features/auth/Login.tsx (5, 7)
- [x] features/home/Home.tsx (5, 5)
- [x] features/space/Space.tsx (5)
- [x] features/space/Settings.tsx (4)
- [x] features/space/Manage.tsx (4, 2)
- [x] features/notifications/NotificationList.tsx (4)
- [x] features/space/WorkspaceTabs.tsx (3)
- [x] features/space/NewSpace.tsx (3)
- [x] features/shell/NavItem.tsx (3)
- [x] features/join/JoinLink.tsx (3)
- [x] features/friends/FriendLink.tsx (3)
- [x] features/shell/Shell.tsx (2, 3)
- [x] features/shell/WorkspaceSwitcher.tsx (직접 값 2)
- [x] 그 밖에 모양 1~2곳인 파일 11개: Workspaces, WorkspaceTile, InvitePanel, NotificationPanel, Bell, settings/Settings, DevTools, PersonDialog, Friends, Unavailable, Participation
- [x] 나머지 화면 파일 전부를 점검 스크립트로 확인(위반 0)

화면 18개 체크(라이트·다크 × 1440·390, 기준선과 나란히 비교):

- [x] /login
- [x] /
- [x] /workspaces
- [x] /new-space
- [x] /join
- [x] /invitations
- [x] /space
- [x] /space/documents
- [x] /space/manage
- [x] /space/settings
- [x] /space/participation
- [x] /friends
- [x] /friend-link
- [x] /notifications
- [x] /settings
- [x] /me(설정으로 넘어가는지)
- [x] /agent
- [x] /design-check

- 완료 기준: 점검 스크립트 위반 0(대괄호 값 포함), 72장 캡처 점검 완료, 동작 점검 셋 통과.

### 7단계. 사용 지침 적용

- 할 일: 2단계 대조에서 "다름(근거 없음)"으로 나온 항목을 Primer 지침대로 고친다. 근거가 있는 차이는 그대로 두고 design-system.md에 남긴다.
- 완료 기준: design-system.md 7절의 모든 항목이 "같음" 또는 "다름(근거)"이다. 문구가 바뀌는 항목은 성진 확인을 받았다.

### 8단계. 최종 점검과 정리

- 할 일: 0절 완료 정의 여덟 개를 하나씩 실행해 결과를 남긴다. 키보드만으로 주요 흐름(로그인, 워크스페이스 만들기, 초대, 친구 수락, 알림 열기)을 지나며 포커스가 보이는지 본다. design-system.md를 실제 값과 맞추고, UI 일관성 규칙 기억을 갱신한다.
- 회의: 12/5(토)에 결과를 보여 준다.
- 산출물: `~/Downloads/Worship_DesignSystem/after/`(캡처 72장), 최종 점검 기록(6절)
- 완료 기준: 0절 여덟 개 모두 참.

### 9단계. 부품 원본 대조 (11/30 성진 요청)

- 범위: `ui/` 부품 전부와 그 부품이 쓰는 토큰. 원본은 `design-references/primer/react/packages/react/src/<부품>/`(`*.module.css`, `*.tsx`, `*.docs.json`), 값은 `primitives-dist-11.10.0/css`.
- 대조 항목: 크기·간격·글자·모서리·테두리, 상태(평소·올림·누름·포커스·비활성·처리 중·오류)별 색, 역할·aria·키보드 동작.
- 완료 기준: 모든 차이가 "같음"으로 고쳐졌거나 design-system.md에 근거가 있다. 근거 없는 차이 0. 점검 스크립트 위반 0, 동작 점검 7개 PASS, 화면 캡처 확인. 대조하지 못한 항목은 이유와 함께 따로 적는다.
- 우선순위: 정확성·누락 없음이 속도·토큰보다 먼저.

- [x] Button
- [x] IconButton
- [x] TextInput
- [x] Check
- [x] Tabs
- [x] Label·CounterLabel·AdminBadge
- [x] Avatar
- [x] Icon·Crown
- [x] Dialog
- [x] Popup
- [x] Popover
- [x] ListRow
- [x] PeopleRows
- [x] LeaveGuard·useFocusTrap
- [x] Banner
- [x] InlineMessage
- [x] Announcer
- [x] State
- [x] Skeleton
- [x] Page·PageHeader·Surface·SectionHead
- [x] Panel(알림 판 폭 480 = overlay-width-medium, 성진 11/30 C 선택)
- [x] 누름 효과 press: 지움(Primer에 없음, 성진 12/1 "넣지 마")

## 4. 일정 (예상)

- 11/27(금): 1·2단계
- 11/28(토): 3단계, 회의에서 4단계 결정
- 11/29~12/1: 5단계, 12/1(화) 회의에서 부품 모음 시연
- 12/2~12/4: 6·7단계
- 12/5(토): 8단계, 회의에서 결과 시연

결정이 늦어지거나 원문 대조에서 예상보다 큰 차이가 나오면 일정을 늦추고 그 사실을 6절에 적는다. 일정을 맞추려고 체크 항목을 줄이지 않는다.

## 5. 위험과 대응

- 클래스 이름을 한 번에 옮기다 화면이 깨짐: 스크립트로 옮기고, 옮긴 뒤 옛 이름 0건과 기준선 캡처 비교로 확인한다. 단계마다 커밋해 되돌릴 수 있게 한다.
- Primer를 따르다 "GitHub처럼" 보임: 고유 표현 자리 다섯과 결정 셋에서 개성을 지킨다. 4단계 비교로 확인한다.
- 다크 모드 대비 부족: 점검 스크립트가 라이트·다크 모두 계산한다.
- 성능 회귀: 단계마다 지연 250ms 화면 이동 측정을 다시 돈다.
- 팀원의 프런트 규칙(`.claude/rules/uwi/frontend-rule.md`)과 충돌: 그 문서는 고치지 않고, 충돌 항목만 나중 목록에 적어 팀에 알린다.

## 6. 진행 기록

- 11/27 계획 작성. 다음 할 일: 1단계 기준선 캡처.
- 11/27 1단계 완료: 캡처 72장(~/Downloads/Worship_DesignSystem/before/), 동작 점검 5개 PASS(before/checks.txt), 점검 스크립트는 tools/. /design-check는 스켈레톤 견본을 일부러 보여 줘 준비 판정만 실패, 캡처는 정상. 다음 할 일: 2단계 Primer 원문 대조.
- 11/27 2단계 완료: design-system.md 7절(사용 지침 7개 + 우리 규칙 19개 판정), 8절(부품 규격 17개). 근거에 '성진 확정 결정'을 다섯째로 더함. 원본은 ~/Downloads/Worship_DesignSystem/primer-source/. 성진 확인 대기: 토스트 방식(7.3), 문구 4건(다음→만들기, 느낌표, 나중에 할게요, 삭제 확인 라벨). 다음 할 일: 3단계 토큰 교체.
- 11/27 3단계 완료: tokens.css를 Primer 이름으로 다시 씀, 클래스 716곳 일괄 변환(옛 이름 0), 색 값은 tokens.css에만(예외: 카카오·Google 규정 색, 주소창 메타), 점검 스크립트 uwi/check/design_guard.py(문제 0, 대괄호 값 경고 43은 6단계), A·B 전환은 html data 속성. 캡처 72장 stage3/와 비교(stage3-compare/): 의도한 차이만, 도중에 커버·오브 그라데이션이 사라진 문제를 찾아 고침. 동작 점검 5개 PASS. 다음 할 일: 4단계 A·B 비교 페이지(11/28 회의), 기다리는 동안 5단계.
- 11/27 4단계 진행: A·B 비교 페이지 게시 https://claude.ai/artifact/T95JvtAjvqpRUR5efVEYWV (화면 4개 × 라이트·다크 × 밀도·모서리·색 범위·전부 A, 캡처 ~/Downloads/Worship_DesignSystem/variants/, 다시 찍기 tools/capture_variants.py, 게시 원본 uwi/.design-compare/는 커밋하지 않음, 결정 뒤 지움). 결정 대기(11/28 회의). 다음 할 일: 결정 기록 → 고르지 않은 쪽 토큰 삭제, 그 전까지 5단계 부품.
- 11/27 정정: 구성원 오른쪽 상세를 Primer side sheet 위반으로 판정했던 것은 잘못. 페이지 안 고정 열이라 Primer 목록·상세 나눔과 같음. 질문에서 뺌. 사람 누르면 프로필 대화 상자 규칙과의 불일치(11/26 기록)는 우리 규칙 문제로 6단계 Manage에서 다룸.
- 11/27 성진 승인(문구는 Primer 규칙대로): '다음'→'만들기', 느낌표 제거, '나중에 할게요'→'나중에 하기', 삭제 확인 라벨 '워크스페이스 이름' + 설명 글. 동작 점검 5개 PASS. 남은 질문: 토스트.
- 11/27 성진: "토스트는 Primer 권장대로", "Primer를 제대로 적용하고 우리 규칙을 세워라". 5단계 완료: 부품 24개를 Primer 규격으로(버튼 종류 default·invisible·danger·link, 위험 버튼은 빨간 글자, 처리 중 aria-disabled, 입력칸 FormControl, 대화 상자 480·좁은 화면 전체 화면/아래쪽 판, 칩은 테두리형 Label, 목록은 테두리 상자+구분선, 빈 화면 Blankslate, 체크박스 16px, 아바타 Primer 크기, 터치 44px). 토스트 37곳을 Primer 알림 지침대로(announce 20, InlineMessage 9, 배너 8). 저장 버튼 비활성 3곳 제거. 놓인 판 그림자 22곳 제거. 직접 쓴 새 값 11곳을 토큰으로, 점검 스크립트를 엄격하게(위반 0). 우리 규칙을 design-system.md 10절로 세움(기억 파일에만 있던 것). 동작 점검 5개 PASS, 휴대폰 대화 상자 확인. 다음 할 일: 6단계 화면 18개 × 4 캡처 점검(남은 직접 짠 모양 판정), 7단계 남은 항목(빈 화면 보조 문장, 첫 오류 입력 포커스, 필수 표시, 구성원 줄 프로필 대화 상자 불일치), 결정 셋은 11/28 회의.
- 11/28 성진: Primer를 공부하지 않고 맡겨 버렸다, 그대로 써도 되는지·놓친 것을 제대로 파악해야 한다. Primer 공부 노트 docs/design/primer-study.md 작성(커밋 7f1eaf9). 발견: 쓰는 방식(A 부품 그대로·B 토큰+지침+우리 부품·C 참고)을 팀이 정한 적 없음, 회의록은 '착안'과 '적용'이 섞임. 6단계 이후는 방식 결정(성진·팀) 뒤에 이어 감. 지금까지 만든 것은 B 기준.
- 11/28 성진 확정: 쓰는 방식 B(Primer 토큰·지침 + 우리 부품), 팀 합의 없이 성진이 정함. 다음 할 일: 6단계 화면 18개 점검, 결정 셋은 회의.
- 11/28 6단계 완료: 화면 18개 × 라이트·다크 × 1440·390 캡처 72장(~/Downloads/Worship_DesignSystem/stage6/, 점검판 stage6-sheets/) 확인, 깨진 배치 없음. 점검 스크립트 위반 0(숫자 직접 값 0). 남은 7단계: 페이지 폼 버튼 왼쪽 정렬(새 워크스페이스·워크스페이스 설정), 빈 화면 보조 문장, 첫 오류 입력 포커스, 필수 표시, 구성원 줄 프로필 대화 상자 불일치(성진 결정).
- 11/29 7단계: 따름 19개 중 17개 적용(design-system.md 7.9). 페이지 폼 [주 동작][취소] 왼쪽 정렬, 필수 표시 9곳, 첫 오류 포커스, 검색 결과 없음 보조 문장, 탭 개수 자리 잡기. 동작 점검 6개 PASS(폼 점검 추가). 남음: 탭 넘침 접기 메뉴(지금 가로 스크롤, 성진 판단), 탭 순서(8단계), 구성원 줄 패널/프로필 대화 상자(성진이 화면 보고 결정).
- 11/29 성진 결정: 구성원 줄 = 프로필 대화 상자, 탭 = 홈 빼고 4개 고정(스크롤·더보기 없이), 결정 셋 = 모두 Primer. 반영: 토큰 Primer 고정·전환 장치 삭제, 사이드바·페이지 바탕·목록 뒤 배경에서 주 색 제거, 구성원 패널 삭제(MemberDetail 지움), 프로필 대화 상자에 역할·참여·내보내기. 4단계 완료(결정 기록 5절). 디자인 질문은 앞으로 그림으로(성진 11/29).

- 11/29 8단계 완료. 완료 정의 8개 대조:
  1. 점검 스크립트 위반 0: 참(design_guard.py, 숫자 직접 값·옛 이름·tokens.css 밖 색 0).
  2. 대비: 참(라이트·다크 글자 4.5 이상, 강조 선·포커스 3 이상, 기본 선 Primer 수준, 밤 분위기·사이드바 범위 포함).
  3. 결정 셋 확정·고르지 않은 쪽 삭제: 참(모두 Primer, data-* 전환 장치 삭제, design-system.md 5절).
  4. 부품 24개 점검: 참(5단계 체크 목록).
  5. 화면 18개 × 4 캡처 점검: 참(결정 반영 뒤 다시 찍음, ~/Downloads/Worship_DesignSystem/after/, 점검판 after-sheets/).
  6. 동작 점검: 참(7개 PASS: 수정 뒤 옛 데이터, 로그인 두 경로, 지연 250ms 이동 둘, 폼 검증, 키보드만으로 쓰기·포커스).
  7. 빌드 경고 없음·타입 검사: 참.
  8. 문서와 실제 일치·UI 규칙 Primer 대조: 참(design-system.md 4절 머리 설명, 7.9, 9, 10절 갱신).
  키보드 점검: 화면 7개의 Tab 순서·포커스 표시, 키보드만으로 워크스페이스 만들기, 알림 열고 Esc, 확인 창 포커스 가둠·되돌림, 구성원 → 프로필 대화 상자 열고 Esc.
- 11/30 성진 승인: Next 16.4.4 → 16.4.6(보안 패치 7건, npm audit 0). 빌드 경고 0, 점검 스크립트 위반 0, 타입 검사·동작 점검 7개 PASS, 3030 재배포. 비교 페이지 게시 원본 uwi/.design-* 넷 삭제.
- 11/30 Primer 로컬 원본(design-references/primer, primitives 11.10.0)과 tokens.css 전체 대조: 근거 없는 차이 둘을 고침. 움직임 곡선 3개를 CSS 기본 곡선에서 Primer 값으로(fix), 페이지 바탕을 bgColor-muted 이름에 inset 값으로 두던 것을 bgColor-inset으로(rename, 화면 값 그대로). 남은 차이는 10절 근거 셋(주 색, SUIT, 포커스 링 바깥)뿐. 대조 도구 tools/token_diff.py. 점검 스크립트 위반 0, 타입 검사·동작 점검 7개 PASS, 3030 재배포.

- 11/30 9단계: 부품 원본 대조 3묶음(입력·버튼, 대화 상자·메뉴, 알림·페이지 틀)을 React 원본 CSS로 맞춤. 커밋 f4435dc·504a525·d07ef24·25b9414·9962840. Escape는 맨 위 창만, 메뉴 키보드 이동, live 영역 알림 큐, Blankslate·SegmentedControl·BorderBox·PageLayout 규격, 스켈레톤은 Primer 지침대로 움직임 줄이기에서도 은은하게. 근거 있는 차이는 design-system.md 9.2·10.5. 점검 스크립트 위반 0, 타입 검사·동작 점검 7개 PASS, 캡처 72장 stage9/(점검판 stage9-sheets/, 휴대폰 머리 줄바꿈 회귀를 찾아 고침). 성진 결정 대기 둘: 알림 판 폭, 누름 효과(비교 페이지 https://claude.ai/artifact/QukaAe4yLSY6uXyy2bvCzG). 다음 할 일: 두 결정 반영.

- 12/1 성진 결정 반영: 알림 판 폭 480(C), 누름 효과 삭제(클래스 30곳, 커밋 5e59bb4). 9단계 완료. 점검 스크립트 위반 0, 타입 검사·동작 점검 7개 PASS, 3030 재배포. 남은 것: IconButton 툴팁(새 부품, 7절).

## 7. 나중 목록 (범위 밖에서 발견한 것)
- 11/27 참여 링크 화면(/join) 버튼 "나중에 할게요": 구어체 조작 문구 규칙 위반. 7단계 사용 지침 대조에서 함께 판정(문구 변경은 성진 확인).
- 11/27 알림 목록에 예전에 저장된 문구 '공간에 들어왔어요'가 남아 있음(백엔드 문구 변경 전 데이터). 시연 DB 정리 때 함께 판단.
- 11/29 시연 DB에 점검 스크립트가 만든 로그인 기기 기록이 100개 넘게 쌓임(설정 화면 '로그인한 기기'). 시연 DB 정리 때 함께.
- 11/29 /design-check 데스크톱 전체 캡처에서 고정 사이드바가 아래쪽에 찍힘. 긴 페이지 캡처 현상이고 화면 버그 아님.
- 11/30 화면 파일에서 직접 짠 목록 줄 셋 → 12/1 처리: 설정의 연결된 계정은 Surface list 안의 줄이라 BorderBox condensed로 맞춤. Space 요약 칸(md 이상 가로 3칸)과 PersonDialog 워크스페이스 카드 링크는 목록 줄이 아니라 그대로.
- 11/30 IconButton 툴팁은 title 속성뿐(Primer Tooltip 부품 없음). 새 부품이라 범위 밖.
