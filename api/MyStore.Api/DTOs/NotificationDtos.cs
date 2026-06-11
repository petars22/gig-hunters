using MyStore.Api.Models;

namespace MyStore.Api.DTOs;

public record NotificationDto(
    Guid Id,
    NotificationType Type,
    string Title,
    string Message,
    string? ActionUrl,
    Guid? ActorId,
    string? ActorUsername,
    Guid? GigId,
    Guid? GigApplicationId,
    bool IsRead,
    DateTime? ReadAt,
    DateTime CreatedAt
);
