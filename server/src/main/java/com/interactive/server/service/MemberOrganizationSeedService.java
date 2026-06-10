package com.interactive.server.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.interactive.server.domain.MemberOrganization;
import com.interactive.server.repo.MemberOrganizationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class MemberOrganizationSeedService {
    private static final Logger log = LoggerFactory.getLogger(MemberOrganizationSeedService.class);

    private final MemberOrganizationRepository repository;
    private final ObjectMapper objectMapper;

    public MemberOrganizationSeedService(MemberOrganizationRepository repository, ObjectMapper objectMapper) {
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public void runIfNeeded() {
        if (repository.count() > 0) {
            return;
        }
        Optional<Path> seedFile = resolveSeedFile();
        if (seedFile.isEmpty()) {
            log.warn("회원단체 시드 생략: data/processed/member_organizations.json 을 찾지 못했습니다.");
            return;
        }

        try {
            JsonNode root = objectMapper.readTree(seedFile.get().toFile());
            JsonNode items = root.get("items");
            if (items == null || !items.isArray() || items.isEmpty()) {
                log.warn("회원단체 시드 생략: items 가 비어 있습니다. ({})", seedFile.get());
                return;
            }

            List<MemberOrganization> rows = new ArrayList<>();
            for (JsonNode item : items) {
                rows.add(new MemberOrganization(
                        item.get("org_no").asInt(),
                        text(item, "name"),
                        text(item, "branch"),
                        text(item, "address"),
                        nullableText(item, "dharma_name"),
                        nullableText(item, "legal_name"),
                        text(item, "representative"),
                        nullableText(item, "title")
                ));
            }
            repository.saveAll(rows);
            log.info("회원단체 시드 완료: {}건 ({})", rows.size(), seedFile.get());
        } catch (Exception e) {
            log.error("회원단체 시드 실패: {}", seedFile.get(), e);
        }
    }

    private static String text(JsonNode node, String field) {
        JsonNode value = node.get(field);
        return value == null || value.isNull() ? "" : value.asText("").trim();
    }

    private static String nullableText(JsonNode node, String field) {
        String value = text(node, field);
        return value.isEmpty() ? null : value;
    }

    private static Optional<Path> resolveSeedFile() {
        List<String> candidates = List.of(
                "data/processed/member_organizations.json",
                "../data/processed/member_organizations.json",
                "../../data/processed/member_organizations.json"
        );
        for (String candidate : candidates) {
            Path path = Path.of(candidate).toAbsolutePath().normalize();
            if (Files.isRegularFile(path)) {
                return Optional.of(path);
            }
        }
        return Optional.empty();
    }
}
