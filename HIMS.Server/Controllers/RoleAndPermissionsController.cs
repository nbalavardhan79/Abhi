using HIMS.Server.Data;
using HIMS.Server.Data.HelperClass;
using HIMS.Server.Models;
using log4net;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HIMS.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RoleAndPermissionsController : ControllerBase
{
    private static readonly ILog Log = LogManager.GetLogger(typeof(RoleAndPermissionsController));
    private VLSHMSContext context;
    private IRepository repository;

    public RoleAndPermissionsController()
    {
        context = null!;
        repository = null!;
        Setup();
    }

    public void Setup()
    {
        var options = new DbContextOptionsBuilder<VLSHMSContext>()
            .UseSqlServer(ServiceUtility.GetConnectionString("DefaultConnection"))
            .Options;

        context = new VLSHMSContext(options);
        repository = new GenericRepository(context);
    }

    [HttpGet("Users")]
    public async Task<IActionResult> GetUsers()
    {
        try
        {
            var users = await (from u in repository.GetQuery<Users>().AsNoTracking()
                               join m in repository.GetQuery<UserModuleMaster>()
                               on u.USER_GS equals m.Code into um
                               from m in um.DefaultIfEmpty()
                               where !string.IsNullOrWhiteSpace(u.USER_NAME)
                               orderby u.USER_NAME
                               select new
                               {
                                   u.Id,
                                   UserId = u.USER_ID,
                                   UserName = u.USER_NAME,
                                   Module = m.ModuleName,
                               }).ToListAsync();
            return Ok(users);
        }
        catch (Exception ex)
        {
            Log.Error("Unable to get users for roles and permissions.", ex);
            return StatusCode(500, new { message = "Unable to get users for roles and permissions." });
        }
    }

    [HttpGet("MenuModules")]
    public async Task<IActionResult> GetMenuModules()
    {
        try
        {
            var menus = await repository.GetQuery<MenuManagementMaster>()
                .AsNoTracking()
                .Where(x => (x.IsActive ?? false) && !string.IsNullOrWhiteSpace(x.MenuName))
                .OrderBy(x => x.MenuSeqNo ?? int.MaxValue)
                .ThenBy(x => x.MenuName)
                .Select(x => new
                {
                    x.Id,
                    x.ParentId,
                    MenuItemRowId = x.Id,
                    MenuName = x.MenuName!
                })
                .ToListAsync();

            var topLevelMenus = menus
                .Where(x => x.ParentId == null)
                .Select(parent => new
                {
                    parent.Id,
                    parent.MenuName,
                    Children = menus
                        .Where(child => child.ParentId == parent.Id)
                        .Select(child => new
                        {
                            child.Id,
                            child.MenuItemRowId,
                            child.MenuName
                        })
                        .ToList()
                })
                .ToList();

            return Ok(topLevelMenus);
        }
        catch (Exception ex)
        {
            Log.Error("Unable to get menu modules for roles and permissions.", ex);
            return StatusCode(500, new { message = "Unable to get menu modules for roles and permissions." });
        }
    }

    [HttpGet("UserPermissions/{userId:int}")]
    public async Task<IActionResult> GetUserPermissions(int userId)
    {
        try
        {
            var permissions = await repository.GetQuery<MenuManagementDetail>()
                .AsNoTracking()
                .Where(x => x.UserId == userId)
                .Select(x => new
                {
                    x.Id,
                    MenuItemRowId = x.MenuMasterId,
                    x.MenuMasterId,
                    x.IsActive,
                    x.IsView,
                    x.IsAdd,
                    x.IsUpdate,
                    x.IsDelete,
                    x.IsUpload,
                    x.UandR,
                    x.IsApprove,
                    x.HospitalTypeField,
                    x.ReceiptView,
                    x.DownloadAsPDF,
                    x.DownloadAsExcel,
                    x.DownloadAsJson
                })
                .ToListAsync();

            return Ok(permissions);
        }
        catch (Exception ex)
        {
            Log.Error("Unable to get user permissions.", ex);
            return StatusCode(500, new { message = "Unable to get user permissions." });
        }
    }

    [HttpPost("SavePermissions")]
    public async Task<IActionResult> SavePermissions([FromBody] SaveRolePermissions? Roles)
    {
        if (Roles is null)
        {
            return BadRequest(new { message = "User Roles are empty." });
        }

        try
        {
            Roles.Permissions ??= [];

            foreach (var permission in Roles.Permissions)
            {
                var existingPermissions = await repository.GetQuery<MenuManagementDetail>().Where(x => x.UserId == Roles.UserId && x.MenuMasterId == permission.MenuItemRowId).ToListAsync();

                var existing = existingPermissions.FirstOrDefault(x => x.MenuMasterId == permission.MenuItemRowId);
                if (existing is null)
                {
                    int targetMenuId = repository.FindOne<MenuManagementMaster>(menuMast => menuMast.Id == permission.MenuItemRowId).Id;

                    repository.Add(new MenuManagementDetail
                    {
                        MenuMasterId = targetMenuId,
                        UserId = Roles.UserId,
                        IsActive = permission.IsActive,
                        IsView = permission.IsView,
                        IsAdd = permission.IsAdd,
                        IsUpdate = permission.IsUpdate,
                        IsDelete = permission.IsDelete,
                        IsUpload = permission.IsUpload,
                        UandR = permission.UandR,
                        IsApprove = permission.IsApprove,
                        HospitalTypeField = permission.HospitalTypeField,
                        ReceiptView = permission.ReceiptView,
                        DownloadAsPDF = permission.DownloadAsPDF,
                        DownloadAsExcel = permission.DownloadAsExcel,
                        DownloadAsJson = permission.DownloadAsJson,
                        CreatedBy = Roles.LoggedInUserId,
                        CreatedOn = DateTime.Now
                    });
                }
                else
                {
                    existing.IsActive = permission.IsActive;
                    existing.IsView = permission.IsView;
                    existing.IsAdd = permission.IsAdd;
                    existing.IsUpdate = permission.IsUpdate;
                    existing.IsDelete = permission.IsDelete;
                    existing.IsUpload = permission.IsUpload;
                    existing.UandR = permission.UandR;
                    existing.IsApprove = permission.IsApprove;
                    existing.HospitalTypeField = permission.HospitalTypeField;
                    existing.ReceiptView = permission.ReceiptView;
                    existing.DownloadAsPDF = permission.DownloadAsPDF;
                    existing.DownloadAsExcel = permission.DownloadAsExcel;
                    existing.DownloadAsJson = permission.DownloadAsJson;
                    existing.ModifiedBy = Roles.LoggedInUserId;
                    existing.ModifiedOn = DateTime.Now;
                    repository.Update(existing);
                }
            }

            await context.SaveChangesAsync();
            return Ok(new { message = "Permissions saved successfully." });
        }
        catch (Exception ex)
        {
            Log.Error("Unable to save user permissions.", ex);
            return StatusCode(500, new { message = "Unable to save user permissions." });
        }
    }
}
