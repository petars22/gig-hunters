using MyStore.Api.Models;

namespace MyStore.Api.DTOs;

public record CreateGigRequest(
    string Title,
    string Description,
    string Location,
    decimal? HourlyRate,
    bool IsRateNegotiable,
    DateTime? Deadline,
    Guid SubcategoryId
);

public record GigDto(
    Guid Id,
    string Title,
    string Description,
    string Location,
    decimal? HourlyRate,
    bool IsRateNegotiable,
    DateTime? Deadline,
    DateTime CreatedAt,
    Guid SubcategoryId,
    string SubcategoryName,
    string CategoryName,
    GigStatus Status,
    Guid? HiredHunterId,
    GigProviderDto? Provider
);

public record GigProviderDto(
    Guid Id,
    string Username,
    string Email,
    string? CompanyName,
    string? Website
);

public record MyGigApplicationDto(
    Guid Id,
    string Message,
    string? CvFileName,
    string? CvStoredPath,
    GigApplicationStatus Status,
    DateTime CreatedAt,
    GigDto Gig,
    IReadOnlyList<GigMeetingDto> Meetings
);

public record ApplicationHunterDto(
    Guid Id,
    string Username,
    string Email
);

public record ReceivedGigApplicationDto(
    Guid Id,
    string Message,
    string? CvFileName,
    string? CvStoredPath,
    GigApplicationStatus Status,
    DateTime CreatedAt,
    GigDto Gig,
    ApplicationHunterDto Hunter,
    IReadOnlyList<GigMeetingDto> Meetings
);

public record ScheduleMeetingRequest(
    DateTime ScheduledAt,
    string? Message = null
);

public record GigMeetingDto(
    Guid Id,
    Guid GigApplicationId,
    Guid GigId,
    DateTime ScheduledAt,
    string? Message,
    GigMeetingStatus Status,
    DateTime CreatedAt
);
