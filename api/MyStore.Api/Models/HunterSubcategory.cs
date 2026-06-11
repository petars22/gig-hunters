namespace MyStore.Api.Models;

public class HunterSubcategory
{
    public Guid HunterProfileId { get; set; }
    public HunterProfile? HunterProfile { get; set; }

    public Guid SubcategoryId { get; set; }
    public Subcategory? Subcategory { get; set; }
}
