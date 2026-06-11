namespace MyStore.Api.Models;

public enum GigStatus
{
    Open = 1,
    Assigned = 2,
    InProgress = 3,
    Completed = 4,
    Cancelled = 5,
}

public class Gig
{
    public Guid Id { get; set; } = Guid.NewGuid();

    // Owner (Provider)
    public Guid ProviderId { get; set; }
    public ApplicationUser? Provider { get; set; }

    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;

    public decimal? HourlyRate { get; set; }
    public bool IsRateNegotiable { get; set; }
    public DateTime? Deadline { get; set; }
    public GigStatus Status { get; set; } = GigStatus.Open;
    public Guid? HiredHunterId { get; set; }
    public ApplicationUser? HiredHunter { get; set; }

    // Categorization
    public Guid SubcategoryId { get; set; }
    public Subcategory? Subcategory { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
