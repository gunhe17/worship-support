# Primer 공부 노트

작성 2026-11-28. 사실에는 출처를 달았고, 의견은 "의견"이라고 표시했다. 출처의 문서 원본은 `~/Downloads/Worship_DesignSystem/primer-source/`에도 있다.

결정: B로 확정(성진 2026-11-28).

## 1. 한 줄 요약

Primer는 GitHub가 GitHub를 만들려고 만든 디자인 시스템이다. 그대로 가져다 쓰면 "GitHub처럼 촘촘한 데스크톱 개발자 도구"가 된다. 그래서 GitHub 자기 모바일 앱도 Primer를 출발점으로만 쓰고 조정한다. 우리도 무엇을 그대로 쓰고 무엇을 바꿀지 사람이 정해야 한다. 그 결정을 지금까지 아무도 하지 않았다.

## 2. Primer란 (사실)

- 자기소개: "Primer is built for GitHub by GitHub. Its guidelines are a collection of open source principles, standards, and recommendations for designing GitHub." (primer.style, guides/introduction)
- 지향점: "GitHub is a platform used for productivity. We aim to encourage flow, focus, and an experience that is fast and compact." "responsive design that doesn't reduce desktop experiences into mobile-first solutions." (같은 문서)
- 구성:
  - Primer Primitives: 색·크기·글자·그림자·움직임 값(디자인 토큰). npm `@primer/primitives`, 지금 11.10.0.
  - Primer React: React 부품 라이브러리. npm `@primer/react` 38.47.0, React 18·19 지원.
  - Primer ViewComponents: Ruby on Rails용 부품(GitHub 본체가 Rails).
  - Primer CSS: CSS 클래스 묶음. npm `@primer/css` 22.3.3.
  - Octicons: 아이콘.
  - Primer Brand(`@primer/react-brand`): 홍보·마케팅 페이지용 별도 시스템.
  - 지침 문서: Foundations(색·글자·배치), UI patterns(로딩·빈 화면·저장·폼·내비게이션·알림 등), Components(부품별 사용법), Accessibility, Native(모바일·데스크톱·CLI 앱).
  - Figma 라이브러리 "Primer Web": 코드 부품과 같은 부품을 디자이너용으로 제공. 기여는 GitHub 직원만 가능(guides/figma).
- 라이선스: Primer React와 Octicons 코드는 MIT(저장소 LICENSE). 자유롭게 쓰고 고칠 수 있다. GitHub 로고·Octocat 같은 브랜드 표식은 별개다(일반적인 상표 관행, 원문 미확인).

## 3. 보통 어떻게 쓰나

사실: 최근 한 달 npm 다운로드(2026-10-28~11-26, api.npmjs.org)

- `@primer/react` 약 34만, `@primer/primitives` 약 56만, `@primer/css` 약 28만, `@primer/octicons-react` 약 91만
- 비교: `@mui/material` 약 6,160만, `antd` 약 2,270만, `@chakra-ui/react` 약 960만

Primer React는 MUI의 약 180분의 1이다.

의견: 바깥에서 Primer를 "일반 UI 키트"로 깔아 쓰는 경우는 드물다. 주로 세 경우에 쓰인다.
1. GitHub 자신과 GitHub 확장·앱처럼 GitHub와 똑같아 보여야 하는 곳.
2. 개발자 도구처럼 성격이 비슷한 서비스.
3. 우리처럼 토큰 구조·접근성·사용 패턴의 참고서.

Octicons 다운로드가 가장 많은 것도 "아이콘만 가져다 쓰는" 쓰임이 많다는 신호로 보인다.

쓰는 방식은 크게 셋이다.
- A. 부품 그대로: `@primer/react`를 설치해 Button, Dialog 등을 그대로 쓴다. 가장 빠르고 Primer와 100% 같다. 대신 겉모습도 GitHub와 같아지고, 지금 코드(Tailwind)와 섞인다. 팀 프런트 규칙의 "UI 킷을 들이지 않는다"와도 충돌한다.
- B. 토큰과 지침 + 우리 부품: 값과 규칙은 Primer에서 가져오고 부품은 우리가 만든다. 지금 우리가 한 방식이다.
- C. 참고만: 좋은 부분만 골라 배운다. 기준이 다시 흐려지기 쉽다.

사실: GitHub 자기 모바일 앱의 방식(primer.style native/mobile foundations)
- "We use the Primer Primitives color values as our starting point."
- 크기·간격·배치는 iOS·Android 플랫폼에 맡긴다("we defer many component sizes, spacings, and layouts to the platform").
- 다크 모드에서는 색을 조정한다(밝기를 올리고 채도를 낮춤).

GitHub도 웹이 아닌 환경에서는 Primer를 그대로 쓰지 않고 B에 가깝게 쓴다.

## 4. 판단 없이 그대로 쓰면 되나

아니다. Primer 안에는 두 종류가 섞여 있다.

어디에나 맞는 원칙(그대로 써도 되는 것):
- 접근성: 대비, 포커스, 터치 영역, 화면 낭독기 알림
- 사용 패턴: 로딩, 빈 화면, 저장, 폼 검증, 확인 창, 알림 메시지
- 토큰 구조: 역할 이름(글자색·바탕·선 × 기본·흐림·강조)과 라이트·다크
- 부품의 구조와 상태: 버튼 종류, 처리 중, 비활성, 오류
- 문구 원칙: 분명한 동사, 짧게, 농담·느낌표 없이

