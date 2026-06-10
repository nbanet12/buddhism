package com.interactive.server.service;

import com.interactive.server.domain.AdminPost;
import com.interactive.server.domain.CalendarEvent;
import com.interactive.server.repo.AdminPostRepository;
import com.interactive.server.repo.CalendarEventRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CmsBootstrapService {
    private static final Logger log = LoggerFactory.getLogger(CmsBootstrapService.class);

    private final AdminPostRepository posts;
    private final CalendarEventRepository calendar;
    private final CmsDocumentService documents;

    public CmsBootstrapService(
            AdminPostRepository posts,
            CalendarEventRepository calendar,
            CmsDocumentService documents
    ) {
        this.posts = posts;
        this.calendar = calendar;
        this.documents = documents;
    }

    private static final String LAUNCH_NEWS_TITLE = "대한불교종단총연합회 공식 홈페이지 개설 안내";
    private static final String LAUNCH_NEWS_BODY = """
            사단법인 대한불교종단총연합회 공식 홈페이지가 새롭게 개설되었습니다.

            본 홈페이지를 통해 연합회 소개, 조직 및 회원단체 현황, 교육·수련, 뉴스, 민원 접수, 후원 안내 등 주요 정보를 한곳에서 확인하실 수 있습니다.

            회원 종단과 방문자 여러분의 많은 관심과 이용을 부탁드립니다.

            대한불교종단총연합회 사무국""";
    private static final String LAUNCH_NEWS_DATE = "2026.06.10";

    @Transactional
    public void runIfNeeded() {
        seedDocuments();
        backfillPostNumbers();
        migrateNewsAndCalendar();
        seedPosts("administration", new String[][]{
                {"종무 행정 게시판 운영 안내", "연합회 사무국에서는 회의록·공문·업무 안내 자료를 전자 게시판을 통해 배포합니다."},
                {"회의 자료 제출 기한 안내", "기한이 있는 서식은 마감일 전 제출을 권장합니다."}
        });
    }

    private void backfillPostNumbers() {
        for (String category : new String[]{"news", "administration"}) {
            var rows = posts.findByCategoryOrderByPostNoDesc(category);
            if (rows.stream().noneMatch(p -> p.getPostNo() == null)) continue;
            int n = rows.size();
            for (AdminPost post : rows) {
                if (post.getPostNo() == null) {
                    post.setPostNo(n--);
                    if (post.getAuthorName() == null) post.setAuthorName("관리자");
                    if (post.getDisplayDate() == null) post.setDisplayDate("2026.05.01");
                }
            }
            posts.saveAll(rows);
            log.info("Backfilled post_no for {} {}", category, rows.size());
        }
    }

    private void seedDocuments() {
        documents.getJson(CmsDocumentService.KEY_FOUNDATION);
        documents.getJson(CmsDocumentService.KEY_SPONSORS);
        migrateTrainingIfNeeded();
    }

    private void migrateTrainingIfNeeded() {
        var current = documents.getJson(CmsDocumentService.KEY_TRAINING);
        int version = current.has("version") ? current.get("version").asInt() : 1;
        if (version >= 2) return;
        documents.replaceFromDefaults(CmsDocumentService.KEY_TRAINING);
        log.info("Migrated CMS training document to version 2");
    }

    private void migrateNewsAndCalendar() {
        if (calendar.count() > 0) {
            calendar.deleteAll();
            log.info("Cleared all calendar events");
        }

        var existing = posts.findByCategoryOrderByPostNoDesc("news");
        boolean launchOnly = existing.size() == 1
                && LAUNCH_NEWS_TITLE.equals(existing.get(0).getTitle());
        if (launchOnly) return;

        if (!existing.isEmpty()) {
            posts.deleteAll(existing);
            log.info("Reset {} news posts for launch notice", existing.size());
        }

        posts.save(new AdminPost(
                "news",
                LAUNCH_NEWS_TITLE,
                LAUNCH_NEWS_BODY,
                null,
                1,
                "관리자",
                LAUNCH_NEWS_DATE,
                0,
                false
        ));
        log.info("Seeded launch news post");
    }

    private void seedPosts(String category, String[][] rows) {
        if (posts.maxPostNo(category) > 0) return;
        int no = rows.length;
        for (String[] row : rows) {
            posts.save(new AdminPost(
                    category,
                    row[0],
                    row[1],
                    null,
                    no--,
                    "관리자",
                    "2026.05.01",
                    0,
                    false
            ));
        }
        log.info("Seeded {} {} posts", rows.length, category);
    }
}
