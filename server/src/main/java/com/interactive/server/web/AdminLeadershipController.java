package com.interactive.server.web;

import com.interactive.server.service.AdminGuard;
import com.interactive.server.service.LeadershipService;
import com.interactive.server.service.LeadershipService.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@RestController
@RequestMapping("/api/admin/leadership")
public class AdminLeadershipController {
    private final LeadershipService leadership;
    private final AdminGuard guard;

    public AdminLeadershipController(LeadershipService leadership, AdminGuard guard) {
        this.leadership = leadership;
        this.guard = guard;
    }

    @GetMapping
    public LeadershipPayload list(@AuthenticationPrincipal Jwt jwt) {
        requireAdmin(jwt);
        return leadership.getPayload();
    }

    @PutMapping("/disclaimer")
    public LeadershipPayload updateDisclaimer(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody UpdateDisclaimerRequest req
    ) {
        requireAdmin(jwt);
        return leadership.updateDisclaimer(req.disclaimer());
    }

    @PostMapping("/groups")
    public LeadershipGroupResponse createGroup(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody CreateGroupRequest req
    ) {
        requireAdmin(jwt);
        return leadership.createGroup(req);
    }

    @PutMapping("/groups/{id}")
    public LeadershipGroupResponse updateGroup(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID id,
            @RequestBody UpdateGroupRequest req
    ) {
        requireAdmin(jwt);
        return leadership.updateGroup(id, req);
    }

    @DeleteMapping("/groups/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteGroup(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        requireAdmin(jwt);
        leadership.deleteGroup(id);
    }

    @PostMapping("/groups/{groupId}/members")
    public LeadershipMemberResponse createMember(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID groupId,
            @Valid @RequestBody UpsertMemberRequest req
    ) {
        requireAdmin(jwt);
        return leadership.createMember(groupId, req);
    }

    @PutMapping("/members/{id}")
    public LeadershipMemberResponse updateMember(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID id,
            @Valid @RequestBody UpsertMemberRequest req
    ) {
        requireAdmin(jwt);
        return leadership.updateMember(id, req);
    }

    @DeleteMapping("/members/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMember(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        requireAdmin(jwt);
        leadership.deleteMember(id);
    }

    private void requireAdmin(Jwt jwt) {
        if (jwt == null || !guard.isAdmin(jwt)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "관리자만 접근할 수 있습니다.");
        }
    }

    public record UpdateDisclaimerRequest(@NotBlank String disclaimer) {}
}
