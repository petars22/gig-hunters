using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyStore.Api.Common;
using MyStore.Api.Data;
using MyStore.Api.DTOs;
using MyStore.Api.Models;

namespace MyStore.Api.Controllers;

[ApiController]
[Route("api/gigs")]
[Authorize]
public class GigsController : ControllerBase
{
    private readonly AppDbContext _db;

    public GigsController(AppDbContext db)
    {
        _db = db;
    }

    private Guid? GetUserId()
    {
        var sub = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.TryParse(sub, out var id) ? id : null;
    }

    private static GigDto ToDto(Gig g) => new(
        g.Id,
        g.Title,
        g.Description,
        g.Location,
        g.HourlyRate,
        g.IsRateNegotiable,
        g.Deadline,
        g.CreatedAt,
        g.SubcategoryId,
        g.Subcategory?.Name ?? string.Empty,
        g.Subcategory?.Category?.Name ?? string.Empty,
        g.Status,
        g.HiredHunterId,
        g.Provider is null
            ? null
            : new GigProviderDto(
                g.Provider.Id,
                g.Provider.Username,
                g.Provider.Email,
                g.Provider.ProviderProfile?.CompanyName,
                g.Provider.ProviderProfile?.Website
            )
    );

    private static GigMeetingDto ToDto(GigMeeting meeting) => new(
        meeting.Id,
        meeting.GigApplicationId,
        meeting.GigId,
        meeting.ScheduledAt,
        meeting.Message,
        meeting.Status,
        meeting.CreatedAt
    );

    private static ReceivedGigApplicationDto ToReceivedDto(GigApplication application) => new(
        application.Id,
        application.Message,
        application.CvFileName,
        application.CvStoredPath,
        application.Status,
        application.CreatedAt,
        ToDto(application.Gig!),
        new ApplicationHunterDto(
            application.Hunter!.Id,
            application.Hunter.Username,
            application.Hunter.Email
        ),
        application.Meetings.OrderByDescending(m => m.CreatedAt).Select(ToDto).ToList()
    );

    private static MyGigApplicationDto ToMyApplicationDto(GigApplication application) => new(
        application.Id,
        application.Message,
        application.CvFileName,
        application.CvStoredPath,
        application.Status,
        application.CreatedAt,
        ToDto(application.Gig!),
        application.Meetings.OrderByDescending(m => m.CreatedAt).Select(ToDto).ToList()
    );

