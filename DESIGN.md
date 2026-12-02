# DESIGN.md

개인 링크 허브(`koreahghg.github.io/me`)의 디자인 가이드입니다. 수정하거나 기능을 더할 때 이 톤을 유지합니다.

## 1. 콘셉트
- **터미널 / 서버 콘솔**: 프롬프트(`hanguk@me:~$`) 뒤에 명령어(`whoami`, `ls`, `mail`)를 쓰고, 그 결과로 내용을 보여줍니다.
- **보기 편하게**: 부팅 로그, 상태 표 같은 장식은 넣지 않습니다. 이름 · 링크 · 연락처 · 입력 프롬프트만 둡니다.

## 2. 컬러
- 토큰은 `src/index.css`의 `--paper / --raised / --ink / --sub / --rule / --ok / --warn / --err`.
- 다크: 배경 `#0c0e0c`, 글자 `#d6dbd2`, 강조 초록 `#7ee787`
- 라이트: 배경 `#f2f2ec`, 글자 `#1b1f1a`, 강조 초록 `#1a7f37`
- 강조색은 초록 하나만 씁니다. `warn`/`err`는 명령어 결과 메시지에서만 씁니다.

## 3. 타이포
- 기본은 `JetBrains Mono`, 한글은 `Pretendard Variable`로 대체됩니다.
- 이름과 링크 제목, 소개 문장은 `font-sans`(Pretendard)로 읽기 쉽게.
- 한글 줄바꿈은 `break-keep`.

## 4. 인터랙션
- 숫자키 1–9: 링크 열기 · ↑↓/jk: 선택 · Enter: 열기 · `/`: 입력창 · D: 테마
- 입력창 명령: `help, whoami, ls, open <n>, mail, theme, lang, clear`
- 주소가 빈 링크를 열면 `[ WARN ] ... inactive` 메시지를 출력합니다.

## 5. 에셋
- 파비콘: `>_` 심볼 (`public/favicon.svg`, `favicon-32x32.png`, `apple-touch-icon.png`)
- OG: `public/og.png` (1200×630, 다크 배경에 `whoami` 프롬프트 + 이름 + 직군)
- 404: `public/404.html`, 터미널 `cd: no such file or directory` 형식

## 6. 데이터
- 프로필 · 링크 · 소셜은 루트 `profile.json` 한 파일에서 관리합니다.
- `links`/`socials`는 `enabled`(표시 여부)와 `order`(정렬)를 지원합니다.