GitHub를 위한 선택(우리가 판단해야 하는 것):
- 주 버튼 초록, 탭 밑줄 주황: GitHub 브랜드다.
- 촘촘한 밀도(버튼 32px 기본): 데스크톱 개발자 도구용이다.
- 작은 모서리(6px): GitHub의 단정한 인상이다.
- 글꼴 Mona Sans: 한글이 없다.
- "github.com에서는 토스트를 피하라": GitHub 구현 사정이다.

## 5. 놓치고 있는 것

1. 쓰는 방식(A·B·C)을 팀이 정하지 않았다. 회의록에는 "Primer에서 착안"(결정)과 "Primer 디자인 시스템을 적용"(할 일)이 섞여 있다. 그 공백에서 Claude가 B로 진행했다.
2. 팀원과의 합의가 없다. 성민·건희의 화면도 같은 시스템을 써야 서비스가 하나로 보인다. 건희가 쓴 프런트 규칙(`.claude/rules/uwi/frontend-rule.md`, UI 킷 금지, Apple 회색 등)과 지금 방향이 다르다.
3. 사용자 근거가 비어 있다. Primer는 "데스크톱, 개발자, 촘촘함"을 전제한다. 우리 사용자(예배팀, 휴대폰, 넓은 나이대, 비개발자)에 대해 실제로 확인한 자료가 없다. 밀도 결정은 여기에 달려 있다.
4. 한글이 빠져 있다. Primer 글자 체계는 라틴 문자 기준이고, 한글 줄 간격·글꼴 지침이 없다.
5. Primer는 우리다움을 주지 않는다. Primer가 채워 주는 것은 레퍼런스 키워드 중 "깔끔·직관"까지다. "agentic·색감·재미"는 우리가 따로 정해야 한다.
6. 유지 방식을 정해야 한다. 값을 옮겨 적는 방식(B)은 Primer가 바뀌어도 자동으로 따라가지 않는다. 받아 온 버전(Primitives 11.10.0)을 기록해 두고, 가끔 대조하는 규칙이 필요하다.
7. 디자인 도구가 없다. Primer는 Figma 라이브러리로 디자인하고 코드로 옮기는 흐름이다. 우리는 Figma 없이 코드 캡처로만 검토한다. 화면을 먼저 그려 보고 고르는 단계가 없다.
8. 접근성 점검이 반쯤이다. 대비는 자동으로 점검하지만, 키보드만으로 쓰기와 화면 낭독기 점검은 아직 하지 않았다.
9. 판단을 AI에게 넘겼다. 11/25부터 정한 역할("조사·결정은 성진, 구현은 AI")과 달리, 이번 Primer 적용은 대부분 Claude가 판단했다.

## 6. 의견: 무엇을 정하면 되나

의견이다. 다른 대화에서 반대 의견을 들어 볼 만하다.

- 방식은 B를 권한다. GitHub 자기 모바일 앱과 같은 방식이다. 원칙·패턴·접근성은 Primer 그대로, 겉모습은 우리 사용자에 맞춘다. A는 빠르지만 "GitHub처럼 보임"과 팀 규칙 충돌을 감수해야 한다.
- 성진이 정할 것은 셋이다.
  1. 쓰는 방식(A·B·C)을 팀과 확정
  2. 결정 셋(밀도·모서리·색 범위). 사용자 근거가 약하면 "휴대폰에서 쓴다"는 사실 하나만으로도 밀도는 B(지금)에 무게가 실린다.
  3. 우리다움의 범위(어디까지 그라데이션·빛을 허용할지)
- 지금까지 만든 것(Primer 토큰 구조, 부품 규격, 피드백 방식, 점검 스크립트)은 A·B·C 어느 쪽을 골라도 대부분 그대로 쓸 수 있다. 다만 A를 고르면 우리 부품을 `@primer/react` 부품으로 바꾸는 일이 생긴다.

## 7. 다른 대화(ChatGPT·Claude)로 이어 갈 때

붙여 넣을 문장:

> 우리는 한국 교회 예배팀(휴대폰 사용이 많고, 나이대가 넓고, 비개발자)을 위한 웹 서비스를 3명이 만든다. Next.js·React·Tailwind를 쓴다. 디자인 시스템을 GitHub의 Primer(primer.style)에서 가져오기로 했는데, 쓰는 방식을 정하지 못했다. A: @primer/react를 그대로 설치, B: Primer 토큰과 지침을 가져와 우리 부품을 직접 만듦(지금 이렇게 했다), C: 참고만. 각 방식의 장단점과, 우리 상황에서 Primer를 그대로 쓰면 안 되는 부분, 놓치고 있는 점을 비판적으로 알려 줘. 아래 노트의 사실과 의견을 검토해 줘.

함께 줄 파일:
- 이 노트
- `docs/design/design-system.md`: 지금 적용한 기준, 대조 결과, 우리 규칙
- `docs/design/design-system-plan.md`: 진행 계획과 기록
- A·B 비교 페이지: https://claude.ai/artifact/T95JvtAjvqpRUR5efVEYWV (다른 대화에서는 링크가 열리지 않으므로 캡처를 첨부)
