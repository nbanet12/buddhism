package com.interactive.server.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.interactive.server.config.AppProperties;
import com.interactive.server.config.SupabaseUrls;
import com.interactive.server.web.dto.JsonNodes;
import com.interactive.server.web.dto.ScrapedNewsDetailResponse;
import com.interactive.server.web.dto.ScrapedNewsImageResponse;
import com.interactive.server.web.dto.ScrapedNewsListResponse;
import com.interactive.server.web.dto.ScrapedNewsSummaryResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class ScrapedNewsService {
    private static final String TABLE_ARTICLES = "scraped_news_articles";
    private static final String TABLE_IMAGES = "scraped_news_images";
    private static final String SOURCE_SCRAPED = "bulkyoilbo";
    private static final String SOURCE_SITE = "site";
    /** 공개·관리 목록에 포함할 출처 (스크랩 + 사이트 직접 등록) */
    private static final String SOURCES_FILTER = "in.(" + SOURCE_SCRAPED + "," + SOURCE_SITE + ")";
    private static final Pattern CONTENT_RANGE_TOTAL = Pattern.compile("/(\\d+)$");

    private final WebClient web;
    private final AppProperties props;

    public ScrapedNewsService(WebClient web, AppProperties props) {
        this.web = web;
        this.props = props;
    }

    public ScrapedNewsListResponse list(int page, int size, String query) {
        requireConfigured();
        int safePage = Math.max(1, page);
        int safeSize = Math.min(Math.max(1, size), 50);
        return listInternal(safePage, safeSize, query);
    }

    private ScrapedNewsListResponse listInternal(int safePage, int safeSize, String query) {
        int offset = (safePage - 1) * safeSize;

        UriComponentsBuilder uri = UriComponentsBuilder
                .fromUriString(restBase() + TABLE_ARTICLES)
                .queryParam("select", listSelect())
                .queryParam("source", SOURCES_FILTER)
                .queryParam("order", "published_at.desc.nullslast,source_idxno.desc")
                .queryParam("limit", safeSize)
                .queryParam("offset", offset);

        String q = query == null ? "" : query.trim();
        if (!q.isEmpty()) {
            uri.queryParam("or", postgrestTextSearchOr(q));
        }

        PageResult pageResult = getJsonPage(postgrestUri(uri), offset, offset + safeSize - 1);
        JsonNode rows = pageResult.rows();
        long total = pageResult.total();
        List<ScrapedNewsSummaryResponse> items = new ArrayList<>();
        if (rows.isArray()) {
            int index = 0;
            for (JsonNode row : rows) {
                int displayNo = total > 0 ? (int) (total - offset - index) : 0;
                items.add(ScrapedNewsSummaryResponse.from(row, displayNo));
                index++;
            }
        }

        return new ScrapedNewsListResponse(items, safePage, safeSize, total);
    }

    /** 게재일 오름차순 기준 1-based 번호(가장 오래된 기사 = 1) */
    public ScrapedNewsDetailResponse getByDisplayNo(int displayNo) {
        requireConfigured();
        if (displayNo < 1) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "기사를 찾을 수 없습니다.");
        }

        String articleId = findArticleIdByDisplayNo(displayNo);
        if (articleId == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "기사를 찾을 수 없습니다.");
        }

        return getByArticleId(articleId, displayNo);
    }

    public boolean isConfigured() {
        if (props.supabase() == null) return false;
        String url = props.supabase().url();
        String key = serviceRoleOrAnon();
        return url != null && !url.isBlank() && key != null && !key.isBlank();
    }

    public ScrapedNewsListResponse adminList(int page, int size, String query) {
        requireConfigured();
        int safePage = Math.max(1, page);
        int safeSize = Math.min(Math.max(1, size), 100);
        return listInternal(safePage, safeSize, query);
    }

    public ScrapedNewsDetailResponse getById(String id) {
        requireConfigured();
        if (id == null || id.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "기사 ID가 필요합니다.");
        }
        String normalizedId = normalizeArticleId(id);
        return getByArticleId(normalizedId, resolveDisplayNoForArticle(normalizedId));
    }

    public ScrapedNewsDetailResponse createSiteArticle(PressArticlePayload payload) {
        requireConfigured();
        int idxno = nextSiteIdxno();
        String publishedAt = normalizePublishedAt(payload.publishedAt());
        String now = Instant.now().toString();
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("source", SOURCE_SITE);
        row.put("source_idxno", idxno);
        row.put("url", siteArticleUrl(idxno));
        row.put("title", payload.title().trim());
        putOptional(row, "subheading", payload.subheading());
        putOptional(row, "description", payload.description());
        putOptional(row, "author_name", blankToNull(payload.authorName(), "관리자"));
        row.put("published_at", publishedAt);
        row.put("updated_at", now);
        row.put("record_updated_at", now);
        putOptional(row, "thumbnail_url", payload.thumbnailUrl());
        putOptional(row, "body_html", payload.bodyHtml());
        String bodyText = stripHtml(payload.bodyHtml());
        if (bodyText != null) {
            row.put("body_text", bodyText);
            row.put("body_text_length", bodyText.length());
        }

        JsonNode saved = postRow(TABLE_ARTICLES, row);
        String articleId = JsonNodes.text(saved, "id");
        return getById(articleId);
    }

    public ScrapedNewsDetailResponse updateArticle(String id, PressArticlePayload payload) {
        requireConfigured();
        String normalizedId = normalizeArticleId(id);
        if (normalizedId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "기사 ID가 필요합니다.");
        }
        String now = Instant.now().toString();
        Map<String, Object> patch = new LinkedHashMap<>();
        patch.put("title", payload.title().trim());
        putOptional(patch, "subheading", payload.subheading());
        putOptional(patch, "description", payload.description());
        putOptional(patch, "author_name", blankToNull(payload.authorName(), null));
        if (payload.publishedAt() != null && !payload.publishedAt().isBlank()) {
            patch.put("published_at", normalizePublishedAt(payload.publishedAt()));
        }
        patch.put("updated_at", now);
        patch.put("record_updated_at", now);
        putOptional(patch, "thumbnail_url", payload.thumbnailUrl());
        putOptional(patch, "body_html", payload.bodyHtml());
        String bodyText = stripHtml(payload.bodyHtml());
        if (bodyText != null) {
            patch.put("body_text", bodyText);
            patch.put("body_text_length", bodyText.length());
        }

        patchRow(TABLE_ARTICLES, normalizedId, patch);
        return getById(normalizedId);
    }

    public void deleteArticle(String id) {
        requireConfigured();
        String normalizedId = normalizeArticleId(id);
        if (normalizedId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "기사 ID가 필요합니다.");
        }
        deleteRow(TABLE_ARTICLES, normalizedId);
    }

    public record PressArticlePayload(
            String title,
            String subheading,
            String description,
            String authorName,
            String publishedAt,
            String thumbnailUrl,
            String bodyHtml
    ) {}

    private ScrapedNewsDetailResponse getByArticleId(String articleId, int displayNo) {
        JsonNode rows = getJsonPage(
                postgrestUri(UriComponentsBuilder
                        .fromUriString(restBase() + TABLE_ARTICLES)
                        .queryParam("select", detailSelect())
                        .queryParam("source", SOURCES_FILTER)
                        .queryParam("id", "eq." + articleId)
                        .queryParam("limit", 1)),
                0,
                0
        ).rows();
        if (!rows.isArray() || rows.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "기사를 찾을 수 없습니다.");
        }

        JsonNode article = rows.get(0);
        List<ScrapedNewsImageResponse> images = listImages(articleId);
        return ScrapedNewsDetailResponse.from(article, images, displayNo);
    }

    private String findArticleIdByDisplayNo(int displayNo) {
        int offset = displayNo - 1;
        JsonNode rows = getJsonPage(
                postgrestUri(UriComponentsBuilder
                        .fromUriString(restBase() + TABLE_ARTICLES)
                        .queryParam("select", "id")
                        .queryParam("source", SOURCES_FILTER)
                        .queryParam("order", "published_at.asc.nullslast,source_idxno.asc")
                        .queryParam("limit", 1)
                        .queryParam("offset", offset)),
                offset,
                offset
        ).rows();
        if (!rows.isArray() || rows.isEmpty()) {
            return null;
        }
        return normalizeArticleId(JsonNodes.text(rows.get(0), "id"));
    }

    private int resolveDisplayNoForArticle(String articleId) {
        JsonNode rows = getJsonPage(
                postgrestUri(UriComponentsBuilder
                        .fromUriString(restBase() + TABLE_ARTICLES)
                        .queryParam("select", "published_at,source_idxno")
                        .queryParam("source", SOURCES_FILTER)
                        .queryParam("id", "eq." + articleId)
                        .queryParam("limit", 1)),
                0,
                0
        ).rows();
        if (!rows.isArray() || rows.isEmpty()) {
            return 0;
        }

        JsonNode article = rows.get(0);
        String publishedAt = JsonNodes.text(article, "published_at");
        int sourceIdxno = article.path("source_idxno").asInt(0);
        if (publishedAt == null || publishedAt.isBlank()) {
            return 0;
        }
        return countArticlesBefore(publishedAt, sourceIdxno) + 1;
    }

    private int countArticlesBefore(String publishedAt, int sourceIdxno) {
        String ts = SupabaseUrls.postgrestQuoted(publishedAt);
        String orFilter = "(published_at.lt." + ts
                + ",and(published_at.eq." + ts + ",source_idxno.lt." + sourceIdxno + "))";
        return (int) getJsonPage(
                postgrestUri(UriComponentsBuilder
                        .fromUriString(restBase() + TABLE_ARTICLES)
                        .queryParam("select", "id")
                        .queryParam("source", SOURCES_FILTER)
                        .queryParam("or", orFilter)),
                0,
                0
        ).total();
    }

    private static String normalizeArticleId(String id) {
        if (id == null) return null;
        String trimmed = id.trim();
        return trimmed.isEmpty() ? null : trimmed.toLowerCase();
    }

    private List<ScrapedNewsImageResponse> listImages(String articleId) {
        if (articleId == null || articleId.isBlank()) return List.of();

        JsonNode rows = getJsonPage(
                postgrestUri(UriComponentsBuilder
                        .fromUriString(restBase() + TABLE_IMAGES)
                        .queryParam("select", "url,role,alt,sort_order")
                        .queryParam("article_id", "eq." + articleId)
                        .queryParam("order", "sort_order.asc")),
                0,
                0
        ).rows();
        List<ScrapedNewsImageResponse> images = new ArrayList<>();
        if (rows.isArray()) {
            for (JsonNode row : rows) {
                images.add(ScrapedNewsImageResponse.from(row));
            }
        }
        return images;
    }

    private PageResult getJsonPage(URI uri, int rangeStart, int rangeEnd) {
        try {
            var entity = web.get()
                    .uri(uri)
                    .header("apikey", serviceRoleOrAnon())
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + serviceRoleOrAnon())
                    .header("Prefer", "count=exact")
                    .header("Range", rangeStart + "-" + rangeEnd)
                    .retrieve()
                    .toEntity(JsonNode.class)
                    .block();
            if (entity == null || entity.getBody() == null) {
                return new PageResult(JSON.createArrayNode(), 0);
            }
            JsonNode rows = entity.getBody();
            long total = parseContentRangeTotal(entity.getHeaders().getFirst(HttpHeaders.CONTENT_RANGE));
            if (total < 0 && rows.isArray()) {
                total = rows.size();
            }
            return new PageResult(rows, total);
        } catch (WebClientResponseException e) {
            throw supabaseError("스크랩 뉴스를 불러오지 못했습니다", e);
        } catch (RuntimeException e) {
            WebClientResponseException wce = unwrapWebClientException(e);
            if (wce != null) {
                throw supabaseError("스크랩 뉴스를 불러오지 못했습니다", wce);
            }
            throw e;
        }
    }

    private static WebClientResponseException unwrapWebClientException(Throwable error) {
        Throwable current = error;
        while (current != null) {
            if (current instanceof WebClientResponseException wce) {
                return wce;
            }
            current = current.getCause();
        }
        return null;
    }

    private static URI postgrestUri(UriComponentsBuilder builder) {
        return builder.encode(StandardCharsets.UTF_8).build().toUri();
    }

    private long parseContentRangeTotal(String contentRange) {
        if (contentRange == null || contentRange.isBlank()) return -1;
        Matcher m = CONTENT_RANGE_TOTAL.matcher(contentRange.trim());
        if (m.find()) {
            return Long.parseLong(m.group(1));
        }
        return -1;
    }

    private static final ObjectMapper JSON = new ObjectMapper();

    private record PageResult(JsonNode rows, long total) {}

    private void requireConfigured() {
        if (!isConfigured()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "스크랩 뉴스 저장소(Supabase)가 설정되지 않았습니다."
            );
        }
    }

    private String restBase() {
        return SupabaseUrls.restV1Base(props.supabase().url());
    }

    private String serviceRoleOrAnon() {
        String sr = props.supabase().serviceRoleKey();
        if (sr != null && !sr.isBlank()) return sr.trim();
        return Optional.ofNullable(props.supabase().anonKey()).map(String::trim).orElse("");
    }

    private static String listSelect() {
        return "id,source,source_idxno,url,title,subheading,description,author_name,published_at,thumbnail_url";
    }

    private static String detailSelect() {
        return "id,source,source_idxno,url,canonical_url,title,subheading,description,"
                + "category_classification,category_section,category_breadcrumb,"
                + "author_name,author_email,published_at,updated_at,comment_count,"
                + "thumbnail_url,body_html,body_text";
    }

    private int nextSiteIdxno() {
        JsonNode rows = getJsonPage(
                postgrestUri(UriComponentsBuilder
                        .fromUriString(restBase() + TABLE_ARTICLES)
                        .queryParam("select", "source_idxno")
                        .queryParam("source", "eq." + SOURCE_SITE)
                        .queryParam("order", "source_idxno.desc")
                        .queryParam("limit", 1)),
                0,
                0
        ).rows();
        if (rows.isArray() && !rows.isEmpty()) {
            return rows.get(0).path("source_idxno").asInt(0) + 1;
        }
        return 1;
    }

    private static String siteArticleUrl(int idxno) {
        return "https://dboa.or.kr/press/site-" + idxno;
    }

    private static String normalizePublishedAt(String raw) {
        if (raw == null || raw.isBlank()) {
            return Instant.now().toString();
        }
        String trimmed = raw.trim();
        if (trimmed.length() == 10) {
            return trimmed + "T00:00:00Z";
        }
        return trimmed;
    }

    private static void putOptional(Map<String, Object> row, String key, String value) {
        String v = blankToNull(value, null);
        if (v != null) {
            row.put(key, v);
        }
    }

    private static String blankToNull(String value, String fallback) {
        if (value == null) return fallback;
        String trimmed = value.trim();
        if (trimmed.isEmpty()) return fallback;
        return trimmed;
    }

    private static String stripHtml(String html) {
        if (html == null) return null;
        String trimmed = html.trim();
        if (trimmed.isEmpty()) return null;
        return trimmed.replaceAll("<[^>]+>", " ").replaceAll("\\s+", " ").trim();
    }

    private JsonNode postRow(String table, Map<String, Object> body) {
        try {
            JsonNode rows = web.post()
                    .uri(restBase() + table)
                    .header("apikey", serviceRoleOrAnon())
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + serviceRoleOrAnon())
                    .header("Prefer", "return=representation")
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(body)
                    .retrieve()
                    .bodyToMono(JsonNode.class)
                    .block();
            if (rows == null || !rows.isArray() || rows.isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "기사를 저장하지 못했습니다.");
            }
            return rows.get(0);
        } catch (WebClientResponseException e) {
            throw supabaseError("기사를 저장하지 못했습니다", e);
        }
    }

    private void patchRow(String table, String id, Map<String, Object> body) {
        URI uri = postgrestUri(UriComponentsBuilder
                .fromUriString(restBase() + table)
                .queryParam("id", "eq." + id));
        try {
            web.patch()
                    .uri(uri)
                    .header("apikey", serviceRoleOrAnon())
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + serviceRoleOrAnon())
                    .header("Prefer", "return=minimal")
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(body)
                    .retrieve()
                    .toBodilessEntity()
                    .block();
        } catch (WebClientResponseException e) {
            if (e.getStatusCode() == HttpStatus.NOT_FOUND) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "기사를 찾을 수 없습니다.");
            }
            throw supabaseError("기사를 수정하지 못했습니다", e);
        }
    }

    private void deleteRow(String table, String id) {
        URI uri = postgrestUri(UriComponentsBuilder
                .fromUriString(restBase() + table)
                .queryParam("id", "eq." + id));
        try {
            web.delete()
                    .uri(uri)
                    .header("apikey", serviceRoleOrAnon())
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + serviceRoleOrAnon())
                    .retrieve()
                    .toBodilessEntity()
                    .block();
        } catch (WebClientResponseException e) {
            throw supabaseError("기사를 삭제하지 못했습니다", e);
        }
    }

    private ResponseStatusException supabaseError(String message, WebClientResponseException e) {
        return new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                message + ": " + e.getStatusCode().value()
        );
    }

    private static String postgrestTextSearchOr(String query) {
        String pattern = "*" + escapePostgrestLike(query) + "*";
        String quoted = "\"" + pattern + "\"";
        return "(title.ilike." + quoted + ",description.ilike." + quoted + ",subheading.ilike." + quoted + ")";
    }

    private static String escapePostgrestLike(String raw) {
        return raw
                .replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_")
                .replace("*", "\\*")
                .replace("\"", "\\\"");
    }

}
