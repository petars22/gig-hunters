using Microsoft.EntityFrameworkCore;

namespace MyStore.Api.Common;

/// <summary>
/// Reusable paging helpers usable by ANY endpoint/query.
/// Endpoint-specific filtering (e.g. by category) is applied before calling these.
/// </summary>
public static class QueryableExtensions
{
    /// <summary>
    /// Executes a count + page slice against the database and wraps it in a <see cref="PagedResult{T}"/>.
    /// </summary>
    public static async Task<PagedResult<T>> ToPagedResultAsync<T>(
        this IQueryable<T> query,
        PagedQuery paging,
        CancellationToken cancellationToken = default)
    {
        var totalCount = await query.CountAsync(cancellationToken);

        var items = await query
            .Skip((paging.Page - 1) * paging.PageSize)
            .Take(paging.PageSize)
            .ToListAsync(cancellationToken);

        return new PagedResult<T>(items, paging.Page, paging.PageSize, totalCount);
    }

    /// <summary>
    /// Applies ascending/descending ordering based on a resolved key selector.
    /// </summary>
    public static IQueryable<T> ApplySort<T, TKey>(
        this IQueryable<T> query,
        bool descending,
        System.Linq.Expressions.Expression<Func<T, TKey>> keySelector)
        => descending ? query.OrderByDescending(keySelector) : query.OrderBy(keySelector);
}
