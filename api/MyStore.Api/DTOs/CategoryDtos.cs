namespace MyStore.Api.DTOs;

public record SubcategoryDto(Guid Id, string Name, string Slug);

public record CategoryDto(Guid Id, string Name, string Slug, IReadOnlyList<SubcategoryDto> Subcategories);
