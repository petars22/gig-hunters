namespace MyStore.Api.Models;

public class HunterProfile
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public ApplicationUser? User { get; set; }

    public string Headline { get; set; } = string.Empty;
    public string Skills { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<HunterSubcategory> Subcategories { get; set; } = new();
}
