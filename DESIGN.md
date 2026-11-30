# DESIGN.md

개인 링크 허브(`koreahghg.github.io/me`)의 디자인 원칙과 시스템 가이드입니다.
추후 수정이나 기능 추가 시 이 문서의 톤과 제약을 유지합니다.

## 1. 핵심 미학 (Aesthetic Direction)
- **극단적 절제 & 타이포그래피 중심**: 장식, 카드 박스, 그라데이션 글로우, 그림자, 배지(`HOT`, `NEW`)를 배제하고 여백·타이포그래피·정렬만으로 완성도를 만듭니다.
- **Anti-AI-Slop 원칙**:
  - 둥근 사각형 아이콘 박스 + 제목/부제목 + 우측 `↗` 화살표 리스트 금지
  - 알약형(pill) 세그먼트 토글, 떠다니는 원형 버튼, 펄스(ping) 상태 점 금지
  - 도트 패턴·메쉬 그라데이션·유리 질감(glassmorphism) 금지

## 2. 컬러 시스템 (Monochrome Only)
- **White Mode**: 배경 `#fafaf9`, 본문 `#141413`, 보조 `#737373`, 구분선 `neutral-200/70`
- **Dark Mode**: 배경 `#111110`, 본문 `#ecece8`, 보조 `#a3a3a3`, 구분선 `neutral-800/70`
- **테마 전환**: 전환 프레임 동안 transition을 일시 비활성화하여 배경·텍스트·구분선이 한 프레임에 동시 전환되도록 유지합니다.

## 3. 타이포그래피 & 레이아웃
- **폰트**: `Pretendard Variable` (한글) + `Plus Jakarta Sans` (영문) + `JetBrains Mono` (시각/이메일 등 모노)
- **레이아웃**: 단일 중앙 컬럼(`max-w-[480px]`) 고정. PC에서도 2열 대시보드로 쪼개지 않고 여백과 폰트 크기만 미세하게 스케일링합니다.
- **링크 목록**: 큰 타이포(`26px` / PC `32px`, `tracking-[-0.03em]`), 호버 시 나머지 항목을 `opacity-25`로 흐리게 처리하는 Focus Dim 인터랙션.
- **푸터**: 좌측 소셜/Gmail 모노크롬 브랜드 로고, 우측 `Gwangju HH:mm` (가운뎃점 없이 공백 구분).

## 4. 브랜드 심볼 & 에셋
- **심볼**: 글자 없는 기하학 사선 분할 원(Offset Split-Circle)
- **파비콘**: `public/favicon.svg`, `public/favicon-32x32.png`, `public/apple-touch-icon.png`
- **OG 임베드**: `public/og.png` (`1200×630`, `#0C0C0B` 배경 중앙에 심볼 + 이름 + 직군만 배치)

## 5. 예외 & 404 화면
- 링크가 비어 있거나(`url: ""`) 잘못된 경로(`/me/...`)로 접근 시, 중앙 정렬된 심볼 + 짧은 안내 문구 + 밑줄 `돌아가기` 링크로 구성된 미니멀 Not Found 화면을 표시합니다.

## 6. 데이터 관리
- 모든 프로필·링크·소셜 설정은 루트 `profile.json` 한 파일에서 관리합니다.
- `links`와 `socials` 모두 `enabled` (`true`/`false`)와 `order` (숫자 정렬)를 지원합니다.
