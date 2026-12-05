using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.Mvc.Testing.Handlers;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using PortfolioBackend.Data;

namespace PortfolioBackend.Tests;

public class CustomWebApplicationFactory : WebApplicationFactory<Program>
{
    private SqliteConnection? _connection;

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");

        builder.ConfigureServices(services =>
        {
            services.RemoveAll<DbContextOptions<AppDbContext>>();
            services.RemoveAll<DbContextOptions>();
            services.RemoveAll<IDbContextOptionsConfiguration<AppDbContext>>();

            _connection = new SqliteConnection("DataSource=:memory:");
            _connection.Open();

            services.AddDbContext<AppDbContext>(options =>
            {
                options.UseSqlite(_connection);
            });

            var sp = services.BuildServiceProvider();
            using var scope = sp.CreateScope();
            var scopedServices = scope.ServiceProvider;
            var db = scopedServices.GetRequiredService<AppDbContext>();
            var roleManager = scopedServices.GetRequiredService<RoleManager<IdentityRole>>();
            var userManager = scopedServices.GetRequiredService<UserManager<IdentityUser>>();

            db.Database.EnsureCreated();

            SeedTestIdentityAsync(roleManager, userManager).GetAwaiter().GetResult();
        });
    }

    private static async Task SeedTestIdentityAsync(
        RoleManager<IdentityRole> roleManager,
        UserManager<IdentityUser> userManager)
    {
        string[] roles = ["Gast", "Editor", "Admin"];
        foreach (var role in roles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole(role));
            }
        }

        await CreateUserWithRoleAsync(userManager, "gast@test.local", "Test123!", "Gast");
        await CreateUserWithRoleAsync(userManager, "editor@test.local", "Test123!", "Editor");
        await CreateUserWithRoleAsync(userManager, "admin@test.local", "Test123!", "Admin");
    }

    private static async Task CreateUserWithRoleAsync(
        UserManager<IdentityUser> userManager,
        string email,
        string password,
        string role)
    {
        if (await userManager.FindByEmailAsync(email) == null)
        {
            var user = new IdentityUser { UserName = email, Email = email, EmailConfirmed = true };
            var result = await userManager.CreateAsync(user, password);
            if (result.Succeeded)
            {
                await userManager.AddToRoleAsync(user, role);
            }
        }
    }

    public HttpClient CreateCookieClient()
    {
        var cookieHandler = new CookieContainerHandler();
        var csrfHandler = new CsrfDelegatingHandler(cookieHandler);
        return CreateDefaultClient(cookieHandler, csrfHandler);
    }

    public HttpClient CreateRawCookieClient()
    {
        return CreateClient(new WebApplicationFactoryClientOptions
        {
            BaseAddress = new Uri("https://localhost"),
            HandleCookies = true
        });
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing)
        {
            _connection?.Dispose();
        }
    }

    private sealed class CsrfDelegatingHandler : DelegatingHandler
    {
        private readonly CookieContainerHandler _cookieHandler;

        public CsrfDelegatingHandler(CookieContainerHandler cookieHandler)
        {
            _cookieHandler = cookieHandler;
        }

        protected override async Task<HttpResponseMessage> SendAsync(
            HttpRequestMessage request,
            CancellationToken cancellationToken)
        {
            if (request.Method != HttpMethod.Get &&
                request.Method != HttpMethod.Head &&
                request.Method != HttpMethod.Options &&
                !request.Headers.Contains("X-CSRF-TOKEN"))
            {
                var csrfUri = new Uri(request.RequestUri!, "/api/security/csrf");
                using var csrfRequest = new HttpRequestMessage(HttpMethod.Get, csrfUri);
                if (request.Headers.TryGetValues("Cookie", out var reqCookies))
                {
                    csrfRequest.Headers.TryAddWithoutValidation("Cookie", reqCookies);
                }

                using var csrfResponse = await base.SendAsync(csrfRequest, cancellationToken);
                if (csrfResponse.IsSuccessStatusCode)
                {
                    if (csrfResponse.Headers.TryGetValues("Set-Cookie", out var setCookies))
                    {
                        foreach (var setCookie in setCookies)
                        {
                            _cookieHandler.Container.SetCookies(csrfUri, setCookie);
                        }

                        var updatedCookieHeader = _cookieHandler.Container.GetCookieHeader(request.RequestUri!);
                        request.Headers.Remove("Cookie");
                        if (!string.IsNullOrEmpty(updatedCookieHeader))
                        {
                            request.Headers.TryAddWithoutValidation("Cookie", updatedCookieHeader);
                        }
                    }

                    var json = await csrfResponse.Content.ReadFromJsonAsync<JsonElement>(cancellationToken: cancellationToken);
                    if (json.TryGetProperty("token", out var tokenProp))
                    {
                        request.Headers.Add("X-CSRF-TOKEN", tokenProp.GetString());
                    }
                }
            }

            return await base.SendAsync(request, cancellationToken);
        }
    }
}
