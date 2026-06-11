using Microsoft.EntityFrameworkCore;
using MyStore.Api.Data;
using MyStore.Api.DTOs;
using MyStore.Api.Models;

namespace MyStore.Api.Services;

public enum RegisterError
{
    Conflict,
    InvalidRole,
    MissingHunterFields,
    MissingProviderFields,
}

public record RegisterResult(ApplicationUser? User, RegisterError? Error);

public interface IAuthService
{
    Task<AuthResponse?> LoginAsync(LoginRequest request);
    Task<AuthResponse?> AdminLoginAsync(LoginRequest request);
    Task<AuthResponse?> RefreshAsync(RefreshTokenRequest request);
    Task<AuthResponse?> RefreshByTokenAsync(string refreshToken);
    Task<RegisterResult> RegisterAsync(RegisterRequest request);
}

public class AuthService : IAuthService
{
    private readonly AppDbContext _db;
    private readonly ITokenService _tokens;

    public AuthService(AppDbContext db, ITokenService tokens)
    {
        _db = db;
        _tokens = tokens;
    }

    public async Task<RegisterResult> RegisterAsync(RegisterRequest request)
    {
        if (request.Role != UserRole.Hunter && request.Role != UserRole.Provider)
            return new RegisterResult(null, RegisterError.InvalidRole);

        if (request.Role == UserRole.Hunter &&
            (string.IsNullOrWhiteSpace(request.Headline) || string.IsNullOrWhiteSpace(request.Skills)))
        {
            return new RegisterResult(null, RegisterError.MissingHunterFields);
        }

        if (request.Role == UserRole.Provider && string.IsNullOrWhiteSpace(request.CompanyName))
        {
            return new RegisterResult(null, RegisterError.MissingProviderFields);
        }

        var exists = await _db.ApplicationUsers.AnyAsync(u =>
            u.Username == request.Username || u.Email == request.Email);
        if (exists) return new RegisterResult(null, RegisterError.Conflict);

        var user = new ApplicationUser
        {
            Username = request.Username.Trim(),
            Email = request.Email.Trim(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Role = request.Role,
        };

        _db.ApplicationUsers.Add(user);

        if (request.Role == UserRole.Hunter)
        {
            var hunter = new HunterProfile
            {
                UserId = user.Id,
                Headline = request.Headline!.Trim(),
                Skills = request.Skills!.Trim(),
            };
            _db.HunterProfiles.Add(hunter);

            if (request.SubcategoryIds is { Count: > 0 })
            {
                var validIds = await _db.Subcategories
                    .Where(s => request.SubcategoryIds.Contains(s.Id))
                    .Select(s => s.Id)
                    .ToListAsync();

                foreach (var subId in validIds.Distinct())
                {
                    _db.HunterSubcategories.Add(new HunterSubcategory
                    {
                        HunterProfileId = hunter.Id,
                        SubcategoryId = subId,
                    });
                }
            }
        }
        else
        {
            _db.ProviderProfiles.Add(new ProviderProfile
            {
                UserId = user.Id,
                CompanyName = request.CompanyName!.Trim(),
                Website = string.IsNullOrWhiteSpace(request.Website) ? null : request.Website!.Trim(),
            });
        }

        await _db.SaveChangesAsync();
        return new RegisterResult(user, null);
    }

    public async Task<AuthResponse?> LoginAsync(LoginRequest request)
    {
        var user = await _db.ApplicationUsers.FirstOrDefaultAsync(u =>
            u.Email == request.Email &&
            (u.Role == UserRole.Hunter || u.Role == UserRole.Provider));

        if (user is null) return null;
        if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash)) return null;

        return await IssueTokensAsync(user);
    }

    public async Task<AuthResponse?> AdminLoginAsync(LoginRequest request)
    {
        var user = await _db.ApplicationUsers.FirstOrDefaultAsync(u =>
            u.Email == request.Email && u.Role == UserRole.Admin);

        if (user is null) return null;
        if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash)) return null;

        return await IssueTokensAsync(user);
    }

    public async Task<AuthResponse?> RefreshAsync(RefreshTokenRequest request)
    {
        var principal = _tokens.GetPrincipalFromExpiredToken(request.AccessToken);
        if (principal is null) return null;

        var sub = principal.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(sub, out var userId)) return null;

        var stored = await _db.RefreshTokens
            .Include(rt => rt.User)
            .FirstOrDefaultAsync(rt => rt.Token == request.RefreshToken && rt.UserId == userId);

        if (stored is null || !stored.IsActive || stored.User is null) return null;

        stored.RevokedAt = DateTime.UtcNow;

        var response = await IssueTokensAsync(stored.User);
        return response;
    }

    public async Task<AuthResponse?> RefreshByTokenAsync(string refreshToken)
    {
        if (string.IsNullOrWhiteSpace(refreshToken)) return null;

        var stored = await _db.RefreshTokens
            .Include(rt => rt.User)
            .FirstOrDefaultAsync(rt => rt.Token == refreshToken);

        // Unknown token — nothing to do.
        if (stored is null || stored.User is null) return null;

        // Explicitly revoked (logout) or expired → reject. The client must log in
        // again. We do NOT rotate the refresh token here: a single refresh token
        // is shared across all of the user's browser tabs, and each tab keeps its
        // own short-lived access token in memory. Rotating would invalidate the
        // token for every other tab. Keeping it stable lets every tab mint its own
        // access token from the same refresh token — the standard multi-tab SPA flow.
        if (!stored.IsActive) return null;

        // Issue a fresh access token only; the refresh token stays the same.
        var access = _tokens.CreateAccessToken(stored.User);
        return new AuthResponse(
            access,
            stored.Token,
            stored.User.Role,
            stored.User.Username);
    }

    private async Task<AuthResponse> IssueTokensAsync(ApplicationUser user)
    {
        var access = _tokens.CreateAccessToken(user);
        var refresh = _tokens.CreateRefreshToken();

        _db.RefreshTokens.Add(new RefreshToken
        {
            Token = refresh,
            UserId = user.Id,
            ExpiresAt = _tokens.GetRefreshTokenExpiry(),
        });
        await _db.SaveChangesAsync();

        return new AuthResponse(access, refresh, user.Role, user.Username);
    }
}
