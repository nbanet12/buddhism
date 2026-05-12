## interactive `server/` (Spring Boot)

### 목표
- Supabase Auth(JWT) 토큰을 **Spring Security**에서 검증
- DB(Postgres, 보통 Supabase Postgres)에 **JPA**로 데이터 저장
  - 사용자 프로필 `user_profiles`
  - 후원 `donations`
  - 문의 `inquiries`
  - 어드민 게시글 `admin_posts`

### 환경변수
- **DB_URL**: `jdbc:postgresql://...`
- **DB_USER**, **DB_PASSWORD**
- **SUPABASE_URL**: `https://xxxxx.supabase.co`
- **SUPABASE_ANON_KEY**
- **SUPABASE_SERVICE_ROLE_KEY** (선택: 서버에서 회원가입 프록시를 안전하게 하려면 권장)
- **SUPABASE_JWKS_URL** (선택, 기본은 `${SUPABASE_URL}/auth/v1/.well-known/jwks.json`)
- **SUPABASE_JWT_SECRET** (선택, Supabase 대시보드 **JWT Secret**. 세션 토큰이 **HS256**일 때 필요. **ES256 등 비대칭만** 쓰는 프로젝트는 비워둔다.)
- **ADMIN_EMAILS** (선택): `admin1@example.com,admin2@example.com`

### 실행 (Docker)
루트에서:

```bash
docker compose up -d --build server
```

### API
- `GET /api/public/health` (public)
- `POST /api/auth/signup` (public, Supabase Auth 프록시)
- `POST /api/auth/login` (public, Supabase Auth 프록시)
- `GET /api/auth/me` (JWT 필요)
- `POST /api/inquiries` (JWT 필요)
- `GET /api/inquiries/mine` (JWT 필요)
- `POST /api/donations` (JWT 필요)
- `GET /api/donations/mine` (JWT 필요)
- `GET /api/admin/posts?category=news` (JWT 필요)
- `POST /api/admin/posts` (JWT + admin)

