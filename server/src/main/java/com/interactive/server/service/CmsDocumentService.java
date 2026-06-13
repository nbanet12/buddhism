package com.interactive.server.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.interactive.server.domain.CmsDocument;
import com.interactive.server.repo.CmsDocumentRepository;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

@Service
public class CmsDocumentService {
    public static final String KEY_FOUNDATION = "foundation";
    public static final String KEY_SPONSORS = "sponsors";
    public static final String KEY_TRAINING = "training";
    public static final String KEY_SITE_IMAGES = "site_images";
    public static final String KEY_FOOTER = "footer";

    private final CmsDocumentRepository repo;
    private final ObjectMapper mapper;

    public CmsDocumentService(CmsDocumentRepository repo, ObjectMapper mapper) {
        this.repo = repo;
        this.mapper = mapper;
    }

    public JsonNode getJson(String key) {
        CmsDocument doc = repo.findById(key).orElseGet(() -> seedIfMissing(key));
        try {
            return mapper.readTree(doc.getPayloadJson());
        } catch (JsonProcessingException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "CMS JSON 파싱 실패: " + key);
        }
    }

    @Transactional
    public JsonNode replaceFromDefaults(String key) {
        String defaults = loadDefaultPayload(key);
        try {
            JsonNode payload = mapper.readTree(defaults);
            CmsDocument doc = repo.findById(key).orElse(new CmsDocument(key, defaults));
            doc.setPayloadJson(defaults);
            repo.save(doc);
            return payload;
        } catch (JsonProcessingException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "CMS 기본값 파싱 실패: " + key);
        }
    }

    @Transactional
    public JsonNode saveJson(String key, JsonNode payload) {
        String json;
        try {
            json = mapper.writeValueAsString(payload);
        } catch (JsonProcessingException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "유효하지 않은 JSON");
        }
        CmsDocument doc = repo.findById(key).orElse(new CmsDocument(key, json));
        doc.setPayloadJson(json);
        repo.save(doc);
        return payload;
    }

    private CmsDocument seedIfMissing(String key) {
        String defaults = loadDefaultPayload(key);
        CmsDocument doc = new CmsDocument(key, defaults);
        return repo.save(doc);
    }

    private String loadDefaultPayload(String key) {
        try {
            ClassPathResource resource = new ClassPathResource("cms/defaults.json");
            JsonNode root = mapper.readTree(resource.getContentAsString(StandardCharsets.UTF_8));
            JsonNode node = root.get(key);
            if (node == null || node.isNull()) {
                return switch (key) {
                    case KEY_SPONSORS -> "[]";
                    default -> "{}";
                };
            }
            return mapper.writeValueAsString(node);
        } catch (IOException e) {
            return switch (key) {
                case KEY_SPONSORS -> "[]";
                default -> "{}";
            };
        }
    }
}
