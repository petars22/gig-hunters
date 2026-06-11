using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyStore.Api.Data;
using MyStore.Api.DTOs;

namespace MyStore.Api.Controllers;

[ApiController]
[Route("public/categories")]
public class CategoriesController : ControllerBase
{
    private readonly AppDbContext _db;

    public CategoriesController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var categories = await _db.Categories
            .OrderBy(c => c.Name)
            .Select(c => new CategoryDto(
                c.Id,
                c.Name,
                c.Slug,
                c.Subcategories
                    .OrderBy(s => s.Name)
                    .Select(s => new SubcategoryDto(s.Id, s.Name, s.Slug))
                    .ToList()
            ))
            .ToListAsync();

        return Ok(categories);
    }
}
