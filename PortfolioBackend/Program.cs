using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PortfolioBackend.Data;
using PortfolioBackend.Services;
using PortfolioBackend.Services.Interfaces;

var builder = WebApplication.CreateBuilder(args);

var connection = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("ConnectionStrings:DefaultConnection ontbreekt.");

// 1. DbContext (SQL Server)
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(connection));

// 2. ASP.NET Core Identity met rollen en EF Core store
builder.Services.AddIdentity<IdentityUser, IdentityRole>(options =>
    {
        options.User.RequireUniqueEmail = true;
        options.Password.RequireDigit = true;
        options.Password.RequireLowercase = true;
        options.Password.RequireUppercase = true;
        options.Password.RequireNonAlphanumeric = true;
        options.Password.RequiredLength = 6;
    })
    .AddEntityFrameworkStores<AppDbContext>()
    .AddDefaultTokenProviders();

// 3. Cookie-configuratie (HttpOnly, SameSite=Lax, Secure in productie, 401/403 i.p.v. 302)
var securePolicy = builder.Environment.IsDevelopment() || builder.Environment.IsEnvironment("Testing")
    ? CookieSecurePolicy.SameAsRequest
    : CookieSecurePolicy.Always;

builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.Name = "Portfolio.Session";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.SecurePolicy = securePolicy;
    options.ExpireTimeSpan = TimeSpan.FromHours(2);
    options.Events.OnRedirectToLogin = context =>
    {
        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
        return Task.CompletedTask;
    };
    options.Events.OnRedirectToAccessDenied = context =>
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        return Task.CompletedTask;
    };
});

// 4. CSRF-bescherming (Antiforgery) + Data Protection keys in database
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";
    options.Cookie.Name = "Portfolio.Antiforgery";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.SecurePolicy = securePolicy;
});

builder.Services.AddDataProtection()
    .SetApplicationName("WPFW-Portfolio")
    .PersistKeysToDbContext<AppDbContext>();

// 5. Dependency Injection voor Services & Controllers met globale CSRF-validatie op schrijfacties
builder.Services.AddScoped<IProjectService, ProjectService>();
builder.Services.AddScoped<IBlogpostService, BlogpostService>();

builder.Services.AddControllersWithViews(options =>
    options.Filters.Add(new AutoValidateAntiforgeryTokenAttribute()));

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Forwarded headers voor hosting achter reverse proxy (Azure Container Apps / Nginx)
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.KnownNetworks.Clear();
    options.KnownProxies.Clear();
});

var app = builder.Build();

app.UseForwardedHeaders();

// 6. Seed rollen (Gast, Editor, Admin), lokale testaccounts & optionele CLI-roltoekenning
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var dbContext = services.GetRequiredService<AppDbContext>();

    if (dbContext.Database.IsRelational() && !app.Environment.IsEnvironment("Testing"))
    {
        await dbContext.Database.MigrateAsync();
        await DbInitializer.SeedRolesAndUsersAsync(services, app.Configuration);
    }
    else
    {
        var roleManager = services.GetRequiredService<RoleManager<IdentityRole>>();
        foreach (var role in new[] { "Gast", "Editor", "Admin" })
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole(role));
            }
        }
    }

    // Vertrouwde beheerhandeling voor Azure: --grant-user <email> --grant-role <Editor|Admin>
    if (builder.Configuration["grant-user"] is { } grantEmail)
    {
        var grantRole = builder.Configuration["grant-role"];
        if (grantRole is not ("Editor" or "Admin"))
        {
            throw new InvalidOperationException("Kies Editor of Admin voor --grant-role.");
        }

        var userManager = services.GetRequiredService<UserManager<IdentityUser>>();
        var targetUser = await userManager.FindByEmailAsync(grantEmail)
            ?? throw new InvalidOperationException($"Gebruiker '{grantEmail}' niet gevonden. Registreer eerst via de website.");

        if (!await userManager.IsInRoleAsync(targetUser, grantRole))
        {
            var roleResult = await userManager.AddToRoleAsync(targetUser, grantRole);
            if (!roleResult.Succeeded)
            {
                throw new InvalidOperationException("Rol toekennen is mislukt.");
            }
        }

        Console.WriteLine($"Rol '{grantRole}' succesvol toegekend aan '{grantEmail}'.");
        return;
    }
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}
else
{
    app.UseHsts();
}

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
public partial class Program { }
