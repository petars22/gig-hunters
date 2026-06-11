using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyStore.Api.Data;
using MyStore.Api.DTOs;
using MyStore.Api.Models;

namespace MyStore.Api.Controllers;

[ApiController]
[Route("api/notifications")]
[Authorize]
public class NotificationsController : ControllerBase
{
    private readonly AppDbContext _db;

    public NotificationsController(AppDbContext db)
    {
        _db = db;
    }

    private Guid? GetUserId()
    {
        var sub = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.TryParse(sub, out var id) ? id : null;
    }

    private static NotificationDto ToDto(Notification notification) => new(
        notification.Id,
        notification.Type,
        notification.Title,
        notification.Message,
        notification.ActionUrl,
        notification.ActorId,
        notification.Actor?.Username,
        notification.GigId,
        notification.GigApplicationId,
        notification.IsRead,
        notification.ReadAt,
        notification.CreatedAt
    );

    [HttpGet]
    public async Task<IActionResult> GetMine([FromQuery] int take = 20)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        take = Math.Clamp(take, 1, 50);

        var notifications = await _db.Notifications
            .Where(n => n.RecipientId == userId)
            .Include(n => n.Actor)
            .OrderBy(n => n.IsRead)
            .ThenByDescending(n => n.CreatedAt)
            .Take(take)
            .ToListAsync();

        return Ok(notifications.Select(ToDto));
    }

    [HttpGet("unread-count")]
    public async Task<IActionResult> GetUnreadCount()
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var count = await _db.Notifications
            .CountAsync(n => n.RecipientId == userId && !n.IsRead);

        return Ok(new { count });
    }

    [HttpPost("{id:guid}/read")]
    public async Task<IActionResult> MarkRead(Guid id)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var notification = await _db.Notifications
            .FirstOrDefaultAsync(n => n.Id == id && n.RecipientId == userId);

        if (notification is null) return NotFound(new { message = "Notification not found" });

        if (!notification.IsRead)
        {
            notification.IsRead = true;
            notification.ReadAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();
        }

        return Ok(ToDto(notification));
    }

    [HttpPost("read-all")]
    public async Task<IActionResult> MarkAllRead()
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var notifications = await _db.Notifications
            .Where(n => n.RecipientId == userId && !n.IsRead)
            .ToListAsync();

        var readAt = DateTime.UtcNow;
        foreach (var notification in notifications)
        {
            notification.IsRead = true;
            notification.ReadAt = readAt;
        }

        await _db.SaveChangesAsync();
        return Ok(new { updated = notifications.Count });
    }
}
