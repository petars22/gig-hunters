namespace MyStore.Api.Models;

public enum UserRole
{
    Admin = 1,
    Hunter = 2,
    Provider = 3,
}

public class ApplicationUser
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public UserRole Role { get; set; } = UserRole.Hunter;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<RefreshToken> RefreshTokens { get; set; } = new();

    public HunterProfile? HunterProfile { get; set; }
    public ProviderProfile? ProviderProfile { get; set; }
}
