# SEISMIC · 지뢰찾기

야간 제뢰(除雷) 콘솔로 재해석한 지뢰찾기. 소나 테이블 위의 계기처럼 보이도록
디자인했다. React 19 + TypeScript + Vite + Tailwind CSS v4.

## 미감 방향

**"SEISMIC — 야간 제뢰 콘솔."** 지배색은 심해 페트롤 블랙, 날카로운 강조는
신호 앰버(HUD)와 경보 코랄(지뢰) 둘뿐이다. 서체는 **Unbounded**(디스플레이,
가중치 200↔800의 극단 대비)와 **Martian Mono**(모든 숫자 — 이 게임의 정체성인
1–8 을 계기 텔레메트리처럼). 숫자 1–8 은 위험 근접도가 열로 오르는 히트 스케일:
1 시안 → 2 청록 → 3 샤르트뢰즈 → 4 앰버 → 5 오렌지 → 6 코랄 → 7 마젠타 →
8 백열. 모든 토큰은 `src/index.css` 의 `@theme` 블록에 CSS 변수로 있다.

## 실행

```bash
npm install
npm run dev        # 개발 서버
npm run build      # 프로덕션 빌드 (tsc -b + vite build)
npm run test       # Vitest (순수 로직 + App 렌더 통합)
npm run lint       # ESLint
```

## 조작

| 액션 | 데스크톱 | 모바일 | 키보드 |
| --- | --- | --- | --- |
| 열기 | 좌클릭 | 탭 | Enter / Space |
| 깃발 | 우클릭 | 길게 누르기 | F |
| 코딩(chording) | 숫자 위 좌우 동시 클릭(또는 휠 클릭) | — | 숫자 위 Enter |
| 이동 | — | — | 방향키 · Home/End · PageUp/Down |

- 첫 클릭은 절대 지뢰가 아니며 주변 8칸도 비운다.
- 물음표 표시는 툴바에서 on/off. 난이도별 최고 기록은 localStorage 에 저장된다.
- 롱프레스 임계값은 `src/constants.ts` 의 `LONG_PRESS_MS` 상수. 누르는 동안
  진행 링이 채워진다.
- `prefers-reduced-motion` 을 존중한다(연출은 끄되 피드백은 유지).

## 구조

```
src/
  game/            React 비의존 순수 로직 (UI 없이 테스트 가능)
    types.ts       도메인 타입
    difficulty.ts  프리셋 · 커스텀 유효성 검사
    board.ts       보드 생성 · 첫클릭 안전 지뢰 배치 · 인접 수
    reveal.ts      연쇄 열림(flood) · 코딩
    game.ts        승패 상태 기계(리듀서) · 경과 시간(순수)
    *.test.ts      Vitest 단위 테스트
  hooks/           useGame(리듀서+기록), useBestTimes, usePrefersReducedMotion
  components/      Board(입력·키보드·롱프레스·쇼크웨이브), Cell(memo),
                   Hud/SegmentDisplay/Chronometer, Toolbar, CustomDialog, ...
  theme/           숫자 색 리터럴 클래스 매핑(정적 스캔 대응)
  index.css        @import "tailwindcss" + @theme 토큰 + 시그니처 CSS
```

### 설계 노트

- **순수 로직 분리**: 보드/배치/연쇄/승패/시간까지 `src/game/*` 에 순수 함수로
  두고 Vitest 로 검증(35개 단위 + 통합). 시각/시간 상태도 리듀서에 넣어
  결정적(deterministic)으로 만들었다.
- **성능**: 셀은 `React.memo`. 한 칸을 열면 바뀐 셀 객체만 새 참조를 얻으므로
  고급(480칸)에서 보드 전체가 리렌더되지 않는다. 입력은 그리드 컨테이너에서
  이벤트 위임으로 처리해 셀에 콜백 프롭을 넘기지 않는다.
- **오조작 방지**: 코딩을 우클릭으로 시작해도 깃발이 먼저 꽂히지 않도록,
  단일 동작은 버튼을 **뗄 때** 확정하고 코딩이 무장되면 취소한다.
- **접근성**: `role="grid"`/`row`/`gridcell`, 로빙 tabindex, 셀별 aria-label,
  승/패 assertive live region.

## Tailwind v4

`tailwind.config.js`/`postcss.config`/`autoprefixer` 없음(v4 CSS 우선 설정).
`@tailwindcss/vite` 플러그인만 사용하고, 디자인 토큰은 `@theme`, 커스텀
유틸리티는 `@utility` 로 정의한다. 숫자 색 클래스는 정적 스캔을 위해
`src/theme/numberStyles.ts` 에 8개를 리터럴로 나열했다.
