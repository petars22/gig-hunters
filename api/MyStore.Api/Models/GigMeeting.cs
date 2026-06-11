namespace MyStore.Api.Models;

public enum GigMeetingStatus
{
    Pending = 1,
    Accepted = 2,
    Declined = 3,
    Cancelled = 4,
}

public class GigMeeting
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid GigApplicationId { get; set; }
    public GigApplication? GigApplication { get; set; }

    public Guid GigId { get; set; }
    public Gig? Gig { get; set; }

    public Guid ProviderId { get; set; }
    public ApplicationUser? Provider { get; set; }

    public Guid HunterId { get; set; }
    public ApplicationUser? Hunter { get; set; }

    public DateTime ScheduledAt { get; set; }
    public string? Message { get; set; }
    public GigMeetingStatus Status { get; set; } = GigMeetingStatus.Pending;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}