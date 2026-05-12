package com.interactive.server.service;

import com.interactive.server.config.AppProperties;
import com.interactive.server.domain.UserProfile;
import com.interactive.server.repo.UserProfileRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class DefaultAdminSeedService {
    private static final Logger log = LoggerFactory.getLogger(DefaultAdminSeedService.class);

    private final AppProperties props;
    private final UserProfileRepository profiles;
    private final SupabaseAuthService supabase;

    public DefaultAdminSeedService(AppProperties props, UserProfileRepository profiles, SupabaseAuthService supabase) {
        this.props = props;
        this.profiles = profiles;
        this.supabase = supabase;
    }

    @Transactional
    public void runIfNeeded() {
        if (profiles.countByRoleIgnoreCase("ADMIN") > 0) {
            return;
        }
        AppProperties.Admin admin = props.admin();
        String email = admin.seedEmail();
        String password = admin.seedPassword();
        if (props.supabase() == null || props.supabase().url() == null || props.supabase().url().isBlank()) {
            log.warn(
                    "기본 어드민 시드 생략: SUPABASE_URL(app.supabase.url)이 비어 있습니다. "
                            + "IDE/콘솔에서 환경 변수를 넣거나, `server`에서 `gradle bootRun` 시 저장소 루트의 `.env`가 자동 적용됩니다."
            );
            return;
        }

        Optional<Map<String, Object>> existingSession = supabase.tryPasswordLogin(email, password);
        if (existingSession.isPresent()) {
            promoteFromTokenResponse(existingSession.get());
            log.info("기본 어드민: 기존 Supabase 계정에 ADMIN 프로필을 연결했습니다. ({})", email);
            return;
        }

        String serviceRole = props.supabase().serviceRoleKey();
        if (serviceRole == null || serviceRole.isBlank()) {
            log.warn("기본 어드민 시드 생략: 계정이 없고 SUPABASE_SERVICE_ROLE_KEY가 없어 Supabase에 사용자를 만들 수 없습니다.");
            return;
        }

        try {
            Map<String, Object> created = supabase.adminCreateConfirmedUser(email, password);
            promoteFromAdminApiUser(created);
            log.info("기본 어드민: Supabase 사용자 생성 및 ADMIN 프로필 저장 완료. ({})", email);
        } catch (Exception e) {
            log.warn("기본 어드민 시드 실패: {}", e.getMessage());
        }
    }

    @SuppressWarnings("unchecked")
    private void promoteFromTokenResponse(Map<String, Object> raw) {
        Object userObj = raw.get("user");
        if (!(userObj instanceof Map<?, ?> userMap)) {
            throw new IllegalStateException("token response missing user");
        }
        Object id = userMap.get("id");
        Object mail = userMap.get("email");
        if (!(id instanceof String idStr) || !(mail instanceof String emailStr)) {
            throw new IllegalStateException("token response user missing id or email");
        }
        saveAdminProfile(UUID.fromString(idStr), emailStr);
    }

    private void promoteFromAdminApiUser(Map<String, Object> user) {
        Object id = user.get("id");
        Object mail = user.get("email");
        if (!(id instanceof String idStr) || !(mail instanceof String emailStr)) {
            throw new IllegalStateException("admin create response missing id or email");
        }
        saveAdminProfile(UUID.fromString(idStr), emailStr);
    }

    private void saveAdminProfile(UUID id, String email) {
        UserProfile p = profiles.findById(id).orElseGet(() -> new UserProfile(id, email));
        p.setDisplayName("admin");
        p.setRole("ADMIN");
        profiles.save(p);
    }
}
