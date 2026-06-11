namespace MyStore.Api.Common;

/// <summary>
/// Reusable base for any endpoint that needs paging, free-text search and sorting.
/// Derive from this to add endpoint-specific filters (see <c>GigQueryParameters</c>).
/// </summary>
public class PagedQuery
{
    public const int MaxPageSize = 100;

    private int _page = 1;
    private int _pageSize = 20;

    /// <summary>1-based page number. Clamped to a minimum of 1.</summary>
    public int Page
    {
        get => _page;
        set => _page = value < 1 ? 1 : value;
    }

    /// <summary>Items per page. Clamped to the 1..<see cref="MaxPageSize"/> range.</summary>
    public int PageSize
    {
        get => _pageSize;
        set => _pageSize = value < 1 ? 1 : value > MaxPageSize ? MaxPageSize : value;
    }

    /// <summary>Optional free-text search term.</summary>
    public string? Search { get; set; }

    /// <summary>Optional sort key understood by the target endpoint.</summary>
    public string? SortBy { get; set; }

    /// <summary>When true, sort in descending order.</summary>
    public bool SortDescending { get; set; }
}
