using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyStore.Api.Data;
using MyStore.Api.DTOs;

namespace MyStore.Api.Controllers;

[ApiController]
[Route("api/profile")]
[Authorize]
public class ProfileController : ControllerBase
{
    private readonly AppDbContext _db;

    public ProfileController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("me")]
    public async Task<IActionResult> GetMe()
    {
        var sub = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(sub, out var userId)) return Unauthorized();

        var user = await _db.ApplicationUsers
            .Include(u => u.HunterProfile!)
                .ThenInclude(p => p.Subcategories)
                    .ThenInclude(link => link.Subcategory!)
                        .ThenInclude(s => s.Category)
            .Include(u => u.ProviderProfile)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user is null) return NotFound(new { message = "Profile not found" });

        HunterProfileDto? hunterProfile = null;
        if (user.HunterProfile is not null)
        {
            hunterProfile = new HunterProfileDto(
                user.HunterProfile.Id,
                user.HunterProfile.Headline,
                user.HunterProfile.Skills,
                user.HunterProfile.CreatedAt,
                user.HunterProfile.Subcategories
                    .Where(link => link.Subcategory is not null)
                    .OrderBy(link => link.Subcategory!.Category!.Name)
                    .ThenBy(link => link.Subcategory!.Name)
                    .Select(link => new ProfileSubcategoryDto(
                        link.Subcategory!.Id,
                        link.Subcategory.Name,
                        link.Subcategory.Slug,
                        link.Subcategory.CategoryId,
                        link.Subcategory.Category?.Name ?? string.Empty
                    ))
                    .ToList()
            );
        }

        ProviderProfileDto? providerProfile = null;
        if (user.ProviderProfile is not null)
        {
            providerProfile = new ProviderProfileDto(
                user.ProviderProfile.Id,
                user.ProviderProfile.CompanyName,
                user.ProviderProfile.Website,
                user.ProviderProfile.CreatedAt
            );
        }

        return Ok(new MyProfileDto(
            user.Id,
            user.Username,
            user.Email,
            user.Role,
            user.CreatedAt,
            hunterProfile,
            providerProfile
        ));
    }

    // GET /api/profile/{userId} — public profile of any user (e.g. an applicant a provider received)
    [HttpGet("{userId:guid}")]
    public async Task<IActionResult> GetPublic(Guid userId)
    {
        var user = await _db.ApplicationUsers
            .Include(u => u.HunterProfile!)
                .ThenInclude(p => p.Subcategories)
                    .ThenInclude(link => link.Subcategory!)
                        .ThenInclude(s => s.Category)
            .Include(u => u.ProviderProfile)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user is null) return NotFound(new { message = "Profile not found" });

        HunterProfileDto? hunterProfile = null;
        if (user.HunterProfile is not null)
        {
            hunterProfile = new HunterProfileDto(
                user.HunterProfile.Id,
                user.HunterProfile.Headline,
                user.HunterProfile.Skills,
                user.HunterProfile.CreatedAt,
                user.HunterProfile.Subcategories
                    .Where(link => link.Subcategory is not null)
                    .OrderBy(link => link.Subcategory!.Category!.Name)
                    .ThenBy(link => link.Subcategory!.Name)
                    .Select(link => new ProfileSubcategoryDto(
                        link.Subcategory!.Id,
                        link.Subcategory.Name,
                        link.Subcategory.Slug,
                        link.Subcategory.CategoryId,
                        link.Subcategory.Category?.Name ?? string.Empty
                    ))
                    .ToList()
            );
        }

        ProviderProfileDto? providerProfile = null;
        if (user.ProviderProfile is not null)
        {
            providerProfile = new ProviderProfileDto(
                user.ProviderProfile.Id,
                user.ProviderProfile.CompanyName,
                user.ProviderProfile.Website,
                user.ProviderProfile.CreatedAt
            );
        }

        return Ok(new PublicProfileDto(
            user.Id,
            user.Username,
            user.Email,
            user.Role,
            user.CreatedAt,
            hunterProfile,
            providerProfile
        ));
    }
}