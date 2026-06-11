namespace MyStore.Api.Models;

public class Subcategory
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid CategoryId { get; set; }
    public Category? Category { get; set; }

    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;

    public List<HunterSubcategory> HunterLinks { get; set; } = new();
}
