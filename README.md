# IndieTest 서버

IndieTest의 과제 제출용 서버입니다. Vercel Functions의 Node.js API와 Supabase PostgreSQL, Auth, Storage를 포함하는 구조입니다. 이 제출본은 기존 운영 저장소 커밋 `f8fce9c`에서 분리했습니다.

- [클라이언트 저장소](https://github.com/yun0703/IndieTest-Client)
- [운영 데모](https://playtest-match.vercel.app/#home)

| 경로 | 역할 |
| --- | --- |
| `api/auth/providers.js` | Google·네이버 로그인 사용 가능 여부 |
| `api/auth/naver/`, `server/naver-oauth.js` | 네이버 로그인 중계와 프로필 변환 |
| `supabase/migrations/` | 스키마, 서버 함수, 접근 정책, 저장소 정책 |
| `supabase/*-tests.sql` | 서버 권한과 기능을 확인하는 SQL 테스트 |

게임 등록·신청·승인, 마감과 정원, 설문과 버그 제보, 익명 참여, 공지와 사이트 문의 데이터는 Supabase의 서버 함수와 접근 정책으로 처리합니다. Node.js API는 소셜 로그인과 관련된 요청을 맡습니다.

## 로컬 실행

Node.js 22 이상에서 실행합니다.

```sh
npm ci
npm test
npm run dev
```

API는 `http://127.0.0.1:8787`에서 열립니다. `GET /api/auth/providers`로 상태를 확인할 수 있습니다. 인증 환경 변수가 없는 상태에서는 소셜 제공자가 비활성화됩니다. 로컬 클라이언트는 이 서버로 자동 연결합니다.

## Supabase 연결

1. 새 Supabase 프로젝트를 만듭니다. SQL 편집기에서 `supabase/migrations/`의 파일을 이름순으로 적용합니다.
2. 서버와 클라이언트의 `.env.example`을 각각 `.env.local`로 복사합니다. 같은 프로젝트의 URL과 공개 publishable key를 입력합니다.
3. Supabase Auth에서 사이트 주소와 허용 리디렉션 주소를 설정합니다. 이메일 확인·복구는 Auth의 메일 발송 설정을 사용합니다.
4. 필요하면 격리된 테스트 프로젝트에서 요구 사항별 SQL 테스트를 실행합니다. `npm run test:cloud`로 공개 조회와 비공개 데이터 권한을 확인할 수 있습니다.

운영 회원·게임 데이터와 실제 환경 파일은 제출본에 포함하지 않았습니다. 기존 데이터베이스에 마이그레이션을 적용할 때는 이미 적용한 버전을 먼저 확인합니다.

## 소셜 로그인 배포

Vercel에 이 저장소를 가져오면 `api/` 아래의 함수가 API 경로가 됩니다. 서버 환경 변수에는 Supabase 공개 연결 값과 서버의 HTTPS 주소(`AUTH_SITE_URL`)를 설정합니다.

Google은 Supabase Auth의 Google 제공자로 연결합니다. 네이버를 사용할 경우 서버에 `NAVER_CLIENT_ID`와 `NAVER_CLIENT_SECRET`을 설정합니다. 네이버 앱의 콜백은 서버의 `/api/auth/naver/callback`이며, Supabase Custom OAuth 제공자 `naver`에는 같은 서버의 `/api/auth/naver/authorize`, `/token`, `/userinfo` 경로를 설정합니다. PKCE를 사용하고 이메일 없는 계정을 허용합니다. 연결을 설정한 뒤 `NAVER_AUTH_ENABLED=true`를 적용합니다. 비밀 값은 서버 환경에만 보관합니다.

제출본은 운영 사이트와 별도로 실행할 수 있게 구성했습니다. 새 도메인에서 전체 인증 흐름을 사용하려면 OAuth 제공자의 도메인·콜백 설정이 필요합니다.
