package com.interactive.server.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.interactive.server.domain.CalendarEvent;
import com.interactive.server.domain.MemberOrganization;
import com.interactive.server.repo.CalendarEventRepository;
import com.interactive.server.repo.MemberOrganizationRepository;
import com.interactive.server.service.BoardPostService;
import com.interactive.server.service.CmsDocumentService;
import com.interactive.server.service.LeadershipService;
import com.interactive.server.service.LeadershipService.LeadershipPayload;
import com.interactive.server.service.ScrapedNewsService;
import com.interactive.server.web.dto.ScrapedNewsDetailResponse;
import com.interactive.server.web.dto.ScrapedNewsListResponse;
import com.interactive.server.web.AdminCalendarController.CalendarEventResponse;
import com.interactive.server.web.dto.BoardPostResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/public")
public class PublicController {
    private final MemberOrganizationRepository memberOrganizations;
    private final BoardPostService boardPosts;
    private final CalendarEventRepository calendarEvents;
    private final CmsDocumentService cmsDocuments;
    private final ScrapedNewsService scrapedNews;
    private final LeadershipService leadership;

    public PublicController(
            MemberOrganizationRepository memberOrganizations,
            BoardPostService boardPosts,
            CalendarEventRepository calendarEvents,
            CmsDocumentService cmsDocuments,
            ScrapedNewsService scrapedNews,
            LeadershipService leadership
    ) {
        this.memberOrganizations = memberOrganizations;
        this.boardPosts = boardPosts;
        this.calendarEvents = calendarEvents;
        this.cmsDocuments = cmsDocuments;
        this.scrapedNews = scrapedNews;
        this.leadership = leadership;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
                "ok", true,
                "ts", Instant.now().toString()
        );
    }

    @GetMapping("/member-organizations")
    public List<MemberOrganizationResponse> memberOrganizations() {
        return memberOrganizations.findAllByOrderByOrgNoAsc().stream()
                .map(MemberOrganizationResponse::from)
                .toList();
    }

    @GetMapping("/news-posts")
    public List<BoardPostResponse> newsPosts() {
        return boardPosts.list("news");
    }

    @GetMapping("/news-posts/{no}")
    public BoardPostResponse newsPost(@PathVariable int no) {
        return boardPosts.getByNo("news", no);
    }

    @GetMapping("/administration-posts")
    public List<BoardPostResponse> administrationPosts() {
        return boardPosts.list("administration");
    }

    @GetMapping("/administration-posts/{no}")
    public BoardPostResponse administrationPost(@PathVariable int no) {
        return boardPosts.getByNo("administration", no);
    }

    @GetMapping("/calendar-events")
    public List<CalendarEventResponse> calendarEvents() {
        return calendarEvents.findAllByOrderByEventDateAscTitleAsc().stream()
                .map(CalendarEventResponse::from)
                .toList();
    }

    @GetMapping("/foundation")
    public JsonNode foundation() {
        return cmsDocuments.getJson(CmsDocumentService.KEY_FOUNDATION);
    }

    @GetMapping("/sponsors")
    public JsonNode sponsors() {
        return cmsDocuments.getJson(CmsDocumentService.KEY_SPONSORS);
    }

    @GetMapping("/training")
    public JsonNode training() {
        return cmsDocuments.getJson(CmsDocumentService.KEY_TRAINING);
    }

    @GetMapping("/site-images")
    public JsonNode siteImages() {
        return cmsDocuments.getJson(CmsDocumentService.KEY_SITE_IMAGES);
    }

    @GetMapping("/footer")
    public JsonNode footer() {
        return cmsDocuments.getJson(CmsDocumentService.KEY_FOOTER);
    }

    @GetMapping("/leadership")
    public LeadershipPayload leadership() {
        return leadership.getPayload();
    }

    @GetMapping("/scraped-news")
    public ScrapedNewsListResponse listScrapedNews(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String q
    ) {
        return scrapedNews.list(page, size, resolveSearchQuery(search, q));
    }

    @GetMapping("/scraped-news/{displayNo}")
    public ScrapedNewsDetailResponse getScrapedNewsArticle(@PathVariable int displayNo) {
        return scrapedNews.getByDisplayNo(displayNo);
    }

    public record MemberOrganizationResponse(
            String id,
            int orgNo,
            String branch,
            String name,
            String representative,
            String address,
            String dharmaName,
            String legalName,
            String title,
            String phone,
            String activities
    ) {
        static MemberOrganizationResponse from(MemberOrganization org) {
            return new MemberOrganizationResponse(
                    org.getId().toString(),
                    org.getOrgNo(),
                    org.getBranch(),
                    org.getName(),
                    org.getRepresentative(),
                    org.getAddress(),
                    org.getDharmaName(),
                    org.getLegalName(),
                    org.getTitle(),
                    org.getPhone(),
                    org.getActivities()
            );
        }
    }

    private static String resolveSearchQuery(String search, String legacyQ) {
        if (search != null && !search.isBlank()) {
            return search.trim();
        }
        if (legacyQ != null && !legacyQ.isBlank()) {
            return legacyQ.trim();
        }
        return null;
    }
}
