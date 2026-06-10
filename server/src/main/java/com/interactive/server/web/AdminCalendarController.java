package com.interactive.server.web;

import com.interactive.server.domain.CalendarEvent;
import com.interactive.server.repo.CalendarEventRepository;
import com.interactive.server.service.AdminGuard;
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
@RequestMapping("/api/admin/calendar-events")
public class AdminCalendarController {
    private final CalendarEventRepository repo;
    private final AdminGuard guard;

    public AdminCalendarController(CalendarEventRepository repo, AdminGuard guard) {
        this.repo = repo;
        this.guard = guard;
    }

    @GetMapping
    public List<CalendarEventResponse> list(@AuthenticationPrincipal Jwt jwt) {
        requireAdmin(jwt);
        return repo.findAllByOrderByEventDateAscTitleAsc().stream()
                .map(CalendarEventResponse::from)
                .toList();
    }

    @PostMapping
    public CalendarEventResponse create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody UpsertCalendarEventRequest req) {
        requireAdmin(jwt);
        CalendarEvent event = repo.save(new CalendarEvent(req.date(), req.title()));
        return CalendarEventResponse.from(event);
    }

    @PutMapping("/{id}")
    public CalendarEventResponse update(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID id,
            @Valid @RequestBody UpsertCalendarEventRequest req
    ) {
        requireAdmin(jwt);
        CalendarEvent event = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        event.setEventDate(req.date());
        event.setTitle(req.title());
        return CalendarEventResponse.from(repo.save(event));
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

    public record UpsertCalendarEventRequest(@NotBlank String date, @NotBlank String title) {}

    public record CalendarEventResponse(String id, String date, String title) {
        static CalendarEventResponse from(CalendarEvent event) {
            return new CalendarEventResponse(event.getId().toString(), event.getEventDate(), event.getTitle());
        }
    }
}
