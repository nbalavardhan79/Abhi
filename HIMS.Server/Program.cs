using HIMS.Server.Data;
using HIMS.Server.Models;
using log4net;
using log4net.Config;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;

var builder = WebApplication.CreateBuilder(args);

GlobalContext.Properties["LogFileName"] = Path.Combine(
    Path.GetTempPath(),
    $"HIMSLOG{DateTime.Now:yyyyMMddHHmmss}.log");

XmlConfigurator.Configure(new FileInfo(Path.Combine(builder.Environment.ContentRootPath, "log4net.config")));

builder.Services.AddControllers();
builder.Services.AddDbContext<VLSHMSContext>(options => options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp",
        policy => policy.WithOrigins("http://localhost:7421")
                        .AllowAnyHeader()
                        .AllowAnyMethod());
});

builder.Services.AddDistributedMemoryCache();
builder.Services.AddSession(options =>
{
    options.IdleTimeout = TimeSpan.FromMinutes(30); // Set session timeout.
    options.Cookie.HttpOnly = true; // Make the session cookie inaccessible to client-side script.
    options.Cookie.IsEssential = true; // Mark the session cookie as essential.
});

var app = builder.Build();

var clientBuildPath = Path.Combine(builder.Environment.ContentRootPath, "..", "hims.client", "build");
var clientFileProvider = new PhysicalFileProvider(clientBuildPath);

app.UseCors("AllowReactApp");
app.UseHttpsRedirection();
app.UseRouting();
app.UseAuthorization();
app.UseSession();

if (Directory.Exists(clientBuildPath))
{
    app.UseDefaultFiles(new DefaultFilesOptions
    {
        FileProvider = clientFileProvider,
        RequestPath = ""
    });

    app.UseStaticFiles(new StaticFileOptions
    {
        FileProvider = clientFileProvider,
        RequestPath = ""
    });
}
else
{
    app.UseDefaultFiles();
    app.UseStaticFiles();
}

app.MapControllers();

app.MapWhen(
    context => HttpMethods.IsGet(context.Request.Method) && !context.Request.Path.StartsWithSegments("/api"),
    spaApp =>
    {
        spaApp.Run(async context =>
        {
            var indexFile = Path.Combine(clientBuildPath, "index.html");
            if (File.Exists(indexFile))
            {
                context.Response.ContentType = "text/html";
                await context.Response.SendFileAsync(indexFile);
                return;
            }

            context.Response.StatusCode = StatusCodes.Status404NotFound;
            await context.Response.WriteAsync("Client build output was not found. Run the client build first.");
        });
    });

app.Run();