    // GET /api/gigs — browse gigs with server-side filtering, sorting and paging.
    // Example: /api/gigs?page=1&pageSize=12&categorySlug=it&search=react&sortBy=rate&sortDescending=true
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] GigQueryParameters query)
    {
        var gigs = _db.Gigs
            .Include(g => g.Subcategory!)
                .ThenInclude(s => s.Category)
            .Include(g => g.Provider!)
                .ThenInclude(p => p.ProviderProfile)
            .AsQueryable();

        gigs = ApplyGigFilters(gigs, query);
        gigs = ApplyGigSort(gigs, query);

        var page = await gigs.ToPagedResultAsync(query);

        return Ok(page.Map(ToDto));
    }

    private static IQueryable<Gig> ApplyGigFilters(IQueryable<Gig> gigs, GigQueryParameters query)
    {
        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim();
            gigs = gigs.Where(g =>
                EF.Functions.ILike(g.Title, $"%{term}%") ||
                EF.Functions.ILike(g.Description, $"%{term}%") ||
                EF.Functions.ILike(g.Location, $"%{term}%") ||
                EF.Functions.ILike(g.Subcategory!.Name, $"%{term}%"));
        }

        if (!string.IsNullOrWhiteSpace(query.CategorySlug))
        {
            var slug = query.CategorySlug.Trim();
            gigs = gigs.Where(g => g.Subcategory!.Category!.Slug == slug);
        }

        if (!string.IsNullOrWhiteSpace(query.CategoryName))
        {
            var name = query.CategoryName.Trim();
            gigs = gigs.Where(g => g.Subcategory!.Category!.Name == name);
        }

        if (query.SubcategoryId is { } subcategoryId)
            gigs = gigs.Where(g => g.SubcategoryId == subcategoryId);

        if (!string.IsNullOrWhiteSpace(query.Status) &&
            Enum.TryParse<GigStatus>(query.Status, ignoreCase: true, out var status))
        {
            gigs = gigs.Where(g => g.Status == status);
        }

        if (query.MinHourlyRate is { } min)
            gigs = gigs.Where(g => g.HourlyRate >= min);

        if (query.MaxHourlyRate is { } max)
            gigs = gigs.Where(g => g.HourlyRate <= max);

        return gigs;
    }

    private static IQueryable<Gig> ApplyGigSort(IQueryable<Gig> gigs, GigQueryParameters query)
        => query.SortBy?.Trim().ToLowerInvariant() switch
        {
            "rate" => gigs.ApplySort(query.SortDescending, g => g.HourlyRate),
            "deadline" => gigs.ApplySort(query.SortDescending, g => g.Deadline),
            "title" => gigs.ApplySort(query.SortDescending, g => g.Title),
            "createdat" => gigs.ApplySort(query.SortDescending, g => g.CreatedAt),
            // Default: newest first.
            _ => gigs.OrderByDescending(g => g.CreatedAt),
        };

    // GET /api/gigs/{id} — gig profile/details
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var gig = await _db.Gigs
            .Where(g => g.Id == id)
            .Include(g => g.Subcategory!)
                .ThenInclude(s => s.Category)
            .Include(g => g.Provider!)
                .ThenInclude(p => p.ProviderProfile)
            .FirstOrDefaultAsync();

        if (gig is null) return NotFound(new { message = "Gig not found" });

        return Ok(ToDto(gig));
    }

    // GET /api/gigs/mine — gigs owned by the authenticated provider
    [HttpGet("mine")]
    [Authorize(Roles = "Provider")]
    public async Task<IActionResult> GetMine([FromQuery] GigQueryParameters query)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var gigs = _db.Gigs
            .Where(g => g.ProviderId == userId)
            .Include(g => g.Subcategory!)
                .ThenInclude(s => s.Category)
            .Include(g => g.Provider!)
                .ThenInclude(p => p.ProviderProfile)
            .AsQueryable();

        gigs = ApplyGigFilters(gigs, query);
        gigs = ApplyGigSort(gigs, query);

        var page = await gigs.ToPagedResultAsync(query);

        return Ok(page.Map(ToDto));
    }

    // POST /api/gigs — create a gig (Provider only)
    [HttpPost]
    [Authorize(Roles = "Provider")]
    public async Task<IActionResult> Create([FromBody] CreateGigRequest request)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        if (string.IsNullOrWhiteSpace(request.Title) ||
            string.IsNullOrWhiteSpace(request.Description) ||
            string.IsNullOrWhiteSpace(request.Location))
        {
            return BadRequest(new { message = "Title, description and location are required" });
        }

        if (!request.IsRateNegotiable)
        {
            if (request.HourlyRate is null || request.HourlyRate <= 0)
                return BadRequest(new { message = "Hourly rate must be greater than zero, or mark it as negotiable" });
        }

        if (request.Deadline is { } deadline && deadline <= DateTime.UtcNow)
            return BadRequest(new { message = "Deadline must be in the future" });

        var subcategoryExists = await _db.Subcategories.AnyAsync(s => s.Id == request.SubcategoryId);
        if (!subcategoryExists)
            return BadRequest(new { message = "Invalid subcategory" });

        var gig = new Gig
        {
            ProviderId = userId.Value,
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            Location = request.Location.Trim(),
            HourlyRate = request.IsRateNegotiable ? null : request.HourlyRate,
            IsRateNegotiable = request.IsRateNegotiable,
            Deadline = request.Deadline is { } d
                ? DateTime.SpecifyKind(d, DateTimeKind.Utc)
                : null,
            SubcategoryId = request.SubcategoryId,
        };

        _db.Gigs.Add(gig);
        await _db.SaveChangesAsync();

        var created = await _db.Gigs
            .Where(g => g.Id == gig.Id)
            .Include(g => g.Subcategory!)
                .ThenInclude(s => s.Category)
            .Include(g => g.Provider!)
                .ThenInclude(p => p.ProviderProfile)
            .FirstAsync();

        return CreatedAtAction(nameof(GetMine), null, ToDto(created));
    }

    // POST /api/gigs/{id}/complete — mark an assigned/in-progress gig as successfully completed
    [HttpPost("{id:guid}/complete")]
    [Authorize(Roles = "Provider")]
    public async Task<IActionResult> Complete(Guid id)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var gig = await _db.Gigs
            .Where(g => g.Id == id)
            .Include(g => g.Subcategory!)
                .ThenInclude(s => s.Category)
            .Include(g => g.Provider!)
                .ThenInclude(p => p.ProviderProfile)
            .FirstOrDefaultAsync();

        if (gig is null) return NotFound(new { message = "Gig not found" });
        if (gig.ProviderId != userId) return Forbid();

        if (gig.Status is GigStatus.Completed)
            return Conflict(new { message = "This gig is already completed" });

        if (gig.Status is GigStatus.Cancelled)
            return Conflict(new { message = "Cancelled gigs cannot be completed" });

        if (gig.Status is GigStatus.Open)
            return Conflict(new { message = "Only assigned or in-progress gigs can be completed" });

        gig.Status = GigStatus.Completed;
        await _db.SaveChangesAsync();

        return Ok(ToDto(gig));
    }

    // GET /api/gigs/applications/mine — gigs the authenticated hunter applied to
    [HttpGet("applications/mine")]
    [Authorize(Roles = "Hunter")]
    public async Task<IActionResult> GetMyApplications()
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var applications = await _db.GigApplications
            .Where(a => a.HunterId == userId)
            .Include(a => a.Gig!)
                .ThenInclude(g => g.Subcategory!)
                    .ThenInclude(s => s.Category)
            .Include(a => a.Meetings)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();

        return Ok(applications.Select(ToMyApplicationDto));
    }

    // GET /api/gigs/applications/{applicationId} — application detail for the hunter who applied
    [HttpGet("applications/{applicationId:guid}")]
    [Authorize(Roles = "Hunter")]
    public async Task<IActionResult> GetMyApplication(Guid applicationId)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var application = await _db.GigApplications
            .Where(a => a.Id == applicationId && a.HunterId == userId)
            .Include(a => a.Gig!)
                .ThenInclude(g => g.Subcategory!)
                    .ThenInclude(s => s.Category)
            .Include(a => a.Meetings)
            .FirstOrDefaultAsync();

        if (application is null) return NotFound(new { message = "Application not found" });

        return Ok(ToMyApplicationDto(application));
    }

    // GET /api/gigs/applications/received — applications for the provider's gigs
    [HttpGet("applications/received")]
    [Authorize(Roles = "Provider")]
    public async Task<IActionResult> GetReceivedApplications()
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var applications = await _db.GigApplications
            .Where(a => a.Gig!.ProviderId == userId)
            .Include(a => a.Hunter)
            .Include(a => a.Gig!)
                .ThenInclude(g => g.Subcategory!)
                    .ThenInclude(s => s.Category)
            .Include(a => a.Meetings)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();

        return Ok(applications.Select(ToReceivedDto));
    }

    // GET /api/gigs/{gigId}/applications — applications for a single gig owned by the provider
    [HttpGet("{gigId:guid}/applications")]
    [Authorize(Roles = "Provider")]
    public async Task<IActionResult> GetGigApplications(Guid gigId)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var gig = await _db.Gigs.FirstOrDefaultAsync(g => g.Id == gigId);
        if (gig is null) return NotFound(new { message = "Gig not found" });
        if (gig.ProviderId != userId) return Forbid();

        var applications = await _db.GigApplications
            .Where(a => a.GigId == gigId)
            .Include(a => a.Hunter)
            .Include(a => a.Gig!)
                .ThenInclude(g => g.Subcategory!)
                    .ThenInclude(s => s.Category)
            .Include(a => a.Meetings)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();

        return Ok(applications.Select(ToReceivedDto));
    }

    // POST /api/gigs/applications/{applicationId}/review — mark a proposal as under review
    [HttpPost("applications/{applicationId:guid}/review")]
    [Authorize(Roles = "Provider")]
    public async Task<IActionResult> ReviewApplication(Guid applicationId)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var application = await _db.GigApplications
            .Include(a => a.Hunter)
            .Include(a => a.Gig!)
                .ThenInclude(g => g.Subcategory!)
                    .ThenInclude(s => s.Category)
            .Include(a => a.Meetings)
            .FirstOrDefaultAsync(a => a.Id == applicationId);

        if (application is null || application.Gig is null)
            return NotFound(new { message = "Proposal not found" });

        if (application.Gig.ProviderId != userId)
            return Forbid();

        if (application.Status != GigApplicationStatus.Pending)
            return Conflict(new { message = "Only pending proposals can be marked under review" });

        application.Status = GigApplicationStatus.UnderReview;
        _db.Notifications.Add(new Notification
        {
            RecipientId = application.HunterId,
            ActorId = userId.Value,
            Type = NotificationType.GigApplicationUnderReview,
            Title = "Application under review",
            Message = $"Your application for \"{application.Gig.Title}\" is now under review.",
            ActionUrl = $"/hunter/applications/{application.Id}",
            GigId = application.GigId,
            GigApplicationId = application.Id,
        });
        await _db.SaveChangesAsync();

        return Ok(ToReceivedDto(application));
    }

    // POST /api/gigs/applications/{applicationId}/reject — reject a proposal manually
    [HttpPost("applications/{applicationId:guid}/reject")]
    [Authorize(Roles = "Provider")]
    public async Task<IActionResult> RejectApplication(Guid applicationId)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var application = await _db.GigApplications
            .Include(a => a.Hunter)
            .Include(a => a.Gig!)
                .ThenInclude(g => g.Subcategory!)
                    .ThenInclude(s => s.Category)
            .Include(a => a.Meetings)
            .FirstOrDefaultAsync(a => a.Id == applicationId);

        if (application is null || application.Gig is null)
            return NotFound(new { message = "Proposal not found" });

        if (application.Gig.ProviderId != userId)
            return Forbid();

        if (application.Status == GigApplicationStatus.Accepted)
            return Conflict(new { message = "Accepted proposals cannot be rejected" });

        application.Status = GigApplicationStatus.Rejected;
        _db.Notifications.Add(new Notification
        {
            RecipientId = application.HunterId,
            ActorId = userId.Value,
            Type = NotificationType.GigApplicationRejected,
            Title = "Application rejected",
            Message = $"Your application for \"{application.Gig.Title}\" was rejected.",
            ActionUrl = $"/hunter/applications/{application.Id}",
            GigId = application.GigId,
            GigApplicationId = application.Id,
        });
        await _db.SaveChangesAsync();

        return Ok(ToReceivedDto(application));
    }

    // POST /api/gigs/applications/{applicationId}/meetings — schedule a meeting for a proposal
    [HttpPost("applications/{applicationId:guid}/meetings")]
    [Authorize(Roles = "Provider")]
    public async Task<IActionResult> ScheduleMeeting(Guid applicationId, [FromBody] ScheduleMeetingRequest request)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        if (request.ScheduledAt <= DateTime.UtcNow)
            return BadRequest(new { message = "Meeting date must be in the future" });

        var application = await _db.GigApplications
            .Include(a => a.Hunter)
            .Include(a => a.Gig!)
                .ThenInclude(g => g.Subcategory!)
                    .ThenInclude(s => s.Category)
            .Include(a => a.Meetings)
            .FirstOrDefaultAsync(a => a.Id == applicationId);

        if (application is null || application.Gig is null)
            return NotFound(new { message = "Proposal not found" });

        if (application.Gig.ProviderId != userId)
            return Forbid();

        if (application.Status is GigApplicationStatus.Accepted or GigApplicationStatus.Rejected or GigApplicationStatus.Withdrawn)
            return Conflict(new { message = "Cannot schedule a meeting for this proposal" });

        var meeting = new GigMeeting
        {
            GigApplicationId = application.Id,
            GigId = application.GigId,
            ProviderId = userId.Value,
            HunterId = application.HunterId,
            ScheduledAt = DateTime.SpecifyKind(request.ScheduledAt, DateTimeKind.Utc),
            Message = string.IsNullOrWhiteSpace(request.Message) ? null : request.Message.Trim(),
        };

        application.Status = GigApplicationStatus.UnderReview;
        _db.GigMeetings.Add(meeting);
        _db.Notifications.Add(new Notification
        {
            RecipientId = application.HunterId,
            ActorId = userId.Value,
            Type = NotificationType.GigMeetingScheduled,
            Title = "Meeting scheduled",
            Message = $"A meeting was scheduled for \"{application.Gig.Title}\".",
            ActionUrl = $"/hunter/applications/{application.Id}",
            GigId = application.GigId,
            GigApplicationId = application.Id,
        });
        await _db.SaveChangesAsync();

        application.Meetings.Add(meeting);
        return Ok(ToReceivedDto(application));
    }

    // POST /api/gigs/applications/{applicationId}/meetings/{meetingId}/accept — hunter accepts a meeting
    [HttpPost("applications/{applicationId:guid}/meetings/{meetingId:guid}/accept")]
    [Authorize(Roles = "Hunter")]
    public async Task<IActionResult> AcceptMeeting(Guid applicationId, Guid meetingId)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var meeting = await _db.GigMeetings
            .Include(m => m.GigApplication!)
                .ThenInclude(a => a.Gig!)
                    .ThenInclude(g => g.Subcategory!)
                        .ThenInclude(s => s.Category)
            .Include(m => m.GigApplication!)
                .ThenInclude(a => a.Meetings)
            .FirstOrDefaultAsync(m => m.Id == meetingId && m.GigApplicationId == applicationId);

        if (meeting is null || meeting.GigApplication is null)
            return NotFound(new { message = "Meeting not found" });

        if (meeting.HunterId != userId)
            return Forbid();

        if (meeting.Status != GigMeetingStatus.Pending)
            return Conflict(new { message = "Only pending meetings can be accepted" });

        meeting.Status = GigMeetingStatus.Accepted;
        await _db.SaveChangesAsync();

        return Ok(ToMyApplicationDto(meeting.GigApplication));
    }

    // POST /api/gigs/applications/{applicationId}/hire — hire one hunter without rejecting other proposals
    [HttpPost("applications/{applicationId:guid}/hire")]
    [Authorize(Roles = "Provider")]
    public async Task<IActionResult> HireApplication(Guid applicationId)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var application = await _db.GigApplications
            .Include(a => a.Hunter)
            .Include(a => a.Gig!)
                .ThenInclude(g => g.Subcategory!)
                    .ThenInclude(s => s.Category)
            .Include(a => a.Meetings)
            .FirstOrDefaultAsync(a => a.Id == applicationId);

        if (application is null || application.Gig is null)
            return NotFound(new { message = "Proposal not found" });

        if (application.Gig.ProviderId != userId)
            return Forbid();

        if (application.Status != GigApplicationStatus.UnderReview)
            return Conflict(new { message = "Only proposals under review can be hired" });

        var hasAcceptedMeeting = application.Meetings.Any(m => m.Status == GigMeetingStatus.Accepted);
        if (!hasAcceptedMeeting)
            return Conflict(new { message = "A meeting must be accepted before hiring" });

        if (application.Gig.Status != GigStatus.Open)
            return Conflict(new { message = "This gig already has a hired hunter" });

        application.Status = GigApplicationStatus.Accepted;
        application.Gig.Status = GigStatus.Assigned;
        application.Gig.HiredHunterId = application.HunterId;
        _db.Notifications.Add(new Notification
        {
            RecipientId = application.HunterId,
            ActorId = userId.Value,
            Type = NotificationType.GigApplicationHired,
            Title = "You were hired!",
            Message = $"You were hired for \"{application.Gig.Title}\".",
            ActionUrl = $"/hunter/applications/{application.Id}",
            GigId = application.GigId,
            GigApplicationId = application.Id,
        });

        await _db.SaveChangesAsync();

        return Ok(ToReceivedDto(application));
    }

    // POST /api/gigs/{id}/apply — apply to a gig (Hunter only, multipart form)
    [HttpPost("{id:guid}/apply")]
    [Authorize(Roles = "Hunter")]
    [RequestSizeLimit(10_000_000)] // 10 MB
    public async Task<IActionResult> Apply(
        Guid id,
        [FromForm] string message,
        IFormFile? cv,
        [FromServices] IWebHostEnvironment env)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        if (string.IsNullOrWhiteSpace(message))
            return BadRequest(new { message = "A message is required" });

        var gig = await _db.Gigs.FirstOrDefaultAsync(g => g.Id == id);
        if (gig is null) return NotFound(new { message = "Gig not found" });

        var hunter = await _db.ApplicationUsers.FirstAsync(u => u.Id == userId.Value);

        var alreadyApplied = await _db.GigApplications
            .AnyAsync(a => a.GigId == id && a.HunterId == userId);
        if (alreadyApplied)
            return Conflict(new { message = "You have already applied to this gig" });

        string? storedPath = null;
        string? originalName = null;

        if (cv is { Length: > 0 })
        {
            var allowed = new[] { ".pdf", ".doc", ".docx" };
            var ext = Path.GetExtension(cv.FileName).ToLowerInvariant();
            if (!allowed.Contains(ext))
                return BadRequest(new { message = "CV must be a PDF, DOC or DOCX file" });

            var uploadsRoot = Path.Combine(
                string.IsNullOrEmpty(env.WebRootPath) ? env.ContentRootPath : env.WebRootPath,
                "uploads",
                "cvs");
            Directory.CreateDirectory(uploadsRoot);

            var safeName = $"{Guid.NewGuid()}{ext}";
            var absolutePath = Path.Combine(uploadsRoot, safeName);

            await using (var stream = System.IO.File.Create(absolutePath))
            {
                await cv.CopyToAsync(stream);
            }

            originalName = Path.GetFileName(cv.FileName);
            storedPath = Path.Combine("uploads", "cvs", safeName).Replace('\\', '/');
        }

        var application = new GigApplication
        {
            GigId = id,
            HunterId = userId.Value,
            Message = message.Trim(),
            CvFileName = originalName,
            CvStoredPath = storedPath,
        };

        _db.GigApplications.Add(application);
        _db.Notifications.Add(new Notification
        {
            RecipientId = gig.ProviderId,
            ActorId = userId.Value,
            Type = NotificationType.GigApplicationReceived,
            Title = "New gig application",
            Message = $"{hunter.Username} applied to \"{gig.Title}\".",
            ActionUrl = "/provider/proposals",
            GigId = gig.Id,
            GigApplicationId = application.Id,
        });
        await _db.SaveChangesAsync();

        return Ok(new { message = "Application sent" });
    }
}
