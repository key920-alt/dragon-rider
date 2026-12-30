# 이너피스: 드래곤라이더

- 루트의 `index.html`, `a.js`(그림), `g.js`(게임), `config.json`, `version.json` = 배포되는 파일
- `src/` = 원본, `tools/` = 도트 그림 생성, `python3 build.py` = 빌드
- 수치는 `config.json`만 고쳐서 push → 배포하면 접속 중인 유저에게 1분 안에 반영
- 코드가 바뀌면 `src/cfg.js`의 `VER`를 올리고 빌드 (`version.json`은 자동)
