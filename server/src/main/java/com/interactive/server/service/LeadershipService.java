package com.interactive.server.service;

import com.interactive.server.domain.LeadershipGroup;
import com.interactive.server.domain.LeadershipMember;
import com.interactive.server.domain.LeadershipPageConfig;
import com.interactive.server.repo.LeadershipGroupRepository;
import com.interactive.server.repo.LeadershipMemberRepository;
import com.interactive.server.repo.LeadershipPageConfigRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class LeadershipService {
    private static final String DEFAULT_DISCLAIMER =
            "법인 이사회(사단법인)와 법왕청·연합 명예 직함은 별도 체계일 수 있습니다. "
                    + "임원 변경·퇴임 등 공식 공고는 뉴스 메뉴에서 확인할 수 있습니다.";

    private final LeadershipGroupRepository groups;
    private final LeadershipMemberRepository members;
    private final LeadershipPageConfigRepository configRepo;

    public LeadershipService(
            LeadershipGroupRepository groups,
            LeadershipMemberRepository members,
            LeadershipPageConfigRepository configRepo
    ) {
        this.groups = groups;
        this.members = members;
        this.configRepo = configRepo;
    }

    @Transactional(readOnly = true)
    public LeadershipPayload getPayload() {
        String disclaimer = configRepo.findById((short) 1)
                .map(LeadershipPageConfig::getDisclaimer)
                .orElse(DEFAULT_DISCLAIMER);

        List<LeadershipGroupResponse> groupResponses = new ArrayList<>();
        for (LeadershipGroup group : groups.findAllByOrderBySortOrderAscTitleAsc()) {
            List<LeadershipMemberResponse> memberResponses = members
                    .findByGroupIdOrderBySortOrderAscRoleAsc(group.getId())
                    .stream()
                    .map(LeadershipMemberResponse::from)
                    .toList();
            groupResponses.add(LeadershipGroupResponse.from(group, memberResponses));
        }
        return new LeadershipPayload(disclaimer, groupResponses);
    }

    @Transactional
    public LeadershipPayload updateDisclaimer(String disclaimer) {
        LeadershipPageConfig config = configRepo.findById((short) 1)
                .orElseGet(() -> new LeadershipPageConfig(DEFAULT_DISCLAIMER));
        config.setDisclaimer(disclaimer.trim());
        configRepo.save(config);
        return getPayload();
    }

    @Transactional
    public LeadershipGroupResponse updateGroup(UUID id, UpdateGroupRequest req) {
        LeadershipGroup group = groups.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "그룹을 찾을 수 없습니다."));
        if (req.title() != null && !req.title().isBlank()) {
            group.setTitle(req.title().trim());
        }
        if (req.source() != null) {
            group.setSource(blankToNull(req.source()));
        }
        if (req.sortOrder() != null) {
            group.setSortOrder(req.sortOrder());
        }
        groups.save(group);
        return LeadershipGroupResponse.from(
                group,
                members.findByGroupIdOrderBySortOrderAscRoleAsc(group.getId()).stream()
                        .map(LeadershipMemberResponse::from)
                        .toList()
        );
    }

    @Transactional
    public LeadershipGroupResponse createGroup(CreateGroupRequest req) {
        String key = normalizeGroupKey(req.groupKey());
        if (groups.existsByGroupKey(key)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 사용 중인 그룹 키입니다.");
        }
        int sortOrder = req.sortOrder() != null
                ? req.sortOrder()
                : groups.findAll().stream().mapToInt(LeadershipGroup::getSortOrder).max().orElse(0) + 1;
        LeadershipGroup group = new LeadershipGroup(key, req.title().trim(), blankToNull(req.source()), sortOrder);
        groups.save(group);
        return LeadershipGroupResponse.from(group, List.of());
    }

    @Transactional
    public void deleteGroup(UUID id) {
        if (!groups.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "그룹을 찾을 수 없습니다.");
        }
        members.deleteByGroupId(id);
        groups.deleteById(id);
    }

    @Transactional
    public LeadershipMemberResponse createMember(UUID groupId, UpsertMemberRequest req) {
        LeadershipGroup group = groups.findById(groupId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "그룹을 찾을 수 없습니다."));
        int sortOrder = req.sortOrder() != null
                ? req.sortOrder()
                : members.findByGroupIdOrderBySortOrderAscRoleAsc(group.getId()).stream()
                        .mapToInt(LeadershipMember::getSortOrder)
                        .max()
                        .orElse(0) + 1;
        LeadershipMember row = new LeadershipMember(
                group.getId(),
                req.role().trim(),
                req.name().trim(),
                blankToNull(req.note()),
                sortOrder
        );
        return LeadershipMemberResponse.from(members.save(row));
    }

    @Transactional
    public LeadershipMemberResponse updateMember(UUID id, UpsertMemberRequest req) {
        LeadershipMember row = members.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "구성원을 찾을 수 없습니다."));
        row.setRole(req.role().trim());
        row.setName(req.name().trim());
        row.setNote(blankToNull(req.note()));
        if (req.sortOrder() != null) {
            row.setSortOrder(req.sortOrder());
        }
        return LeadershipMemberResponse.from(members.save(row));
    }

    @Transactional
    public void deleteMember(UUID id) {
        if (!members.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "구성원을 찾을 수 없습니다.");
        }
        members.deleteById(id);
    }

    private static String blankToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private static String normalizeGroupKey(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "그룹 키가 필요합니다.");
        }
        String key = raw.trim().toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9_-]+", "-")
                .replaceAll("-{2,}", "-")
                .replaceAll("^-|-$", "");
        if (key.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "유효한 그룹 키가 필요합니다.");
        }
        return key;
    }

    public record LeadershipPayload(String disclaimer, List<LeadershipGroupResponse> groups) {}

    public record LeadershipGroupResponse(
            UUID id,
            String groupKey,
            String title,
            String source,
            int sortOrder,
            List<LeadershipMemberResponse> members
    ) {
        static LeadershipGroupResponse from(LeadershipGroup group, List<LeadershipMemberResponse> members) {
            return new LeadershipGroupResponse(
                    group.getId(),
                    group.getGroupKey(),
                    group.getTitle(),
                    group.getSource(),
                    group.getSortOrder(),
                    members
            );
        }
    }

    public record LeadershipMemberResponse(
            UUID id,
            UUID groupId,
            String role,
            String name,
            String note,
            int sortOrder
    ) {
        static LeadershipMemberResponse from(LeadershipMember row) {
            return new LeadershipMemberResponse(
                    row.getId(),
                    row.getGroupId(),
                    row.getRole(),
                    row.getName(),
                    row.getNote(),
                    row.getSortOrder()
            );
        }
    }

    public record UpdateGroupRequest(String title, String source, Integer sortOrder) {}

    public record CreateGroupRequest(String groupKey, String title, String source, Integer sortOrder) {}

    public record UpsertMemberRequest(String role, String name, String note, Integer sortOrder) {}
}
