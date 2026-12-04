# IndieTest Server

IndieTest는 인디게임의 출시 전 플레이테스트를 돕는 웹 서비스입니다. 이 저장소에는 로그인 연동을 담당하는 Node.js API와 게임 등록, 참여, 피드백을 처리하는 Supabase 데이터베이스 코드가 있습니다.

[운영 데모](https://playtest-match.vercel.app/#home) · [클라이언트 저장소](https://github.com/yun0703/IndieTest-Client)

운영 배포는 클라이언트와 서버 저장소를 합친 구성입니다.

## 서버에서 처리하는 기능

| 영역 | 역할 |
| --- | --- |
| 계정과 로그인 | Supabase Auth로 이메일 확인과 세션을 처리합니다. Edge Function은 아이디 로그인과 별도의 아주대 이메일 인증을 담당합니다. Node.js API는 소셜 로그인 제공자의 상태를 전달하고 네이버 로그인과 연동합니다. |
| 게임과 모집 | 게임 소개, 테스트 목표, 설문, 모집 유형, 정원과 마감일을 저장합니다. 신청·승인·취소 상태를 관리합니다. |
| 익명 플레이테스트 | 개발자가 허용한 게임에서 게스트의 플레이 참여와 피드백을 처리합니다. |
| 결과와 첨부파일 | 설문 응답, 버그 제보, 빌드 버전, 처리 상태를 저장합니다. 스크린샷·영상 등 첨부파일은 Supabase Storage로 관리합니다. |
| 공지와 운영 | 공지사항, 게임 신고, 운영 처리 기록, 사이트 문의를 관리합니다. 운영자가 게임을 숨기면 해당 개발자에게 사유가 담긴 사이트 알림을 보냅니다. |

**네이버 로그인은 테스트 모드**입니다. 등록된 네이버 테스트 계정만 이용할 수 있으며, 다른 사용자는 Google 또는 이메일로 가입하고 로그인할 수 있습니다.

## 기술 스택과 구조

| 경로 | 역할 |
| --- | --- |
| [api/auth/](api/auth/) | Node.js로 작성한 인증 API. Vercel Functions로 실행합니다. |
| [server/](server/) | 로그인 연동에 사용하는 서버 코드와 로컬 실행 진입점 |
| [supabase/functions/](supabase/functions/) | 아이디 로그인과 아주대 이메일 인증을 처리하는 Supabase Edge Functions |
| [supabase/migrations/](supabase/migrations/) | PostgreSQL의 테이블, 서버 함수, 데이터 접근 정책을 구성하는 SQL |
| [supabase/](supabase/) | 데이터베이스 기능과 권한을 검증하는 SQL 테스트 |
| [scripts/](scripts/) | 연결된 테스트 환경을 확인하는 스크립트 |

클라이언트는 로그인 제공자 정보를 Node.js API에서 가져옵니다. 인증과 세션은 Supabase Auth에서 처리하고, 게임과 피드백은 PostgreSQL 서버 함수로 조회하거나 저장합니다.

## 로컬 실행

Node.js 22 이상을 사용합니다. 서버 폴더에서 실행합니다.

```sh
npm ci
npm run dev
```

서버는 `http://127.0.0.1:8787`에서 실행됩니다. 클라이언트 개발 서버가 인증 API 요청을 이 주소로 전달합니다.

### 데이터베이스 연결

1. 별도 Supabase 개발 프로젝트를 생성하고 [마이그레이션 SQL](supabase/migrations/)을 파일명 순서대로 적용합니다.
2. 서버와 클라이언트 양쪽의 `.env.example`을 각각 `.env.local`로 복사합니다. 두 프로젝트에 같은 개발용 Supabase의 URL과 공개 publishable key를 설정합니다.
3. 이메일 확인이나 소셜 로그인을 테스트할 경우 개발용 주소와 제공자를 각 서비스에서 설정합니다. 인증 비밀 값은 서버 측 환경 변수로 관리합니다.
4. 아이디 로그인과 아주대 이메일 인증을 테스트하려면 개발용 Supabase에 각 Edge Function을 배포합니다. 아주대 이메일 인증에는 해당 함수의 발신 메일 설정이 별도로 필요합니다.
5. 서버와 클라이언트를 각각 실행합니다. 화면 탐색에는 클라이언트의 예시 데이터 모드도 사용할 수 있습니다.

## 테스트

```sh
npm test
```

Node.js 테스트는 로그인 연동 로직을 확인합니다. 연결 테스트는 개발용 Supabase 환경을 설정한 뒤 `npm run test:cloud`로 실행하고, 데이터베이스 기능별 테스트는 [SQL 테스트](supabase/)를 사용합니다.

[게임 숨김 알림 테스트](supabase/moderation-notification-tests.sql)는 운영자 권한, 개발자 알림의 공개 범위, 알림 중복 방지와 게임 복구를 확인합니다.
