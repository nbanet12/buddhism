package com.interactive.server.repo;

import com.interactive.server.domain.CmsDocument;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CmsDocumentRepository extends JpaRepository<CmsDocument, String> {}
