using MyStore.Api.Common;

namespace MyStore.Api.DTOs;

/// <summary>
/// Gig list filters. Inherits paging/search/sort from <see cref="PagedQuery"/>
/// and adds gig-specific filters. Bind from query string: ?page=1&pageSize=12&categorySlug=it
/// </summary>
public class GigQueryParameters : PagedQuery
{
    /// <summary>Filter by category slug (e.g. "it").</summary>
    public string? CategorySlug { get; set; }

    /// <summary>Filter by category name (e.g. "Information Technology").</summary>
    public string? CategoryName { get; set; }

    /// <summary>Filter by a specific subcategory.</summary>
    public Guid? SubcategoryId { get; set; }

    /// <summary>Filter by gig status (e.g. "Open").</summary>
    public string? Status { get; set; }

    /// <summary>Minimum hourly rate.</summary>
    public decimal? MinHourlyRate { get; set; }

    /// <summary>Maximum hourly rate.</summary>
    public decimal? MaxHourlyRate { get; set; }
}
