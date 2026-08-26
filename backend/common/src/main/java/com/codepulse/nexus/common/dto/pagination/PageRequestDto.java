package com.codepulse.nexus.common.dto.pagination;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

public record PageRequestDto(
    int page,
    int size,
    String sortBy,
    String sortDirection
) {

    private static final int DEFAULT_PAGE = 0;
    private static final int DEFAULT_SIZE = 20;
    private static final int MAX_SIZE = 1000;

    public PageRequestDto {
        if (page < 0) page = DEFAULT_PAGE;
        if (size <= 0 || size > MAX_SIZE) size = DEFAULT_SIZE;
        if (sortBy == null || sortBy.isBlank()) sortBy = "createdAt";
        if (sortDirection == null || sortDirection.isBlank()) sortDirection = "desc";
    }

    public static PageRequestDto of(int page, int size) {
        return new PageRequestDto(page, size, "createdAt", "desc");
    }

    public static PageRequestDto of(int page, int size, String sortBy, String sortDirection) {
        return new PageRequestDto(page, size, sortBy, sortDirection);
    }

    public PageRequest toPageRequest() {
        Sort.Direction direction = Sort.Direction.fromString(sortDirection);
        return PageRequest.of(page, size, Sort.by(direction, sortBy));
    }

    public int getOffset() {
        return page * size;
    }
}
