namespace MyStore.Api.Models;

public class RefreshToken
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Token { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? RevokedAt { get; set; }

    // Set when this token is rotated; points at the token that replaced it.
    // Used for reuse detection: if a token that already has a replacement is
    // presented again, the whole family is compromised.
    public string? ReplacedByToken { get; set; }

    public Guid UserId { get; set; }
    public ApplicationUser? User { get; set; }

    public bool IsActive => RevokedAt == null && DateTime.UtcNow < ExpiresAt;
}
