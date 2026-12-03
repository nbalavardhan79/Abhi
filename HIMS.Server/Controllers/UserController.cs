using HIMS.Server.Contracts;
using HIMS.Server.Data;
using HIMS.Server.Data.HelperClass;
using HIMS.Server.Models;
using log4net;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HIMS.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UserController : ControllerBase
{
    private static readonly ILog Log = LogManager.GetLogger(typeof(UserController));
    private VLSHMSContext context;
    private IRepository repository;

    public UserController()
    {
        context = null!;
        repository = null!;
        Setup();
    }

    public void Setup()
    {
        var options = new DbContextOptionsBuilder<VLSHMSContext>().UseSqlServer(ServiceUtility.GetConnectionString("DefaultConnection")).Options;
        context = new VLSHMSContext(options);
        repository = new GenericRepository(context);
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.UserName) || string.IsNullOrWhiteSpace(request.Password))
        {
            return BadRequest(new { message = "Username and password are required." });
        }
        request.Password = PwdEncrypt(request.Password);
        try
        {
            var user = repository.Find<Users>(x => x.USER_NAME == request.UserName && x.USER_PWD == request.Password).FirstOrDefault();
           
            if (user is null)
            {
                return Unauthorized(new { message = "Invalid username or password." });
            }

            var userId = user.USER_ID ?? string.Empty;
            var userName = user.USER_NAME ?? string.Empty;
            var compId = user.COMP_ID ?? string.Empty;
            var userGs = user.USER_GS ?? string.Empty;

            HttpContext.Session.SetString("UserId", userId);
            HttpContext.Session.SetString("UserName", userName);
            HttpContext.Session.SetString("CompId", compId);
            HttpContext.Session.SetString("UserGs", userGs);
            HttpContext.Session.SetString("Id", user.Id?.ToString() ?? "0");

            return Ok(new { message = "Logged in successfully.", id = user.Id, userId, userName, compId, userGs });

        }
        catch (Exception ex)
        {
            Log.Error("Exception :" + ex.Message, ex);
            return StatusCode(500, new { message = "Unable to reach the login service." });
        }
    }
    public string PwdEncrypt(string pwd)
    {
        string npwd = "";

        for (int i = 0; i < pwd.Length; i++)
        {
            if ((i + 1) % 2 == 0)
            {
                npwd += (char)(pwd[i] + 20);
            }
            else
            {
                npwd += (char)(pwd[i] + 10);
            }
        }

        return npwd;
    }


    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        HttpContext.Session.Remove("UserId");
        HttpContext.Session.Remove("UserName");
        await HttpContext.SignOutAsync(); // Clears authentication cookie
        return Ok(new { message = "Logged out" });
    }


    [HttpGet("Users")]
    public async Task<IActionResult> GetUsers([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
    {
        try
        {
            if (page < 1) page = 1;
            if (pageSize < 1 || pageSize > 100) pageSize = 10;

            //** Total Uses list of USER_MAST table **//            
            var Query = from u in repository.GetQuery<Users>().AsNoTracking()
                join m in repository.GetQuery<UserModuleMaster>().AsNoTracking() on u.USER_GS equals m.Code into ur
                from r in ur.DefaultIfEmpty()
                select new
                {
                    u.Id,
                    u.USER_ID,
                    u.USER_NAME,
                    u.USER_DEPTSEC,
                    u.USER_DESG,
                    u.USER_GS,
                    r.ModuleName,
                    u.DISC_LMT
                };

            var totalCount = await Query.CountAsync();
            
            var items = await Query
                .OrderBy(u => u.Id)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();
            return Ok(new { items, totalCount });
        }
        catch (Exception ex)
        {
            Log.Error(ex.Message, ex);
            return StatusCode(500, new { message = "Unable to get the Userdetails." });
        }
    }
}
