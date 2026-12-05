using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using PortfolioBackend.Models.DTOs;

namespace PortfolioBackend.Tests;

public class AuthTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public AuthTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task Register_ValidUser_ReturnsOkAndAssignsOnlyGastRole()
    {
        var client = _factory.CreateCookieClient();
        var registerDto = new RegisterDto
        {
            Email = "nieuwegast@test.local",
            Password = "Welkom123!"
        };

        var response = await client.PostAsJsonAsync("/api/auth/register", registerDto);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        using var scope = _factory.Services.CreateScope();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();
        var createdUser = await userManager.FindByEmailAsync("nieuwegast@test.local");

        Assert.NotNull(createdUser);
        var roles = await userManager.GetRolesAsync(createdUser);
        Assert.Single(roles);
        Assert.Contains("Gast", roles);
        Assert.DoesNotContain("Editor", roles);
        Assert.DoesNotContain("Admin", roles);
    }

    [Fact]
    public async Task Login_ValidCredentials_ReturnsOkAndSetsAuthCookie()
    {
        var client = _factory.CreateCookieClient();
        var loginDto = new LoginDto
        {
            Email = "editor@test.local",
            Password = "Test123!"
        };

        var response = await client.PostAsJsonAsync("/api/auth/login", loginDto);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.True(response.Headers.TryGetValues("Set-Cookie", out var cookies));
        Assert.Contains(cookies, c => c.Contains("Portfolio.Session"));
    }

    [Fact]
    public async Task Login_InvalidPassword_ReturnsUnauthorized()
    {
        var client = _factory.CreateCookieClient();
        var loginDto = new LoginDto
        {
            Email = "editor@test.local",
            Password = "VerkeerdWachtwoord123!"
        };

        var response = await client.PostAsJsonAsync("/api/auth/login", loginDto);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Me_AuthenticatedUser_ReturnsOkWithEmailAndRoles()
    {
        var client = _factory.CreateCookieClient();
        var loginResponse = await client.PostAsJsonAsync("/api/auth/login", new LoginDto
        {
            Email = "editor@test.local",
            Password = "Test123!"
        });
        loginResponse.EnsureSuccessStatusCode();

        var meResponse = await client.GetAsync("/api/auth/me");

        Assert.Equal(HttpStatusCode.OK, meResponse.StatusCode);
        var json = await meResponse.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("editor@test.local", json.GetProperty("email").GetString());
        var roles = json.GetProperty("roles").EnumerateArray().Select(r => r.GetString()).ToList();
        Assert.Contains("Editor", roles);
    }

    [Fact]
    public async Task Logout_AuthenticatedUser_InvalidatesSession()
    {
        var client = _factory.CreateCookieClient();
        var loginResponse = await client.PostAsJsonAsync("/api/auth/login", new LoginDto
        {
            Email = "editor@test.local",
            Password = "Test123!"
        });
        loginResponse.EnsureSuccessStatusCode();

        var logoutResponse = await client.PostAsync("/api/auth/logout", null);
        var meAfterLogout = await client.GetAsync("/api/auth/me");

        Assert.Equal(HttpStatusCode.OK, logoutResponse.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, meAfterLogout.StatusCode);
    }

    [Fact]
    public async Task Post_WithoutCsrfToken_ReturnsBadRequest()
    {
        var rawClient = _factory.CreateRawCookieClient();
        var response = await rawClient.PostAsJsonAsync("/api/auth/login", new LoginDto
        {
            Email = "editor@test.local",
            Password = "Test123!"
        });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}
