# 컴퓨터학과가 복을 다 먹었습니다 (2027 새해 인사)

안암에서 출발해 지구 전체까지, 세상의 복을 고려대학교 컴퓨터학과가 다 빨아먹는 모바일 페이지. three.js + Vite, 서버 없음.

    npm install
    npm run dev      # 개발 (같은 와이파이의 폰에서도 접속 가능)
    npm run build    # dist/ 생성

- `src/timeline.js` 박자, 줌, 가속, 먹은 개수
- `src/hud.js` 응원 문구(`CHEERS`)
- `src/mascot.js` 호랑이, `src/places.js` 지역, `src/pouches.js` 복주머니
- 개발 중 `/?t=12.5` 로 열면 그 시점에서 멈춘 화면을 볼 수 있다
- 지도: Natural Earth(퍼블릭 도메인). `npm run bake` 로 다시 굽는다. 서울 경계와 한강은 손으로 그린 근사치
