package com.interactive.server.web.dto;

import com.fasterxml.jackson.databind.JsonNode;

public final class JsonNodes {
    private JsonNodes() {}

    public static String text(JsonNode node, String field) {
        JsonNode v = node.get(field);
        return v == null || v.isNull() ? null : v.asText();
    }
}
