using Microsoft.EntityFrameworkCore;
using MyStore.Api.Models;

namespace MyStore.Api.Data;

public static class DbSeeder
{
    private const string DemoProviderEmail = "adminProvider@gmail.com";
    private const int DemoGigCount = 50;

    public static async Task SeedInitialDataAsync(AppDbContext db, IConfiguration config)
    {
        await SeedCategoriesAsync(db);
        await SeedSystemAdminAsync(db, config);
        await SeedDemoHunterAsync(db);
        await SeedDemoProviderAsync(db);
        await SeedDemoProviderGigsAsync(db);
    }

    private static async Task SeedCategoriesAsync(AppDbContext db)
    {
        if (await db.Categories.AnyAsync()) return;

        var seed = new (string Name, string Slug, string[] Subs)[]
        {
            ("Information Technology", "it", new[]
            {
                "Web Development", "Frontend Development", "Backend Development",
                "Mobile Development", "DevOps & Cloud", "Data Science & AI",
                "Cybersecurity", "QA & Testing", "UI / UX Design",
            }),
            ("Medicine & Healthcare", "medicine", new[]
            {
                "General Practitioner", "Nursing", "Dentistry", "Physiotherapy",
                "Mental Health", "Nutrition", "Medical Translation",
            }),
            ("Construction", "construction", new[]
            {
                "Carpentry", "Plumbing", "Electrical", "Masonry",
                "Painting", "Roofing", "Tiling", "HVAC", "Landscaping",
            }),
            ("Design & Creative", "design", new[]
            {
                "Graphic Design", "Logo & Branding", "Illustration",
                "Video Editing", "Animation", "Photography", "3D Modeling",
            }),
            ("Writing & Translation", "writing", new[]
            {
                "Copywriting", "Technical Writing", "Translation",
                "Proofreading", "Ghostwriting", "Resume Writing",
            }),
            ("Marketing & Sales", "marketing", new[]
            {
                "SEO", "Social Media Marketing", "Content Marketing",
                "Paid Ads (PPC)", "Email Marketing", "Lead Generation",
            }),
            ("Finance & Accounting", "finance", new[]
            {
                "Bookkeeping", "Tax Preparation", "Financial Analysis",
                "Payroll", "Auditing", "Investment Advice",
            }),
            ("Legal", "legal", new[]
            {
                "Contracts", "Intellectual Property", "Corporate Law",
                "Family Law", "Immigration", "Paralegal Services",
            }),
            ("Education & Tutoring", "education", new[]
            {
                "Math Tutoring", "Language Tutoring", "Music Lessons",
                "Test Prep", "Online Courses", "Coding Bootcamp Coaching",
            }),
            ("Automotive", "automotive", new[]
            {
                "Mechanic", "Auto Electrical", "Body & Paint",
                "Detailing", "Tire Services",
            }),
            ("Home Services", "home-services", new[]
            {
                "Cleaning", "Moving & Hauling", "Appliance Repair",
                "Furniture Assembly", "Pest Control", "Locksmith",
            }),
            ("Events & Entertainment", "events", new[]
            {
                "Event Planning", "DJ", "Catering", "Photography & Video",
                "Decor & Floristry", "Live Music",
            }),
        };

        foreach (var (name, slug, subs) in seed)
        {
            var category = new Category { Name = name, Slug = slug };
            category.Subcategories.AddRange(subs.Select(sub => new Subcategory
            {
                Name = sub,
                Slug = Slugify(sub),
                CategoryId = category.Id,
            }));
            db.Categories.Add(category);
        }

        await db.SaveChangesAsync();
    }

    private static string Slugify(string value)
    {
        var lower = value.ToLowerInvariant();
        var chars = lower.Select(c =>
        {
            if (char.IsLetterOrDigit(c)) return c;
            return '-';
        }).ToArray();
        var slug = new string(chars);
        while (slug.Contains("--")) slug = slug.Replace("--", "-");
        return slug.Trim('-');
    }

    private static async Task SeedSystemAdminAsync(AppDbContext db, IConfiguration config)
    {
        var hasAdmin = await db.ApplicationUsers.AnyAsync(u => u.Role == UserRole.Admin);
        if (hasAdmin) return;

        var username = config["Seed:Admin:Username"] ?? "admin";
        var email = config["Seed:Admin:Email"] ?? "admin@gighunter.local";
        var password = config["Seed:Admin:Password"] ?? "Admin123!";

        db.ApplicationUsers.Add(new ApplicationUser
        {
            Username = username,
            Email = email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
            Role = UserRole.Admin,
        });

        await db.SaveChangesAsync();
    }

