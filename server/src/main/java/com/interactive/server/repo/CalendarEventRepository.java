package com.interactive.server.repo;

import com.interactive.server.domain.CalendarEvent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface CalendarEventRepository extends JpaRepository<CalendarEvent, UUID> {
    List<CalendarEvent> findAllByOrderByEventDateAscTitleAsc();
}
