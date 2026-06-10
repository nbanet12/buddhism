package com.interactive.server.service;

import com.interactive.server.domain.AdminPost;
import com.interactive.server.repo.AdminPostRepository;
import com.interactive.server.web.dto.BoardPostResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
public class BoardPostService {
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyy.MM.dd");

    private final AdminPostRepository repo;

    public BoardPostService(AdminPostRepository repo) {
        this.repo = repo;
    }

    public List<BoardPostResponse> list(String category) {
        return repo.findByCategoryOrderByPostNoDesc(category).stream()
                .map(BoardPostResponse::from)
                .toList();
    }

    public BoardPostResponse getByNo(String category, int postNo) {
        AdminPost post = repo.findByCategoryAndPostNo(category, postNo)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        return BoardPostResponse.from(post);
    }

    @Transactional
    public BoardPostResponse create(String category, BoardPostUpsert input, UUID authorUserId) {
        int nextNo = repo.maxPostNo(category) + 1;
        AdminPost post = new AdminPost(
                category,
                input.title(),
                input.body(),
                authorUserId,
                nextNo,
                defaultAuthor(input.author()),
                defaultDate(input.date()),
                input.views() != null ? input.views() : 0,
                Boolean.TRUE.equals(input.pinned())
        );
        return BoardPostResponse.from(repo.save(post));
    }

    @Transactional
    public BoardPostResponse update(UUID id, BoardPostUpsert input) {
        AdminPost post = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        post.setTitle(input.title());
        post.setBody(input.body());
        if (input.author() != null) post.setAuthorName(input.author());
        if (input.date() != null) post.setDisplayDate(input.date());
        if (input.views() != null) post.setViewCount(input.views());
        if (input.pinned() != null) post.setPinned(input.pinned());
        return BoardPostResponse.from(repo.save(post));
    }

    @Transactional
    public void delete(UUID id) {
        AdminPost post = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        String category = post.getCategory();
        repo.delete(post);
        renumber(category);
    }

    private void renumber(String category) {
        List<AdminPost> posts = new ArrayList<>(repo.findByCategoryOrderByPostNoDesc(category));
        posts.sort(Comparator.comparing(AdminPost::getPostNo, Comparator.nullsLast(Comparator.reverseOrder())));
        int n = posts.size();
        for (AdminPost p : posts) {
            p.setPostNo(n--);
        }
        repo.saveAll(posts);
    }

    private static String defaultAuthor(String author) {
        return author != null && !author.isBlank() ? author : "관리자";
    }

    private static String defaultDate(String date) {
        if (date != null && !date.isBlank()) return date;
        return LocalDate.now().format(DATE_FMT);
    }

    public record BoardPostUpsert(
            String title,
            String body,
            String author,
            String date,
            Integer views,
            Boolean pinned
    ) {}
}
