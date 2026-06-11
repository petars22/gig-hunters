using Microsoft.AspNetCore.Mvc;
using MyStore.Api.DTOs;
using MyStore.Api.Services;

namespace MyStore.Api.Controllers;

[ApiController]
[Route("public/authentication")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _auth;

    public AuthController(IAuthService auth)
    {
        _auth = auth;
    }

    // Unified login for Hunters & Providers
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var result = await _auth.LoginAsync(request);
        if (result is null) return Unauthorized(new { message = "Invalid credentials" });
        return Ok(result);
    }

    // Separate admin login (used by /admin CRM)
    [HttpPost("admin/login")]
    public async Task<IActionResult> AdminLogin([FromBody] LoginRequest request)
    {
        var result = await _auth.AdminLoginAsync(request);
        if (result is null) return Unauthorized(new { message = "Invalid credentials" });
        return Ok(result);
    }

    // Role-aware register (Hunter or Provider)
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        var result = await _auth.RegisterAsync(request);

        if (result.Error is not null)
        {
            return result.Error switch
            {
                RegisterError.Conflict => Conflict(new { message = "Username or email already taken" }),
                RegisterError.InvalidRole => BadRequest(new { message = "Role must be Hunter or Provider" }),
                RegisterError.MissingHunterFields => BadRequest(new { message = "Headline and skills are required for hunters" }),
                RegisterError.MissingProviderFields => BadRequest(new { message = "Company name is required for providers" }),
                _ => BadRequest(new { message = "Registration failed" }),
            };
        }

        var login = await _auth.LoginAsync(new LoginRequest(request.Email, request.Password));
        return Ok(login);
    }

    [HttpPost("refresh-token")]
    public async Task<IActionResult> Refresh([FromBody] RefreshTokenRequest request)
    {
        var result = await _auth.RefreshAsync(request);
        if (result is null) return Unauthorized(new { message = "Invalid or expired refresh token" });
        return Ok(result);
    }

    // Refresh using only the refresh token (access token kept in memory client-side).
    [HttpGet("refresh-token/{refreshToken}")]
    public async Task<IActionResult> RefreshByToken(string refreshToken)
    {
        var result = await _auth.RefreshByTokenAsync(refreshToken);
        if (result is null) return Unauthorized(new { message = "Invalid or expired refresh token" });
        return Ok(result);
    }
}
