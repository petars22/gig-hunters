using Microsoft.EntityFrameworkCore;
using MyStore.Api.Models;

namespace MyStore.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<ApplicationUser> ApplicationUsers => Set<ApplicationUser>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<HunterProfile> HunterProfiles => Set<HunterProfile>();
    public DbSet<ProviderProfile> ProviderProfiles => Set<ProviderProfile>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Subcategory> Subcategories => Set<Subcategory>();
    public DbSet<HunterSubcategory> HunterSubcategories => Set<HunterSubcategory>();
    public DbSet<Gig> Gigs => Set<Gig>();
    public DbSet<GigApplication> GigApplications => Set<GigApplication>();
    public DbSet<GigMeeting> GigMeetings => Set<GigMeeting>();
    public DbSet<Notification> Notifications => Set<Notification>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<ApplicationUser>(entity =>
        {
            entity.HasIndex(u => u.Username).IsUnique();
            entity.HasIndex(u => u.Email).IsUnique();
            entity.Property(u => u.Username).HasMaxLength(100).IsRequired();
            entity.Property(u => u.Email).HasMaxLength(200).IsRequired();
            entity.Property(u => u.PasswordHash).IsRequired();
        });

        modelBuilder.Entity<RefreshToken>(entity =>
        {
            entity.HasIndex(rt => rt.Token).IsUnique();
            entity.Property(rt => rt.Token).IsRequired();
            entity
                .HasOne(rt => rt.User)
                .WithMany(u => u.RefreshTokens)
                .HasForeignKey(rt => rt.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<HunterProfile>(entity =>
        {
            entity.HasIndex(p => p.UserId).IsUnique();
            entity.Property(p => p.Headline).HasMaxLength(120).IsRequired();
            entity.Property(p => p.Skills).HasMaxLength(500).IsRequired();
            entity
                .HasOne(p => p.User)
                .WithOne(u => u.HunterProfile)
                .HasForeignKey<HunterProfile>(p => p.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<ProviderProfile>(entity =>
        {
            entity.HasIndex(p => p.UserId).IsUnique();
            entity.Property(p => p.CompanyName).HasMaxLength(120).IsRequired();
            entity.Property(p => p.Website).HasMaxLength(300);
            entity
                .HasOne(p => p.User)
                .WithOne(u => u.ProviderProfile)
                .HasForeignKey<ProviderProfile>(p => p.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Category>(entity =>
        {
            entity.Property(c => c.Name).HasMaxLength(80).IsRequired();
            entity.Property(c => c.Slug).HasMaxLength(80).IsRequired();
            entity.HasIndex(c => c.Slug).IsUnique();
        });

        modelBuilder.Entity<Subcategory>(entity =>
        {
            entity.Property(s => s.Name).HasMaxLength(80).IsRequired();
            entity.Property(s => s.Slug).HasMaxLength(80).IsRequired();
            entity.HasIndex(s => new { s.CategoryId, s.Slug }).IsUnique();
            entity
                .HasOne(s => s.Category)
                .WithMany(c => c.Subcategories)
                .HasForeignKey(s => s.CategoryId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<HunterSubcategory>(entity =>
        {
            entity.HasKey(hs => new { hs.HunterProfileId, hs.SubcategoryId });
            entity
                .HasOne(hs => hs.HunterProfile)
                .WithMany(h => h.Subcategories)
                .HasForeignKey(hs => hs.HunterProfileId)
                .OnDelete(DeleteBehavior.Cascade);
            entity
                .HasOne(hs => hs.Subcategory)
                .WithMany(s => s.HunterLinks)
                .HasForeignKey(hs => hs.SubcategoryId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Gig>(entity =>
        {
            entity.Property(g => g.Title).HasMaxLength(140).IsRequired();
            entity.Property(g => g.Description).HasMaxLength(4000).IsRequired();
            entity.Property(g => g.Location).HasMaxLength(160).IsRequired();
            entity.Property(g => g.HourlyRate).HasColumnType("numeric(10,2)");
            entity.Property(g => g.Status).HasConversion<string>().HasMaxLength(24).IsRequired();
            entity
                .HasOne(g => g.Provider)
                .WithMany()
                .HasForeignKey(g => g.ProviderId)
                .OnDelete(DeleteBehavior.Cascade);
            entity
                .HasOne(g => g.HiredHunter)
                .WithMany()
                .HasForeignKey(g => g.HiredHunterId)
                .OnDelete(DeleteBehavior.Restrict);
            entity
                .HasOne(g => g.Subcategory)
                .WithMany()
                .HasForeignKey(g => g.SubcategoryId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasIndex(g => g.ProviderId);
            entity.HasIndex(g => g.HiredHunterId);
            entity.HasIndex(g => g.SubcategoryId);
        });

        modelBuilder.Entity<GigApplication>(entity =>
        {
            entity.Property(a => a.Message).HasMaxLength(2000).IsRequired();
            entity.Property(a => a.Status).HasConversion<string>().HasMaxLength(24).IsRequired();
            entity.Property(a => a.CvFileName).HasMaxLength(260);
            entity.Property(a => a.CvStoredPath).HasMaxLength(400);
            entity
                .HasOne(a => a.Gig)
                .WithMany()
                .HasForeignKey(a => a.GigId)
                .OnDelete(DeleteBehavior.Cascade);
            entity
                .HasOne(a => a.Hunter)
                .WithMany()
                .HasForeignKey(a => a.HunterId)
                .OnDelete(DeleteBehavior.Cascade);
            // A hunter can apply to a gig only once
            entity.HasIndex(a => new { a.GigId, a.HunterId }).IsUnique();
        });

        modelBuilder.Entity<GigMeeting>(entity =>
        {
            entity.Property(m => m.Status).HasConversion<string>().HasMaxLength(24).IsRequired();
            entity.Property(m => m.Message).HasMaxLength(1000);
            entity
                .HasOne(m => m.GigApplication)
                .WithMany(a => a.Meetings)
                .HasForeignKey(m => m.GigApplicationId)
                .OnDelete(DeleteBehavior.Cascade);
            entity
                .HasOne(m => m.Gig)
                .WithMany()
                .HasForeignKey(m => m.GigId)
                .OnDelete(DeleteBehavior.Cascade);
            entity
                .HasOne(m => m.Provider)
                .WithMany()
                .HasForeignKey(m => m.ProviderId)
                .OnDelete(DeleteBehavior.Cascade);
            entity
                .HasOne(m => m.Hunter)
                .WithMany()
                .HasForeignKey(m => m.HunterId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasIndex(m => m.GigApplicationId);
            entity.HasIndex(m => m.GigId);
            entity.HasIndex(m => m.HunterId);
            entity.HasIndex(m => m.ProviderId);
        });

        modelBuilder.Entity<Notification>(entity =>
        {
            entity.Property(n => n.Type).HasConversion<string>().HasMaxLength(64).IsRequired();
            entity.Property(n => n.Title).HasMaxLength(160).IsRequired();
            entity.Property(n => n.Message).HasMaxLength(600).IsRequired();
            entity.Property(n => n.ActionUrl).HasMaxLength(300);
            entity
                .HasOne(n => n.Recipient)
                .WithMany()
                .HasForeignKey(n => n.RecipientId)
                .OnDelete(DeleteBehavior.Cascade);
            entity
                .HasOne(n => n.Actor)
                .WithMany()
                .HasForeignKey(n => n.ActorId)
                .OnDelete(DeleteBehavior.SetNull);
            entity
                .HasOne(n => n.Gig)
                .WithMany()
                .HasForeignKey(n => n.GigId)
                .OnDelete(DeleteBehavior.Cascade);
            entity
                .HasOne(n => n.GigApplication)
                .WithMany()
                .HasForeignKey(n => n.GigApplicationId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasIndex(n => new { n.RecipientId, n.IsRead, n.CreatedAt });
            entity.HasIndex(n => n.ActorId);
            entity.HasIndex(n => n.GigId);
            entity.HasIndex(n => n.GigApplicationId);
        });

        base.OnModelCreating(modelBuilder);
    }
}
