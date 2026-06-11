using MyStore.Api.Models;

namespace MyStore.Api.DTOs;

public record ProfileSubcategoryDto(
    Guid Id,
    string Name,
    string Slug,
    Guid CategoryId,
    string CategoryName
);

public record HunterProfileDto(
    Guid Id,
    string Headline,
    string Skills,
    DateTime CreatedAt,
    IReadOnlyList<ProfileSubcategoryDto> Subcategories
);

public record ProviderProfileDto(
    Guid Id,
    string CompanyName,
    string? Website,
    DateTime CreatedAt
);

public record MyProfileDto(
    Guid Id,
    string Username,
    string Email,
    UserRole Role,
    DateTime CreatedAt,
    HunterProfileDto? HunterProfile,
    ProviderProfileDto? ProviderProfile
);

public record PublicProfileDto(
    Guid Id,
    string Username,
    string Email,
    UserRole Role,
    DateTime CreatedAt,
    HunterProfileDto? HunterProfile,
    ProviderProfileDto? ProviderProfile
);