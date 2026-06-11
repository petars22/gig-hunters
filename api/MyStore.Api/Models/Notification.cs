namespace MyStore.Api.Models;

public enum NotificationType
{
    GigApplicationReceived = 1,
    GigApplicationUnderReview = 2,
    GigApplicationRejected = 3,
    GigApplicationHired = 4,
    GigMeetingScheduled = 5,
}

public class Notification
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid RecipientId { get; set; }
    public ApplicationUser? Recipient { get; set; }

    public Guid? ActorId { get; set; }
    public ApplicationUser? Actor { get; set; }

    public NotificationType Type { get; set; }

    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string? ActionUrl { get; set; }

    public Guid? GigId { get; set; }
    public Gig? Gig { get; set; }

    public Guid? GigApplicationId { get; set; }
    public GigApplication? GigApplication { get; set; }

    public bool IsRead { get; set; }
    public DateTime? ReadAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
