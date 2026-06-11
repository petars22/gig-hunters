using MyStore.Api.Models;

namespace MyStore.Api.DTOs;

public record LoginRequest(string Email, string Password);

public record RegisterRequest(
    string Username,
    string Email,
    string Password,
    UserRole Role,
    string? Headline = null,
    string? Skills = null,
    List<Guid>? SubcategoryIds = null,
    string? CompanyName = null,
    string? Website = null
);

public record RefreshTokenRequest(string AccessToken, string RefreshToken);

public record AuthResponse(
    string AccessToken,
    string RefreshToken,
    UserRole Role,
    string Username
);
