namespace MyStore.Api.Models;

public enum GigApplicationStatus
{
    Pending = 1,
    UnderReview = 2,
    Accepted = 3,
    Rejected = 4,
    Withdrawn = 5,
}

public class GigApplication
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid GigId { get; set; }
    public Gig? Gig { get; set; }

    // Applicant (Hunter)
    public Guid HunterId { get; set; }
    public ApplicationUser? Hunter { get; set; }

    public string Message { get; set; } = string.Empty;
    public GigApplicationStatus Status { get; set; } = GigApplicationStatus.Pending;

    // Stored CV file (optional)
    public string? CvFileName { get; set; }
    public string? CvStoredPath { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<GigMeeting> Meetings { get; set; } = new();
}
