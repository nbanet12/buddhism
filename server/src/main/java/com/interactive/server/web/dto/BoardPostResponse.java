package com.interactive.server.web.dto;

import com.interactive.server.domain.AdminPost;

public record BoardPostResponse(
        String id,
        int no,
        String title,
        String author,
        String date,
        int views,
        String body,
        Boolean pinned
) {
    public static BoardPostResponse from(AdminPost post) {
        return new BoardPostResponse(
                post.getId().toString(),
                post.getPostNo() != null ? post.getPostNo() : 0,
                post.getTitle(),
                post.getAuthorName() != null ? post.getAuthorName() : "관리자",
                post.getDisplayDate() != null ? post.getDisplayDate() : "",
                post.getViewCount(),
                post.getBody(),
                post.isPinned() ? true : null
        );
    }
}