    private static async Task SeedDemoHunterAsync(AppDbContext db)
    {
        const string email = "adminHunter@gmail.com";
        var exists = await db.ApplicationUsers.AnyAsync(u => u.Email == email);
        if (exists) return;

        var user = new ApplicationUser
        {
            Username = "adminHunter",
            Email = email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Hunter123!"),
            Role = UserRole.Hunter,
        };

        db.ApplicationUsers.Add(user);
        db.HunterProfiles.Add(new HunterProfile
        {
            UserId = user.Id,
            Headline = "Demo Gig Hunter — full-stack developer",
            Skills = "React, TypeScript, .NET, PostgreSQL",
        });

        await db.SaveChangesAsync();
    }

    private static async Task SeedDemoProviderAsync(AppDbContext db)
    {
        var exists = await db.ApplicationUsers.AnyAsync(u => u.Email == DemoProviderEmail);
        if (exists) return;

        var user = new ApplicationUser
        {
            Username = "adminProvider",
            Email = DemoProviderEmail,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Provider123!"),
            Role = UserRole.Provider,
        };

        db.ApplicationUsers.Add(user);
        db.ProviderProfiles.Add(new ProviderProfile
        {
            UserId = user.Id,
            CompanyName = "Demo Provider Co.",
            Website = "https://example.com",
        });

        await db.SaveChangesAsync();
    }

    private static async Task SeedDemoProviderGigsAsync(AppDbContext db)
    {
        var provider = await db.ApplicationUsers
            .FirstOrDefaultAsync(u => u.Email == DemoProviderEmail && u.Role == UserRole.Provider);
        if (provider is null) return;

        var existingDemoGigTitles = await db.Gigs
            .Where(g => g.ProviderId == provider.Id && g.Title.StartsWith("Demo gig #"))
            .Select(g => g.Title)
            .ToListAsync();
        if (existingDemoGigTitles.Count >= DemoGigCount) return;

        var existingTitles = existingDemoGigTitles.ToHashSet(StringComparer.OrdinalIgnoreCase);

        var subcategories = await db.Subcategories
            .Include(s => s.Category)
            .OrderBy(s => s.Category!.Name)
            .ThenBy(s => s.Name)
            .ToListAsync();
        if (subcategories.Count == 0) return;

        var templates = new[]
        {
            (Title: "Build a responsive booking dashboard", Location: "Remote", Rate: 42m),
            (Title: "Create landing page sections", Location: "Skopje", Rate: 35m),
            (Title: "Fix API integration issues", Location: "Remote", Rate: 48m),
            (Title: "Design mobile app wireframes", Location: "Hybrid", Rate: 38m),
            (Title: "Prepare SEO content plan", Location: "Remote", Rate: 31m),
            (Title: "Set up cloud deployment", Location: "Remote", Rate: 55m),
            (Title: "Audit website accessibility", Location: "Remote", Rate: 44m),
            (Title: "Create product photo edits", Location: "Bitola", Rate: 29m),
            (Title: "Write technical documentation", Location: "Remote", Rate: 37m),
            (Title: "Configure analytics reporting", Location: "Hybrid", Rate: 46m),
        };

        var gigs = new List<Gig>();
        for (var index = 0; index < DemoGigCount; index++)
        {
            var number = index + 1;
            var template = templates[index % templates.Length];
            var subcategory = subcategories[index % subcategories.Count];
            var title = $"Demo gig #{number:00}: {template.Title}";
            if (existingTitles.Contains(title)) continue;

            var negotiable = index % 5 == 0;

            gigs.Add(new Gig
            {
                ProviderId = provider.Id,
                SubcategoryId = subcategory.Id,
                Title = title,
                Description = $"Demo request for {subcategory.Name}. The provider needs a reliable hunter to scope the work, communicate progress clearly, and deliver a polished result.",
                Location = template.Location,
                HourlyRate = negotiable ? null : template.Rate + index % 7,
                IsRateNegotiable = negotiable,
                Deadline = DateTime.UtcNow.Date.AddDays(10 + index),
                Status = GigStatus.Open,
                CreatedAt = DateTime.UtcNow.AddDays(-(index % 14)),
            });
        }

        db.Gigs.AddRange(gigs);
        await db.SaveChangesAsync();
    }
}
