package com.interactive.server.web;

import com.interactive.server.domain.MemberOrganization;
import com.interactive.server.repo.MemberOrganizationRepository;
import com.interactive.server.service.AdminGuard;
import com.interactive.server.web.PublicController.MemberOrganizationResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/member-organizations")
public class AdminMemberOrganizationController {
    private final MemberOrganizationRepository repo;
    private final AdminGuard guard;

    public AdminMemberOrganizationController(MemberOrganizationRepository repo, AdminGuard guard) {
        this.repo = repo;
        this.guard = guard;
    }

    @GetMapping
    public List<MemberOrganizationResponse> list(@AuthenticationPrincipal Jwt jwt) {
        requireAdmin(jwt);
        return repo.findAllByOrderByOrgNoAsc().stream()
                .map(MemberOrganizationResponse::from)
                .toList();
    }

    @PostMapping
    public MemberOrganizationResponse create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody UpsertMemberOrgRequest req) {
        requireAdmin(jwt);
        int nextNo = repo.findAll().stream()
                .mapToInt(MemberOrganization::getOrgNo)
                .max()
                .orElse(0) + 1;
        MemberOrganization org = new MemberOrganization(
                nextNo,
                req.name(),
                req.branch(),
                req.address(),
                req.dharmaName(),
                req.legalName(),
                req.representative(),
                req.title()
        );
        org.setPhone(req.phone());
        org.setActivities(req.activities());
        return MemberOrganizationResponse.from(repo.save(org));
    }

    @PutMapping("/{id}")
    public MemberOrganizationResponse update(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID id,
            @Valid @RequestBody UpsertMemberOrgRequest req
    ) {
        requireAdmin(jwt);
        MemberOrganization org = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        org.setName(req.name());
        org.setBranch(req.branch());
        org.setAddress(req.address());
        org.setDharmaName(req.dharmaName());
        org.setLegalName(req.legalName());
        org.setRepresentative(req.representative());
        org.setTitle(req.title());
        org.setPhone(req.phone());
        org.setActivities(req.activities());
        if (req.orgNo() != null) org.setOrgNo(req.orgNo());
        return MemberOrganizationResponse.from(repo.save(org));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        requireAdmin(jwt);
        if (!repo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        repo.deleteById(id);
    }

    private void requireAdmin(Jwt jwt) {
        if (jwt == null || !guard.isAdmin(jwt)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "관리자만 접근할 수 있습니다.");
        }
    }

    public record UpsertMemberOrgRequest(
            Integer orgNo,
            @NotBlank String branch,
            @NotBlank String name,
            @NotBlank String representative,
            @NotBlank String address,
            String dharmaName,
            String legalName,
            String title,
            String phone,
            String activities
    ) {}
}
